(function(){
'use strict';
const M=BackgammonMatch,$=id=>document.getElementById(id);
const buttons=Array.from(document.querySelectorAll('[data-player][data-points]'));
const name=p=>p===1?'Weiß':'Schwarz';
const labels={1:'Einfacher Sieg',2:'Gammon',3:'Backgammon'};
let match,game,player;
function context(){return {...game,player,botsPaused:false,doublingEnabled:true,opening:false,awaitingFirstRoll:false,finished:!!match.matchWinner,remaining:[]};}
function start(){game=M.startGame({...match,matchEnabled:true,doublingEnabled:true});player=1;}
function render(){
 $('white').textContent=match.score[1];$('black').textContent=match.score[-1];
 $('status').textContent=match.matchWinner?name(match.matchWinner)+' gewinnt das Match!':'Match bis '+match.matchLength+' Punkte';
 $('cube').textContent=game.cubeValue;$('owner').textContent='Eigentümer: '+(game.cubeOwner?name(game.cubeOwner):'frei');
 $('turn').textContent='Am Zug: '+name(player);
 $('cube-status').textContent=game.doublePending?name(-player)+' entscheidet über '+game.cubeValue*2:game.crawfordGame?'Crawford-Partie: keine Verdopplung':game.cubeValue===64?'Maximalwert erreicht':match.crawfordUsed&&!match.matchWinner?'Post-Crawford: Verdopplung wieder erlaubt':'Normale Partie';
 $('offer').disabled=!M.canDouble(context());
 $('accept').disabled=$('decline').disabled=!game.doublePending||!!match.matchWinner;
 $('next-turn').disabled=game.doublePending||!!match.matchWinner;
 buttons.forEach(b=>b.disabled=Boolean(match.matchWinner||game.doublePending));
 $('target').disabled=Boolean(match.score[1]||match.score[-1]||game.doublePending||game.cubeValue!==1);
}
function reset(){match=M.newMatch(Number($('target').value));start();$('results').replaceChildren();render();}
function simulate(winner,basePoints,declined=false){
 if(match.matchWinner||(!declined&&game.doublePending))return;
 const outcome=M.finish({...match,...game,player:winner,basePoints,testMode:false,matchEnabled:true});
 match={...match,score:outcome.score,matchWinner:outcome.matchWinner,crawfordUsed:outcome.crawfordUsed};
 const row=$('results').insertRow();
 const phase=game.crawfordGame?'Crawford':match.crawfordUsed?'Post-Crawford':'Normal';
 for(const value of [name(winner),declined?'Verdopplung abgelehnt':labels[basePoints],outcome.points,phase,match.score[1]+' : '+match.score[-1]])row.insertCell().textContent=value;
 game.doublePending=false;if(!match.matchWinner)start();render();
}
$('offer').addEventListener('click',()=>{if(M.canDouble(context())){Object.assign(game,M.offer(context()));render();}});
$('accept').addEventListener('click',()=>{if(game.doublePending&&!match.matchWinner){Object.assign(game,M.accept({cubeValue:game.cubeValue,player}));render();}});
$('decline').addEventListener('click',()=>{if(game.doublePending&&!match.matchWinner)simulate(player,1,true);});
$('next-turn').addEventListener('click',()=>{if(!game.doublePending&&!match.matchWinner){player=-player;render();}});
buttons.forEach(b=>b.addEventListener('click',()=>simulate(Number(b.dataset.player),Number(b.dataset.points))));
$('target').addEventListener('change',reset);$('reset-match').addEventListener('click',reset);reset();
})();