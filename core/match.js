/* Backgammon 2 – match rules, MIT */
(function(root){
'use strict';
function canDouble({botsPaused,doublingEnabled,opening,awaitingFirstRoll,finished,doublePending,remaining,crawfordGame,cubeValue,cubeOwner,player}){
 return !botsPaused&&doublingEnabled&&!opening&&!awaitingFirstRoll&&!finished&&!doublePending&&!remaining.length&&!crawfordGame&&[1,2,4,8,16,32].includes(cubeValue)&&(cubeOwner===0||cubeOwner===player);
}
function startGame({matchEnabled,doublingEnabled,crawfordUsed,score,matchLength}){
 return {crawfordGame:matchEnabled&&doublingEnabled&&!crawfordUsed&&(score[1]===matchLength-1||score[-1]===matchLength-1),cubeValue:1,cubeOwner:0,doublePending:false};
}
function finish({score,player,cubeValue,basePoints,testMode,matchEnabled,crawfordGame,crawfordUsed,matchLength,matchWinner}){
 const points=basePoints*cubeValue;
 const nextScore={...score};
 if(!testMode&&matchEnabled){nextScore[player]+=points;if(crawfordGame)crawfordUsed=true;if(nextScore[player]>=matchLength)matchWinner=player;}
 return {points,score:nextScore,crawfordUsed,matchWinner};
}
function offer(context){if(!canDouble(context))throw Error('Illegal double offer');return {doublePending:true};}
function accept({cubeValue,player}){if(![1,2,4,8,16,32].includes(cubeValue)||![1,-1].includes(player))throw Error('Invalid cube acceptance');return {cubeValue:cubeValue*2,cubeOwner:-player,doublePending:false};}
function newMatch(matchLength){return {score:{1:0,'-1':0},matchWinner:0,crawfordUsed:false,matchLength};}
root.BackgammonMatch=Object.freeze({canDouble,startGame,finish,offer,accept,newMatch});
})(globalThis);
