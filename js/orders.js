(() => {
 const cfg=HELLOALOO_CONFIG;
 async function notify(d,r){
  const marker='ha.mail.'+r.ref;
  try{if(sessionStorage.getItem(marker))return true}catch{}
  const paid=r.paymentStatus==="PAID";
  const fields={
   access_key:cfg.web3forms.accessKey,from_name:'HelloAloo Orders',
   subject:'HelloAloo | CONFIRMED '+(paid?'UPI':'COD')+' | '+r.ref+' | INR '+r.total,
   Order_ID:r.ref,Order_status:'CONFIRMED',Controller_status:r.receiptStatus||'NOT_RECEIVED',Date_and_time:r.dateIST,
   Receiver:d.name.trim(),Phone:d.phone,Phone_check:'Ownership unverified. Call if needed.',
   Delivery_address:d.address.trim(),GPS:r.lat+', '+r.lon,
   Map:'https://www.google.com/maps?q='+r.lat+','+r.lon,Distance:r.distance+' m',
   Product:cfg.products[d.product].name,Quantity:r.grams/1000+' kg',Price:'INR 20/kg',
   Subtotal:'INR '+r.sub,Delivery_fee:'INR '+r.fee,Total:'INR '+r.total,Collect_on_delivery:'INR '+(paid?0:r.total),
   Payment:paid?'UPI (PAID)':'Cash on Delivery (UNPAID)',Delivery_code:r.code,
   Note:'Check this order ID in Firestore before dispatch. Never ask for the delivery code before handover.'
  };
  const response=await fetch(cfg.web3forms.endpoint,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
    body:JSON.stringify(fields),keepalive:true,credentials:'omit',referrerPolicy:'strict-origin-when-cross-origin'});
  if(!response.ok||!(await response.json()).success)throw Error('Email not acknowledged');
  try{sessionStorage.setItem(marker,'1')}catch{}
  return true;
 }
 async function call(d){
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),d.action==='line'?12000:30000);
  try{
   const resp=await fetch(cfg.ordersUrl,{method:'POST',body:JSON.stringify(d),headers:{'Content-Type':'text/plain;charset=utf-8'},
    redirect:'follow',credentials:'omit',signal:controller.signal});
   if(!resp.ok)throw Error('Backend unavailable');
   const r=await resp.json();
   if(!r.ok)throw Object.assign(Error('Order not acknowledged'),{code:r.code});
   return r;
  }finally{clearTimeout(timeout)}
 }
 async function submit(d,onMailFailure){
   const r=await call(d);
   if(r.status!=='CONFIRMED'||r.method!=='cod'||r.id!==d.product||r.grams!==d.grams||r.total!==d.total||
     !/^HA-[A-F0-9]{20}$/.test(r.ref)||!/^\d{4}$/.test(r.code)||!Number.isFinite(r.at))throw Error('Bad receipt');
   notify(d,r).catch(()=>onMailFailure?.());
   return r;
 }
 async function paid(token,id,fail){
  const r=await call({action:'checkUPI',token});
  if(r.waiting)return null;
  if(r.method!=='online'||r.id!==id||r.status!=='CONFIRMED'||r.paymentStatus!=='PAID'||!/^HA-[A-F0-9]{20}$/.test(r.ref)||!/^\d{4}$/.test(r.code)||!Number.isFinite(r.at))throw Error('No payment confirmation');
  notify({...r,product:id},r).catch(fail);
  return r;
 }
 window.CODOrders={submit,call,paid};
})();
