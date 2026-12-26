(()=>{
 const rows={
 'help.keep':['Keep your 4-digit code','4-digit code sambhal ke rakho','4 अंकों का कोड संभालें','4 અંકનો કોડ સાચવો'],
 'help.short':['Share only at delivery. Lost it? Verify your details or proof and pay ₹5 extra. No verification, no handover.','Delivery par hi batao. Code kho gaya? Details ya proof verify karao aur ₹5 extra do. Bina verification delivery nahi hogi.','डिलीवरी पर ही बताएं। कोड खो गया? जानकारी या प्रमाण की पुष्टि कराकर ₹5 अतिरिक्त दें। बिना पुष्टि डिलीवरी नहीं होगी।','ડિલિવરી વખતે જ આપો. કોડ ખોવાયો? વિગતો કે પુરાવાની ચકાસણી કરાવી ₹5 વધારાના આપો. ચકાસણી વિના ડિલિવરી નહીં મળે.'],
 'help.find':['Look for your receipt','Receipt check karo','रसीद खोजें','રસીદ શોધો'],
 'help.verify':['Verify with the owner','Owner se verify karao','मालिक से पुष्टि कराएं','માલિક પાસે ચકાસણી કરાવો'],
 'help.lookup':['Check Downloads for your HelloAloo receipt. Share your code only at handover.','Downloads mein HelloAloo receipt dekho. Code delivery par hi batao.','डाउनलोड में HelloAloo की रसीद देखें। कोड डिलीवरी पर ही बताएं।','ડાઉનલોડમાં HelloAlooની રસીદ તપાસો. કોડ ડિલિવરી વખતે જ આપો.'],
 'help.proof':['Tell the owner your name, phone, delivery address and order, or show proof in person. Never share an OTP or UPI PIN.','Owner ko naam, phone, address aur order batao ya saamne proof dikhao. OTP ya UPI PIN mat dena.','मालिक को नाम, फ़ोन, पता और ऑर्डर बताएं या सामने प्रमाण दिखाएं। OTP या UPI PIN न दें।','માલિકને નામ, ફોન, સરનામું અને ઓર્ડર જણાવો અથવા રૂબરૂ પુરાવો બતાવો. OTP કે UPI PIN આપશો નહીં.'],
 'help.extra':['The ₹5 fee applies only if you cannot show the code. Any COD balance is separate.','Code na ho tabhi ₹5 extra lagenge. COD alag hai.','कोड न होने पर ही ₹5 अतिरिक्त लगेंगे। COD अलग है।','કોડ ન હોય તો જ ₹5 વધારાના લાગશે. COD અલગ છે.'],
 'help.nav':['Help','Help','मदद','મદદ'],
 'help.title':['Lost your delivery code?','Delivery code kho gaya?','डिलीवरी कोड खो गया?','ડિલિવરી કોડ ખોવાઈ ગયો?'],
 'help.save':['Save your 4-digit code. Share it only at delivery.','4-digit code save karo. Sirf delivery par batao.','4 अंकों का कोड संभालें। डिलीवरी पर ही बताएं।','4 અંકનો કોડ સાચવો. ડિલિવરી વખતે જ આપો.'],
 'help.fee':['No code? The owner must verify your order details or proof. Then pay ₹5 extra.','Code nahi hai? Owner se order details ya proof verify karao. Phir ₹5 extra do.','कोड नहीं है? मालिक से ऑर्डर की जानकारी या प्रमाण की पुष्टि कराएं। फिर ₹5 अतिरिक्त दें।','કોડ નથી? માલિક પાસે ઓર્ડરની વિગતો કે પુરાવાની ચકાસણી કરાવો. પછી ₹5 વધારાના આપો.'],
 'help.deny':['Without a code or verified proof, we cannot hand over the order.','Code ya verified details/proof ke bina delivery nahi hogi.','कोड या सत्यापित जानकारी या प्रमाण के बिना ऑर्डर नहीं मिलेगा।','કોડ કે ચકાસેલી વિગતો અથવા પુરાવા વિના ઓર્ડર મળશે નહીં.'],
 'help.pay':['Pay ₹5 to receive order','Order lene ke liye ₹5 pay karo','ऑर्डर लेने के लिए ₹5 दें','ઓર્ડર મેળવવા ₹5 ચૂકવો'],
 'help.payStep':['Pay once and send proof','₹5 pay karke proof bhejo','₹5 देकर प्रमाण भेजें','₹5 ચૂકવીને પુરાવો મોકલો'],
 'help.form':['Enter the 20 characters after HA- from the owner. Checking sends a missing-code request to the owner.','Owner ki ID mein HA- ke baad ke 20 characters likho. Check karne par owner ko request jaayegi.','HA- के बाद के 20 अक्षर भरें। जाँच पर मालिक को अनुरोध जाएगा।','HA- પછીના 20 અક્ષર લખો. તપાસથી માલિકને વિનંતી જશે.'],
 'help.check':['Check order','Order check karo','ऑर्डर जाँचें','ઓર્ડર તપાસો']
 }
 for(const [key,list] of Object.entries(rows))['en','hing','hi','gu'].forEach((l,i)=>HELLOALOO_TRANSLATIONS[l][key]=list[i])
 if(document.body.dataset.product)return

 const el=id=>document.getElementById(id),field=el('feeRef'),status=el('feeStatus'),check=el('feeCheck'),pay=el('feePay'),sheet=el('feeSheet')
 let seq=0,ref='',promptEvent
 const reset=()=>{seq++;ref='';check.hidden=false;check.disabled=false;pay.hidden=true;status.textContent=''}
 field.oninput=()=>{field.value=field.value.trim().toUpperCase().replace(/^HA-/,'');reset()}
 el('findFee').onsubmit=async e=>{
  e.preventDefault()
  if(check.disabled||check.hidden)return
  const id='HA-'+field.value,n=++seq
  if(!/^HA-[A-F0-9]{20}$/.test(id)){status.textContent='Enter all 20 characters after HA- from the owner.';return}
  check.disabled=true;status.textContent='Checking your order…'
  try{
   const resp=await fetch(HELLOALOO_CONFIG.ordersUrl,{method:'POST',body:JSON.stringify({action:'recovery',phase:'request',ref:id}),credentials:'omit',signal:AbortSignal.timeout(25000)})
   const r=await resp.json()
   if(seq!==n)return
   if(r.resolved){status.textContent='Replacement already issued. Contact the owner. Do not pay again.';return}
   if(r.code==='missing'){status.textContent='No active order found. Ask the owner for the full ID.';return}
   if(!r.ok||!r.found)throw Error()
   ref=id;pay.hidden=false;check.hidden=true;status.textContent='Order #'+id.slice(-6)+' found. Request recorded. Pay only once and send the screenshot to the owner.'
  }catch{if(seq===n)status.textContent='Could not check the order. Retry or contact the owner.'}
  finally{if(seq===n)check.disabled=false}
 }
 function openPayment(id){
  el('feeCaption').textContent='HelloAloo · Paytm Business'+(id?' · #'+id.slice(-6):'')
  el('sendProof').href='https://wa.me/917069331761?text='+encodeURIComponent('HelloAloo, please verify my ₹5 missing code payment'+(id?' for #'+id.slice(-6):'')+'. I am attaching the screenshot.')
  el('copyState').textContent='Scan and enter ₹5, or pay with your app below.'
  sheet.showModal();sheet.scrollTop=0
 }
 pay.onclick=()=>{if(ref&&ref==='HA-'+field.value)openPayment(ref)}
 el('feeClose').onclick=()=>sheet.close()
 sheet.onclose=()=>{if(location.hash==='#pay5')history.replaceState(null,'','#help')}
 async function copy(value,success){
  try{await navigator.clipboard.writeText(value);el('copyState').textContent=success}
  catch{el('copyState').textContent='Copy manually · '+value}
 }
 el('copyVpa').onclick=()=>copy('paytm.s54w6qv@pty','UPI ID copied')
 el('shareFee').onclick=async()=>{
  const url=new URL('./index.html#pay5',location.href).href
  if(navigator.share)try{await navigator.share({title:'HelloAloo',text:'₹5 missing code payment. Send a screenshot to the owner.',url});return}catch(e){if(e.name==='AbortError')return}
  await copy(url,'Payment link copied')
 }
 function load(){
  const m=location.hash.match(/^#help\/(HA-[A-F0-9]{20})$/)
  if(m){reset();field.value=m[1].slice(3);el('help').scrollIntoView()}
  if(location.hash==='#pay5'&&!sheet.open)openPayment('')
 }
 window.addEventListener('load',load);window.addEventListener('hashchange',load)
 if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
 const block=el('installBlock')
 if(window.matchMedia?.('(display-mode: standalone)').matches||navigator.standalone)block.hidden=true
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e})
 window.addEventListener('appinstalled',()=>{block.hidden=true})
 el('installSite').onclick=async()=>{
  if(promptEvent){const event=promptEvent;promptEvent=null;await event.prompt();return}
  el('installHint').textContent='Chrome or Edge · Open the menu and choose Install app. iPhone · Safari → Share → Add to Home Screen. If already installed, open HelloAloo from your home screen.'
 }
})()
