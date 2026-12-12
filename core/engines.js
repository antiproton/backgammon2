/* Backgammon 2 – synchronous engine interface; MIT */
(function(root){
'use strict';
const registry=new Map();
function register(id,engine){
    if(typeof id!=='string'||!id||registry.has(id))throw Error('Invalid or duplicate engine ID');
    if(!engine||typeof engine.choose!=='function'||typeof engine.evaluate!=='function')throw Error('Invalid engine');
    registry.set(id,engine);
}
function get(id){
    if(!registry.has(id))throw Error('Unknown engine: '+id);
    return registry.get(id);
}
function choose(id,state,player,candidates,level){
    return get(id).choose(state,player,candidates,level);
}
function evaluate(id,state,player,level){
    return get(id).evaluate(state,player,level);
}
function legacy(engine,rules){
    return Object.freeze({
        choose(state,player,candidates,level){
            return engine.choose(state,player,candidates,rules.apply,level,rules.sequences);
        },
        evaluate(state,player,level){return engine.evaluate(state,player,level);}
    });
}
root.BackgammonEngines=Object.freeze({register,choose,evaluate,legacy,list:()=>Array.from(registry.keys())});
})(globalThis);
