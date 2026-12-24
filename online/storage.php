<?php
declare(strict_types=1);

const DATA_GUARD = "<?php http_response_code(403); exit; __halt_compiler();\n";

function onlineConfig(): array {
    static $config;
    return $config ??= require dirname(__DIR__).'/config.php';
}
function lobbySettings(): array {
    return onlineConfig()['online_lobby'];
}
function dataPath(string $dir,string $name): string {
    return $dir.'/'.$name.($dir===dirname(__DIR__).DIRECTORY_SEPARATOR.'daten' ? '.php' : '');
}
function storageLock(string $dir) {
    $lock=fopen($dir.'/games.lock','c');
    if (!$lock || !flock($lock,LOCK_EX)) throw new RuntimeException();
    return $lock;
}
function storage(): array {
    umask(0077);
    $root=realpath(($_SERVER['DOCUMENT_ROOT']??'') ?: dirname(__DIR__));
    if (!$root) throw new RuntimeException();
    $local=dirname(__DIR__).DIRECTORY_SEPARATOR.'daten';
    $dir=getenv('BG2_ONLINE_DIR') ?: onlineConfig()['online_data_dir'];
    if (is_link($dir)) throw new RuntimeException();
    if ($dir!==$local && !is_dir($dir) && !@mkdir($dir,0700,true) && !is_dir($dir)) throw new RuntimeException();
    $dir=realpath($dir);
    if (!$dir) throw new RuntimeException();
    if ($dir===$local) {
        $deny=$dir.'/.htaccess';
        if (is_link($deny) || !is_file($deny) || trim(file_get_contents($deny))!=='Require all denied') throw new RuntimeException();
    } elseif (stripos($dir.DIRECTORY_SEPARATOR,$root.DIRECTORY_SEPARATOR)===0) {
        throw new RuntimeException();
    }
    $lock=storageLock($dir);
    if ($dir===$local && !is_file(dataPath($dir,'lobby.json'))) {
        if (PHP_SAPI==='cli') throw new RuntimeException('Open the game once before running cleanup.');
        $old=dirname($root).'/bg2-online-'.substr(hash('sha256',__DIR__),0,12);
        if (!is_link($old) && is_file($old.'/lobby.json')) importRooms($old,$dir);
    }
    return [$dir,$lock];
}
// Copy live rooms under both locks. Publish the index last and retain original expiry times.
function importRooms(string $old,string $dir): void {
    $lock=storageLock($old);
    $index=loadJson($old.'/lobby.json');
    $settings=lobbySettings();
    foreach ($index['rooms']??[] as $id=>$row) {
        if (!preg_match('/^[a-f0-9]{32}$/D',(string)$id)) throw new RuntimeException();
        $name='room-'.$id.'.json';
        $src=$old.'/'.$name;
        if (!is_file($src) || is_link($src)) { unset($index['rooms'][$id]); continue; }
        $mtime=filemtime($src);
        $expiry=isset($row['keys'][-1]) ? $mtime+$settings['idle_seconds'] : $row['at']+$settings['offer_seconds'];
        if ($expiry<=time()) { unset($index['rooms'][$id]); continue; }
        $dest=dataPath($dir,$name);
        saveJson($dest,loadJson($src));
        if (!touch($dest,$mtime)) throw new RuntimeException();
    }
    saveJson(dataPath($dir,'lobby.json'),$index);
}
function loadJson(string $path): array {
    if (!is_file($path)) return [];
    $text=file_get_contents($path);
    if (str_ends_with($path,'.php')) {
        if (!str_starts_with($text,DATA_GUARD)) throw new RuntimeException();
        $text=substr($text,strlen(DATA_GUARD));
    }
    return json_decode($text,true,32,JSON_THROW_ON_ERROR);
}
function saveJson(string $path,array $data): void {
    $protected=str_ends_with($path,'.php');
    $text=($protected?DATA_GUARD:'').json_encode($data,JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE|JSON_HEX_TAG);
    $tmp=$path.($protected?'.tmp.php':'.tmp');
    if (is_link($tmp) || file_put_contents($tmp,$text)!==strlen($text)||!rename($tmp,$path)) throw new RuntimeException();
}
function sweep(string $dir): array {
    $settings=lobbySettings();
    $now=time();
    $index=loadJson(dataPath($dir,'lobby.json'));
    foreach ($index['users']??[] as $key=>$at) if ($at<=$now-$settings['offline_seconds']) unset($index['users'][$key]);
    foreach (glob(dataPath($dir,'room-*.json')) as $path) {
        $id=explode('.',substr(basename($path),5))[0];
        $room=$index['rooms'][$id]??null;
        $waiting=$room && !isset($room['keys'][-1]);
        $expiry=$waiting ? $room['at']+$settings['offer_seconds'] : filemtime($path)+$settings['idle_seconds'];
        if ($expiry<=$now && !unlink($path)) throw new RuntimeException();
    }
    foreach ($index['rooms']??[] as $id=>$row) if (!is_file(dataPath($dir,'room-'.$id.'.json'))) unset($index['rooms'][$id]);
    return $index+['users'=>[],'rooms'=>[]];
}
