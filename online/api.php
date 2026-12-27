<?php
declare(strict_types=1);
require __DIR__.'/rules.php';
require __DIR__.'/storage.php';
ini_set('display_errors','0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function reply(array $result,int $status=200): void {
    http_response_code($status);
    echo json_encode($result,JSON_THROW_ON_ERROR);
    exit;
}
function fail(string $error,int $status=400): void {reply(['error'=>$error],$status);}
if ($_SERVER['REQUEST_METHOD']!=='POST'||($_SERVER['HTTP_X_BG2_ONLINE']??'')!=='1'||
    ($_SERVER['HTTP_SEC_FETCH_SITE']??'same-origin')!=='same-origin') fail('access',403);
$input=json_decode(file_get_contents('php://input',false,null,0,65536),true,8);
$token=$input['token']??null; $action=$input['action']??null;
if (!is_string($token)||!preg_match('/^[a-f0-9]{64}$/D',$token)||!is_string($action)) fail('invalid');
$key=hash('sha256',$token);
$browser=$input['presence']??$token;
if (!is_string($browser)||!preg_match('/^[a-f0-9]{64}$/D',$browser)) fail('invalid');
$visitor=hash('sha256',$browser);
try {
    [$dir,$lock]=storage();
    $index=sweep($dir);
    $settings=lobbySettings();
    $now=time(); $live=$now-$settings['offline_seconds'];
    if (count($index['users'])>=500 && !isset($index['users'][$visitor])) fail('full',503);
    $index['users'][$visitor]=$now;
    $rooms=&$index['rooms'];
    $id=$input['id']??'';
    $current=null;
    foreach ($rooms as $rid=>$row) {
        if (empty($row['closed']) && in_array($key,$row['keys'],true)) {
            if (!$row['ended']) { $current=$rid; break; }
            if ($current===null || $row['at']>$rooms[$current]['at']) $current=$rid;
        }
    }
    if ($action==='list'||$action==='presence') {
        // The home page now keeps the host's pending offer online.
        if ($action==='list' && $current!==null && !isset($rooms[$current]['keys'][-1])) {
            $rooms[$current]['seen'][1]=$now;
        }
        $offers=[]; $active=0;
        foreach ($rooms as $rid=>$row) {
            if ($row['ended']) continue;
            $players=$row['keys'];
            if (($row['seen'][1]??0)<=$live) continue;
            if (!isset($players[-1])) $offers[]=['id'=>$rid,'created'=>$row['at'],'name'=>$row['offerName']??'','target'=>$row['target'],'mine'=>$players[1]===$key];
            elseif (($row['seen'][1]??0)>$live && ($row['seen'][-1]??0)>$live) $active++;
        }
        saveJson(dataPath($dir,'lobby.json'),$index);
        usort($offers,static fn($a,$b)=>$a['created']<=>$b['created']);
        if ($settings['order']==='newest') $offers=array_reverse($offers);
        if ($action==='presence') reply(['users'=>count($index['users']),'active'=>$active,'waiting'=>count($offers)]);
        reply(['now'=>$now,'users'=>count($index['users']),'active'=>$active,'offers'=>$offers,'current'=>$current,
            'occupied'=>$current!==null && !$rooms[$current]['ended']]);
    }
    if ($action==='create'||$action==='join') {
        $name=$input['name']??'';
        if (!is_string($name)||!preg_match('/\A[^\p{Cc}\p{Zl}\p{Zp}\x{202A}-\x{202E}\x{2066}-\x{2069}]{0,24}\z/u',$name)) fail('name');
        $name=trim($name);
    }
    if ($action==='create') {
        if ($current!==null && !$rooms[$current]['ended']) fail('occupied',409);
        if (count($rooms)>=150) fail('full',503);
        $target=$input['target']??0;
        if (!in_array($target,$settings['targets'],true)) fail('invalid');
        $id=bin2hex(random_bytes(16));
        $g=['keys'=>[1=>$key],'target'=>$target,'rev'=>0,'chat'=>[],'end'=>null,
            'score'=>[1=>0,-1=>0],'used'=>false,'closed'=>false];
        $me=1;
    } else {
        if (!is_string($id)||!preg_match('/^[a-f0-9]{32}$/D',$id)||!isset($rooms[$id])) fail('gone',404);
        $g=loadJson(dataPath($dir,'room-'.$id.'.json'));
        $me=array_search($key,$g['keys'],true);
        if ($action==='join' && !$me) {
            if (isset($g['keys'][-1])||($rooms[$id]['seen'][1]??0)<=$live) fail('taken',409);
            if ($current!==null && !$rooms[$current]['ended']) fail('occupied',409);
            $g['names']=[1=>$rooms[$id]['offerName']??'',-1=>$name];
            $me=-1; $g['keys'][-1]=$key; beginRound($g);
        } elseif (!$me) fail('access',403);
        elseif ($action==='cancel' && !isset($g['keys'][-1])) {
            if (!unlink(dataPath($dir,'room-'.$id.'.json'))) throw new RuntimeException();
            unset($rooms[$id]); saveJson(dataPath($dir,'lobby.json'),$index); reply(['cancelled'=>true]);
        } elseif ($action==='state'||$action==='join') $action='state';
        elseif (!isset($g['keys'][-1])||$g['closed']) fail('invalid',409);
        // A repeated vote can arrive while waiting or after the round restarted.
        elseif ($action==='again' && (!$g['end'] || in_array($me,$g['votes'],true))) $action='state';
        elseif ($action==='call') {
            // Call signaling shares the seat lock but never advances the game revision.
        
            if(empty($settings['calls_enabled'])) fail('call',409);
            $op=$input['op']??'';
            $c=$g['call']??null;
            $stage=$c['stage']??'';
            $owner=($c['from']??0)===$me;
            // A new invitation belongs to this round. An accepted video call
            // stays bound to its two seats and call key across rematches.
            if($op==='invite'){
                if($g['end']||($input['round']??null)!==($g['round']??0)) fail('call',409);
                $mode=$input['mode']??'';
                if(!in_array($mode,['video','voice'],true))fail('invalid');
                if($c&&($input['key']??'')!==$c['key']&&$c['until']>time())fail('call',409);
                $c=['key'=>bin2hex(random_bytes(16)),'from'=>$me,'mode'=>$mode];
            }elseif(!$c||($input['key']??null)!==$c['key']){
                fail('call',409);
            }elseif($op==='stop'){
                $c=null;
            }elseif($c['until']<=time()||!match($op){
                'accept'=>!$owner&&$stage==='invite',
                'offer'=>$owner&&$stage==='accept',
                'answer'=>!$owner&&$stage==='offer',
                'live'=>$owner&&$stage==='answer',
                default=>false
            })fail('call',409);
            if($c){
                unset($c['sdp']);
                if($op==='offer'||$op==='answer'){
                    $sdp=$input['sdp']??null;
                    if(!is_string($sdp)||strlen($sdp)>48000||!str_starts_with($sdp,'v=0'))fail('invalid');
                    $c['sdp']=$sdp;
                }
                $c['stage']=$op;
                $c['until']=time()+($op==='live'?$settings['idle_seconds']:$settings['call_timeout']);
            }
            $g['call']=$c;
            $g['callRev']=($g['callRev']??0)+1;
            $path=dataPath($dir,'room-'.$id.'.json');
            $mtime=filemtime($path);
            saveJson($path,$g);
            touch($path,$mtime);
            reply(['call'=>$c,'callRev'=>$g['callRev']]);
        }
        elseif ($action==='openChat') {
            if (($input['round']??null)!==($g['round']??0)) fail('stale',409);
        }
        elseif ($action==='chat') {
            $msg=$input['text']??null;
            if (!is_string($msg)||!preg_match('/^.{1,240}$/usD',$msg)||!strlen(trim($msg))) fail('invalid');
            foreach (array_reverse($g['chat']) as $line) if ($line[0]===$me) {
                if (microtime(true)-$line[2]<0.6) fail('slow',429);
                break;
            }
            $g['chat'][]=[$me,trim($msg),microtime(true)];
            $g['chat']=array_slice($g['chat'],-60);
        } else {
            // Both players can vote from the same result screen.
            $parallelVote=$action==='again' && $g['end'] && count($g['votes'])===1
                && ($input['rev']??null)===$g['rev']-1;
            if (!$parallelVote && ($input['rev']??null)!==$g['rev']) fail('stale',409);
            if ($action==='leave' && $g['end']) $g['closed']=true;
            else {
                if ($action==='again') foreach ($rooms as $other=>$row) {
                    if ($other!==$id && !$row['ended'] && array_intersect($row['keys'],$g['keys'])) fail('occupied',409);
                }
                playAction($g,$me,$action,$input);
            }
        }
    }
    $video=($g['call']['mode']??null)==='video' && ($g['call']['stage']??'invite')!=='invite';
    $liveVideo=$video && $g['call']['stage']==='live';
    $refreshCall=false;
    if (isset($g['call'])) {
        $otherOnline=($rooms[$id]['seen'][-$me]??0)>$live;
        if ($g['closed'] || ($g['end'] && !$video) || ($liveVideo && !$otherOnline)
            || $g['call']['until']<=$now || empty($settings['calls_enabled'])) {
            $g['call']=null;
            $g['callRev']=($g['callRev']??0)+1;
            $refreshCall=true;
        } elseif ($liveVideo && $g['call']['until']-$now <= $settings['idle_seconds']/2) {
            // Periodic renewal keeps a long conversation from expiring between games.
            $g['call']['until']=$now+$settings['idle_seconds'];
            $refreshCall=true;
        }
    }
    if ($refreshCall && $action==='state') saveJson(dataPath($dir,'room-'.$id.'.json'),$g);
    if ($action!=='state') {
        if ($action==='chat'||$action==='openChat') {
            $g['chatOpen'][$me]=($g['chatOpen'][$me]??0)+1;
        } else $g['rev']++;
        saveJson(dataPath($dir,'room-'.$id.'.json'),$g);
        $rooms[$id]=['seen'=>$rooms[$id]['seen']??[],'keys'=>$g['keys'],'target'=>$g['target'],'at'=>$now,'closed'=>$g['closed'],'ended'=>(bool)$g['end']];
        if ($action==='create' && $name!=='') $rooms[$id]['offerName']=$name;
    }
    $rooms[$id]['seen'][$me]=$now;
    saveJson(dataPath($dir,'lobby.json'),$index);
    $ready=isset($g['keys'][-1]);
    $present=$ready && ($rooms[$id]['seen'][-$me]??0)>$live;
    unset($g['keys']);
    reply($g+['now'=>$now,'created'=>$rooms[$id]['at'],'id'=>$id,'ready'=>$ready,'me'=>$me,'present'=>$present,'offer'=>$ready&&!$g['end']&&canOffer($g)]);
} catch (DomainException $e) { fail('invalid',409); }
catch (Throwable $e) { fail('storage',503); }
