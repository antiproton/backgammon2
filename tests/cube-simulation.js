/* Backgammon 2 – cube simulator, 0.2.0-dev.18, MIT */
(function(root){
'use strict';
const B=root.BackgammonCubeBot;
const fixtures=[
 {name:'Klarer Rennvorteil',white:{2:15},black:{5:15},expected:['double','take']},
 {name:'Aussichtslose Stellung',white:{20:15},black:{23:15},expected:['roll','drop']},
 {name:'Ausgeglichenes Rennen',white:{3:15},black:{22:15},expected:['roll','take']},
 {name:'Vier gegnerische Einzelsteine (rekonstruierte Stellung)',white:{6:4,7:1,8:3,13:3,18:1,21:1,22:1,24:1},black:{12:6,17:2,19:5,23:2},expected:null}
];
function position(i,mirror){
 const f=fixtures[i],s={points:Array(25).fill(0),bar:{1:0,'-1':0},off:{1:0,'-1':0}};
 for(const [color,p] of [['white',1],['black',-1]])for(const [k,n] of Object.entries(f[color]))s.points[mirror?25-Number(k):Number(k)]=n*p*(mirror?-1:1);
 return s;
}
function evaluate(i,p,mirror,score,matchLength,cubeValue){
 const state=position(i,mirror),c={state,player:p,score,matchLength,matchEnabled:true,cubeValue};
 return {state,offer:B.decide(c,'offer'),response:B.decide(c,'response'),pip:B.pip(state,p),opponentPip:B.pip(state,-p),edge:B.tactical(state,p),hits:B.threats(state,p)};
}
root.BackgammonCubeSimulation={fixtures,position,evaluate};
})(globalThis);
