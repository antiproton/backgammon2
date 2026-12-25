<?php
declare(strict_types=1);
// Server counterpart of core/rules.js. Point 0 = bar, 25 = off.
function initialBoard(): array {
    $b=array_fill(0,25,0);
    foreach ([24=>2,13=>5,8=>3,6=>5,1=>-2,12=>-5,17=>-3,19=>-5] as $i=>$v) $b[$i]=$v;
    return ['points'=>$b,'bar'=>[1=>0,-1=>0],'off'=>[1=>0,-1=>0]];
}
function candidates(array $b,int $p,int $d): array {
    $moves=[]; $sources=[]; $far=0;
    if ($b['bar'][$p]) $sources=[0];
    else for ($i=1;$i<=24;$i++) if ($b['points'][$i]*$p>0) {
        $sources[]=$i;
        $far=max($far,$p===1?$i:25-$i);
    }
    foreach ($sources as $from) {
        $to=$from ? $from-$p*$d : ($p===1?25-$d:$d);
        if ($to>=1 && $to<=24) {
            if ($b['points'][$to]*$p < -1) continue;
        } else {
            $distance=$p===1?$from:25-$from;
            if ($far>6 || ($d>$distance && $far>$distance)) continue;
            $to=25;
        }
        $moves[]=[$from,$to,$d];
    }
    return $moves;
}
function advance(array $b,int $p,array $m): array {
    [$from,$to]=$m;
    if ($from) $b['points'][$from]-=$p; else $b['bar'][$p]--;
    if ($to===25) $b['off'][$p]++;
    else {
        if ($b['points'][$to]===-$p) {
            $b['points'][$to]=0;
            $b['bar'][-$p]++;
        }
        $b['points'][$to]+=$p;
    }
    return $b;
}
function remaining(array $dice,int $d): array {
    unset($dice[array_search($d,$dice,true)]);
    return array_values($dice);
}
// Maximize the number of dice used, then enforce the higher die rule.
function legal(array $b,int $p,array $dice,bool $root=true): array {
    $max=0; $valid=[];
    foreach (array_unique($dice) as $d) {
        $rest=remaining($dice,$d);
        foreach (candidates($b,$p,$d) as $m) {
            $n=1+($rest?legal(advance($b,$p,$m),$p,$rest,false)[0]:0);
            if (!$root && $n===count($dice)) return [$n,[]];
            if ($n>$max) { $valid=[]; $max=$n; }
            if ($n===$max) $valid[]=$m;
        }
    }
    if ($root && $max===1) {
        $high=max(array_column($valid,2));
        $valid=array_values(array_filter($valid,fn($m)=>$m[2]===$high));
    }
    return [$max,$valid];
}
function refreshMoves(array &$g): void {
    $g['moves']=legal($g['board'],$g['turn'],$g['dice'])[1];
    if (!$g['moves']) {
        $g['turn']*=-1;
        $g['dice']=[];
    }
}
function beginRound(array &$g): void {
    $g['round']=($g['round']??0)+1;
    unset($g['call'],$g['callRev'],$g['chatOpen']);
    do { $a=random_int(1,6); $b=random_int(1,6); } while ($a===$b);
    $g['turn']=$a>$b?1:-1;
    $g['rollId']=($g['rollId']??0)+1;
    $g['board']=initialBoard();
    $g['faces']=$g['dice']=[$a,$b];
    $g['cube']=1; $g['owner']=0; $g['pending']=false;
    $g['crawford']=$g['target']>1 && !$g['used'] && max($g['score'])===$g['target']-1;
    $g['end']=null; $g['votes']=[]; $g['last']=null; $g['blocked']=false;
    refreshMoves($g);
}
function finishRound(array &$g,int $winner,string $reason): void {
    $b=$g['board']; $factor=1;
    if ($reason==='off' && !$b['off'][-$winner]) {
        $factor=$b['bar'][-$winner]?3:2;
        foreach ($winner===1?range(1,6):range(19,24) as $i) if ($b['points'][$i]*$winner<0) $factor=3;
    }
    $points=$factor*$g['cube'];
    $g['score'][$winner]+=$points;
    $g['used']=$g['used']||$g['crawford'];
    $g['end']=['winner'=>$winner,'points'=>$points,'factor'=>$factor,'reason'=>$reason,'match'=>$g['score'][$winner]>=$g['target']];
    $g['pending']=false; $g['moves']=[]; $g['dice']=[];
}
function canOffer(array $g): bool {
    return !$g['dice'] && !$g['pending'] && !$g['crawford'] && $g['cube']<64 && in_array($g['owner'],[0,$g['turn']],true);
}
function playAction(array &$g,int $me,string $action,array $input): void {
    if ($g['end']) {
        if ($action!=='again'||in_array($me,$g['votes'],true)) throw new DomainException();
        $g['votes'][]=$me;
        if (count($g['votes'])===2) {
            if ($g['end']['match']) { $g['score']=[1=>0,-1=>0]; $g['used']=false; }
            beginRound($g);
        }
        return;
    }
    if ($action==='resign') { finishRound($g,-$me,'resign'); return; }
    $p=$g['turn'];
    if ($g['pending']) {
        if ($me!==-$p||!in_array($action,['take','drop'],true)) throw new DomainException();
        if ($action==='drop') finishRound($g,$p,'drop');
        else { $g['cube']*=2; $g['owner']=$me; $g['pending']=false; }
        return;
    }
    if ($p!==$me) throw new DomainException();
    if ($action==='double' && canOffer($g)) { $g['pending']=true; return; }
    if ($action==='roll' && !$g['dice']) {
        $a=random_int(1,6); $b=random_int(1,6);
        $g['rollId']=($g['rollId']??0)+1;
        $g['faces']=[$a,$b]; $g['dice']=$a===$b?array_fill(0,4,$a):[$a,$b];
        $g['last']=null; refreshMoves($g); $g['blocked']=!$g['moves']; return;
    }
    $m=$input['move']??null;
    if ($action!=='move'||!in_array($m,$g['moves'],true)) throw new DomainException();
    $g['last']=[$p,...$m]; $g['blocked']=false;
    $g['board']=advance($g['board'],$p,$m);
    $g['dice']=remaining($g['dice'],$m[2]);
    if ($g['board']['off'][$p]===15) finishRound($g,$p,'off');
    else refreshMoves($g);
}
