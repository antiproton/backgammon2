self.window=self;
importScripts('../core/rules.js?v=0.2.0-dev.10','../core/engines.js?v=0.2.0-dev.10','../reference/engine-dev.21.js');
self.BackgammonReferenceEngine=self.BackgammonEngine;
importScripts('../js/engine.js?v=0.2.0-dev.10','engine-tests.js?v=0.2.0-dev.10');
self.onmessage=({data})=>{try{
const r=BackgammonEngineTests.run({mode:data.mode,onResult:result=>postMessage({type:'result',result}),onProgress:name=>postMessage({type:'progress',name})});
postMessage({type:'done',passed:r.filter(x=>x.ok).length,total:r.length});
}catch(e){postMessage({type:'error',message:String(e)});}};
