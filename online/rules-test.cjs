// Run from the repository root with Node and PHP 8.1+.
const {spawnSync}=require('node:child_process');
const assert=require('node:assert/strict');
require('../core/rules.js');
const R=global.BackgammonRules;
let seed=12345;
const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
const cases=[];
for(let round=0;round<12;round++){
    let b=R.fresh(),p=1;
    for(let turn=0;turn<500&&!Object.values(b.off).includes(15);turn++,p=-p){
        let dice=R.diceForRoll(...R.rollDice(random));
        while(dice.length){
            const legal=R.legalMoves(b,p,dice);
            const moves=[...new Set(legal.map(m=>[m.from==='bar'?0:m.from,m.to==='off'?25:m.to,m.d].join(',')))].sort();
            cases.push({b,p,dice,moves});
            if(!legal.length)break;
            const m=legal[Math.floor(random()*legal.length)];
            b=R.apply(b,p,m);dice=R.removeDie(dice,m.d);
        }
    }
}
const check=spawnSync(process.env.PHP_BIN||'php',['-r',`
require 'online/rules.php';
$g=['score'=>[1=>0,-1=>0],'target'=>3,'used'=>false];
beginRound($g);
finishRound($g,1,'resign');
$g['score'][1]=2;
playAction($g,1,'again',[]);
playAction($g,-1,'again',[]);
if (!$g['crawford'] || $g['end']) throw new Exception('Next round failed');
$g['dice']=[];
if (canOffer($g)) throw new Exception('Crawford double allowed');
foreach(json_decode(stream_get_contents(STDIN),true) as $i=>$c){
    $actual=array_map(fn($m)=>implode(',',$m),legal($c['b'],$c['p'],$c['dice'])[1]);
    sort($actual,SORT_STRING);
    if($actual!==$c['moves'])throw new Exception("Mismatch at case $i");
}
`],{input:JSON.stringify(cases),encoding:'utf8'});
assert.equal(check.status,0,check.stderr);
console.log(cases.length+' positions passed');
