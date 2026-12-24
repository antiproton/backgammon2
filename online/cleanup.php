<?php
if (PHP_SAPI!=='cli') { http_response_code(404); exit; }
require __DIR__.'/storage.php';
[$dir,$lock]=storage();
saveJson(dataPath($dir,'lobby.json'),sweep($dir));
