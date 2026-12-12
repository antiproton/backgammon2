(function(){
'use strict';
const M=BackgammonMatch,$=id=>document.getElementById(id);
const buttons=Array.from(document.querySelectorAll('[data-player][data-points]'));
const name=p=>p===1?'Weiß':'Schwarz';
const labels={1:'Einfacher Sieg',2:'Gammon',3:'Backgammon'};
let match;
function render(){
 $('white').textContent=match.score[1];$('black').textContent=match.score[-1];
 $('status').textContent=match.matchWinner?name(match.matchWinner)+' gewinnt das Match!':'Match bis '+match.matchLength+' Punkte';
 buttons.forEach(b=>b.disabled=Boolean(match.matchWinner));
 $('target').disabled=Boolean(match.score[1]||match.score[-1]);
}
function reset(){match=M.newMatch(Number($('target').value));$('results').replaceChildren();render();$('target').disabled=false;}
function simulate(player,basePoints){
 if(match.matchWinner)return;
 const game=M.startGame({...match,matchEnabled:true,doublingEnabled:false});
 const outcome=M.finish({...match,...game,player,basePoints,testMode:false,matchEnabled:true});
 match={...match,score:outcome.score,matchWinner:outcome.matchWinner,crawfordUsed:outcome.crawfordUsed};
 const row=$('results').insertRow();
 for(const value of [name(player),labels[basePoints],outcome.points,match.score[1]+' : '+match.score[-1]])row.insertCell().textContent=value;
 render();
}
buttons.forEach(b=>b.addEventListener('click',()=>simulate(Number(b.dataset.player),Number(b.dataset.points))));
$('target').addEventListener('change',reset);$('reset-match').addEventListener('click',reset);reset();
})();
