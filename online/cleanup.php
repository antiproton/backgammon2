<?php
if (PHP_SAPI!=='cli') { http_response_code(404); exit; }
require __DIR__.'/storage.php';
if (!getenv('BG2_ONLINE_DIR')) exit("Set BG2_ONLINE_DIR to the web application's private directory.\n");
[$dir,$lock]=storage();
saveJson($dir.'/lobby.json',sweep($dir));
