/* Backgammon 2 – match rules, MIT */
(function(root){
'use strict';
function canDouble({botsPaused,doublingEnabled,opening,awaitingFirstRoll,finished,doublePending,remaining,crawfordGame,cubeValue,cubeOwner,player}){
 return !botsPaused&&doublingEnabled&&!opening&&!awaitingFirstRoll&&!finished&&!doublePending&&!remaining.length&&!crawfordGame&&cubeValue<64&&(cubeOwner===0||cubeOwner===player);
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
function accept({cubeValue,player}){return {cubeValue:cubeValue*2,cubeOwner:-player,doublePending:false};}
function newMatch(matchLength){return {score:{1:0,'-1':0},matchWinner:0,crawfordUsed:false,matchLength};}
root.BackgammonMatch=Object.freeze({canDouble,startGame,finish,accept,newMatch});
})(globalThis);
