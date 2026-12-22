(function(g){
const C=g.HELLOALOO_CONFIG,D=C.delivery;
const valid=q=>Number.isInteger(q)&&q>=D.min&&q<=D.max&&q%D.step===0;
const fee=q=>{if(!valid(q))throw new RangeError('quantity');return q>D.freeAbove?0:D.charges[q];};
function paise(id,q,m){const p=C.products[id],r=p&&(m==='online'?p.onlinePricePerKg:m==='cod'?p.codPricePerKg:null);
 if(!valid(q)||!(r>0))throw new RangeError('order');return Math.round(r*100*q/1000);}
g.HelloAlooPricing={isValidQuantity:valid,getDeliveryCharge:fee,
 calculateProductSubtotal:(id,q,m)=>paise(id,q,m)/100,
 calculateOrderTotal:(id,q,m)=>(paise(id,q,m)+fee(q)*100)/100};
})(window);
