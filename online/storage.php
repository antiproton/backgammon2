<?php
declare(strict_types=1);
// Private storage and lobby lock shared by PHP requests and CLI cleanup.
function storage(): array {
    umask(0077);
    $root=realpath($_SERVER['DOCUMENT_ROOT'] ?: dirname(__DIR__));
    $dir=getenv('BG2_ONLINE_DIR') ?: dirname($root).'/bg2-online-'.substr(hash('sha256',__DIR__),0,12);
    if (!$root || is_link($dir) || (!is_dir($dir) && !@mkdir($dir,0700,true) && !is_dir($dir))) throw new RuntimeException();
    $dir=realpath($dir);
    if (!$dir || stripos($dir.DIRECTORY_SEPARATOR,$root.DIRECTORY_SEPARATOR)===0) throw new RuntimeException();
    $lock=fopen($dir.'/games.lock','c');
    if (!$lock || !flock($lock,LOCK_EX)) throw new RuntimeException();
    return [$dir,$lock];
}
function loadJson(string $path): array {
    return is_file($path)?json_decode(file_get_contents($path),true,32,JSON_THROW_ON_ERROR):[];
}
function saveJson(string $path,array $data): void {
    $text=json_encode($data,JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE);
    if (file_put_contents($path.'.tmp',$text)!==strlen($text)||!rename($path.'.tmp',$path)) throw new RuntimeException();
}
function lobbySettings(): array {
    static $settings;
    return $settings ??= (require dirname(__DIR__).'/config.php')['online_lobby'];
}
function sweep(string $dir): array {
    $settings=lobbySettings();
    $now=time();
    $index=loadJson($dir.'/lobby.json');
    foreach ($index['users']??[] as $key=>$at) if ($at<=$now-$settings['offline_seconds']) unset($index['users'][$key]);
    foreach (glob($dir.'/room-*.json') as $path) {
        $id=substr(basename($path),5,-5);
        $room=$index['rooms'][$id]??null;
        $waiting=$room && !isset($room['keys'][-1]);
        $expiry=$waiting ? $room['at']+$settings['offer_seconds'] : filemtime($path)+$settings['idle_seconds'];
        if ($expiry<=$now && !unlink($path)) throw new RuntimeException();
    }
    foreach ($index['rooms']??[] as $id=>$row) if (!is_file($dir.'/room-'.$id.'.json')) unset($index['rooms'][$id]);
    return $index+['users'=>[],'rooms'=>[]];
}
