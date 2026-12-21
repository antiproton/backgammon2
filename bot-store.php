<?php
declare(strict_types=1);
// Backgammon 2 · JSON training storage. No user-supplied paths.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
ini_set('display_errors', '0');
function reply($data, int $code = 200): void {
    http_response_code($code);
    echo json_encode($data, JSON_THROW_ON_ERROR);
    exit;
}
function checkInput($condition): void {
    if (!$condition) throw new InvalidArgumentException();
}
function integer($n, $min = 0, $max = 2147483647): int {
    checkInput(is_int($n) && $n >= $min && $n <= $max);
    return $n;
}
function weights($w): array {
    $out = [];
    foreach (explode(' ', 'off waste bar made home prime anchors risk back stack blockade hitBase hitDistance') as $key) {
        $v = $w[$key] ?? null;
        checkInput((is_float($v) || is_int($v)) && $v >= ($key === 'hitDistance' ? 0.1 : 0) && $v <= 100);
        $out[$key] = $v;
    }
    return $out;
}
function validateRun($run): array {
    $stats = [];
    foreach ([0,1] as $i) {
        foreach ([0,1,2] as $j) $stats[$i][] = integer($run['stats'][$i][$j] ?? null, 0, 10000);
    }
    $count = integer($run['count'] ?? null, 1, 10000);
    $games = integer($run['games'] ?? null, 2, 10000);
    $seed = integer($run['seed'] ?? null, 0, 4294967295);
    $weights = weights($run['weights'] ?? null);
    checkInput($games % 2 === 0 && $count <= $games && array_sum($stats[0])+array_sum($stats[1]) === $count);
    return compact('seed','games','count','weights','stats');
}
function validateSnapshot($data, $level): array {
    checkInput(($data['version'] ?? null) === 1 && ($data['level'] ?? null) === $level);
    if ($level === 0) {
        $ratings = $data['ratings'] ?? null;
        checkInput(is_array($ratings) && array_keys($ratings) === range(0,6) && is_bool($data['calibrated'] ?? null));
        foreach ($ratings as $v) checkInput(($v === null && !$data['calibrated']) || ((is_int($v) || is_float($v)) && abs($v) <= 100000));
        return ['version'=>1,'level'=>0,'ratings'=>$ratings,'calibrated'=>$data['calibrated']];
    }
    $out = ['version'=>1,'level'=>$level];
    foreach ([0,1] as $i) foreach ([0,1,2] as $j) {
        $out['stats'][$i][] = integer($data['stats'][$i][$j] ?? null);
    }
    $out['last'] = validateRun($data['last'] ?? null);
    $out['best'] = isset($data['best']) ? validateRun($data['best']) : null;
    if ($out['best']) checkInput($out['best']['games'] === $out['best']['count']);
    return $out;
}
function scoreRun($run) {
    $points = static fn($s) => $s[0]+2*$s[1]+3*$s[2];
    return ($points($run['stats'][1])-$points($run['stats'][0]))/$run['count'];
}
function atomicWrite(string $file, string $text): void {
    $tmp = $file.'.tmp';
    if (file_put_contents($tmp, $text) !== strlen($text) || !rename($tmp, $file)) {
        @unlink($tmp);
        throw new RuntimeException();
    }
}
$local = in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1','::1'], true)
    && preg_match('/^(localhost|127\.0\.0\.1|\[::1\])(:[0-9]+)?$/iD', $_SERVER['HTTP_HOST'] ?? '');
$private = !empty($_SERVER['REMOTE_USER']) && !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
if ((!$local && !$private) || ($_SERVER['HTTP_X_BG2_STORE'] ?? '') !== '1'
    || ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin') !== 'same-origin'
    || $_SERVER['REQUEST_METHOD'] !== 'POST') reply(['error'=>'Zugriff gesperrt'],403);
try {
    $input = json_decode(file_get_contents('php://input',false,null,0,32769),true,12,JSON_THROW_ON_ERROR);
    $level = integer($input['level'] ?? null,0,7);
    $action = $input['action'] ?? '';
    checkInput(in_array($action, ['read','game','import','restore'],true));
    checkInput($level !== 0 || $action !== 'game');
    $root = realpath($_SERVER['DOCUMENT_ROOT']);
    if (!$root || dirname($root) === $root) throw new RuntimeException();
    $dir = getenv('BG2_STORE_DIR') ?: dirname($root).'/bg2-private-'.substr(hash('sha256',__DIR__),0,12);
    if (!is_dir($dir) && !@mkdir($dir,0700,true) && !is_dir($dir)) throw new RuntimeException();
    $real = realpath($dir);
    if (!$real || stripos($real.DIRECTORY_SEPARATOR,$root.DIRECTORY_SEPARATOR) === 0) throw new RuntimeException();
    $file = $real.'/bot-'.($level ?: 'elo').'.json';
    $lock = fopen($file.'.lock','c');
    if (!$lock || !flock($lock,LOCK_EX)) throw new RuntimeException();
    $raw = is_file($file) ? file_get_contents($file) : null;
    if ($raw === false) throw new RuntimeException();
    $rev = hash('sha256',$raw ?? '');
    $data = null;
    if ($raw !== null) {
        try {
            $data = validateSnapshot(json_decode($raw,true,12,JSON_THROW_ON_ERROR),$level);
        } catch (Throwable $e) {
            if ($action !== 'restore') reply(['error'=>'Datei beschädigt. Sicherung wiederherstellen.','rev'=>$rev,'backup'=>is_file($file.'.bak')],409);
        }
    }
    $validPrevious = $data !== null;
    if ($action === 'read') reply(['data'=>$data,'rev'=>$rev,'backup'=>is_file($file.'.bak')]);
    if ($action === 'game') {
        $run = validateRun($input['run'] ?? null);
        $side = integer($input['side'] ?? null,0,1);
        $type = integer($input['type'] ?? null,0,2);
        checkInput($run['stats'][$side][$type] > 0);
        $data = $data ?? ['version'=>1,'level'=>$level,'stats'=>[[0,0,0],[0,0,0]],'best'=>null];
        $data['stats'][$side][$type]++;
        $data['last'] = $run;
        if ($run['games'] === $run['count'] && (!$data['best'] || scoreRun($run)>scoreRun($data['best']))) $data['best']=$run;
    } else {
        if (($input['rev'] ?? null) !== $rev) reply(['error'=>'Speicher geändert. Bitte neu laden.'],409);
        $src = $action === 'restore' ? json_decode(file_get_contents($file.'.bak'),true,12,JSON_THROW_ON_ERROR) : ($input['data'] ?? null);
        $data = validateSnapshot($src,$level);
    }
    $json = json_encode(validateSnapshot($data,$level), JSON_PRETTY_PRINT|JSON_THROW_ON_ERROR);
    if ($validPrevious) atomicWrite($file.'.bak',$raw);
    atomicWrite($file,$json);
    reply(['ok'=>true]);
} catch (InvalidArgumentException | JsonException $e) {
    reply(['error'=>'Ungültige Trainingsdaten oder falsche Stufe.'],400);
} catch (Throwable $e) {
    reply(['error'=>'Privaten Speicherpfad und Schreibrechte prüfen.'],500);
}
