<?php
declare(strict_types=1);
require __DIR__.'/storage.php';
ini_set('display_errors','0');
header('Content-Type: application/json');
header('Cache-Control: no-store');
function done(array $data=[],int $status=200): never {
    http_response_code($status);
    echo json_encode($data);
    exit;
}
if (empty(onlineConfig()['video_test_enabled'])) done([],404);
if ($_SERVER['REQUEST_METHOD']!=='POST' || ($_SERVER['HTTP_X_BG2_VIDEO']??'')!=='1' ||
    ($_SERVER['HTTP_SEC_FETCH_SITE']??'same-origin')!=='same-origin') done([],403);
$q=json_decode(file_get_contents('php://input',false,null,0,32769),true,5);
$action=$q['action']??'';
$id=$q['id']??'';
if ($action!=='create' && (!is_string($id)||!preg_match('/^[a-f0-9]{48}$/D',$id))) done([],400);
try {
    [$dir,$lock]=storage();
    $now=time();
    $count=0;
    foreach (glob(dataPath($dir,'video-*.json')) as $file) {
        if (filemtime($file)<$now-120) unlink($file);
        else $count++;
    }
    if ($action==='create') {
        if ($count>=40) done([],429);
        $id=bin2hex(random_bytes(24));
    }
    $path=dataPath($dir,'video-'.$id.'.json');
    if ($action==='create'||$action==='join') {
        $key=bin2hex(random_bytes(32));
        if ($action==='create') {
            $r=['host'=>hash('sha256',$key),'created'=>$now,'seen'=>['host'=>$now]];
        } else {
            $r=loadJson($path);
            if (!$r || $now-$r['created']>600 || $now-$r['seen']['host']>90) done([],410);
            if (isset($r['guest'])) done([],409);
            $r['receiveOnly']=($q['receiveOnly']??false)===true;
            $r['guest']=hash('sha256',$key);
            $r['seen']['guest']=$now;
        }
        saveJson($path,$r);
        done(['id'=>$id,'key'=>$key]);
    }
    $r=loadJson($path);
    if (!$r) done([],410);
    $me=$q['role']??'';
    if (!in_array($me,['host','guest'],true)||!isset($r[$me])||!is_string($q['key']??null)||
        !hash_equals($r[$me],hash('sha256',$q['key']))) done([],403);
    $other=$me==='host'?'guest':'host';
    if ($action==='leave'||min($r['seen'])<$now-90||(!isset($r['guest'])&&$r['created']<$now-600)) {
        unlink($path);
        done([],410);
    }
    if ($action==='signal') {
        $sdp=$q['sdp']??null;
        if (!is_string($sdp)||!str_starts_with($sdp,'v=0')||!isset($r['guest'])||
            isset($r['sdp'][$me])||($me==='guest'&&!isset($r['sdp']['host']))) done([],400);
        $r['sdp'][$me]=$sdp;
    } elseif ($action!=='poll') done([],400);
    $r['seen'][$me]=$now;
    saveJson($path,$r);
    done(['guest'=>isset($r['guest']),'receiveOnly'=>$r['receiveOnly']??false,'sdp'=>$r['sdp'][$other]??null]);
} catch(Throwable $e){done([],503);}
