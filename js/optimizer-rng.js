/* F6.4 – deterministic Mulberry32 with mixed seed and domain separation */
(function(root){
function mix(x){x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return (x^(x>>>15))>>>0;}
function rng(seed,domain=0){let s=mix((seed^domain)>>>0);return ()=>{s=(s+0x6d2b79f5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
root.BackgammonRNG=Object.freeze({rng});
})(globalThis);
