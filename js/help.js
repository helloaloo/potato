(()=>{
 // Both buttons must retain the gateway's original transaction reference.
 window.helloAlooIntent=(raw,amount)=>{
  try{
   if(typeof raw!=='string'||!raw.startsWith('upi://pay?')||/[#\s]/.test(raw))return ''
   const q=new URL(raw).searchParams
   if(['pa','am','cu'].some(k=>q.getAll(k).length!==1)||q.get('cu')!=='INR'||!/^\d+(\.\d{1,2})?$/.test(q.get('am'))||Number(q.get('am'))!==amount)return ''
   if(!/^[a-z0-9._-]+@[a-z0-9.-]+$/i.test(q.get('pa'))||!(q.get('tr')||q.get('tn')))return ''
   return raw
  }catch{return ''}
 }
 const rows={
 'help.app':['Pay via UPI app','UPI app se pay karo','UPI ऐप से भुगतान करें','UPI ઍપથી ચૂકવો'],
 'help.qr':['Open secure checkout · QR','Secure checkout · QR','सुरक्षित चेकआउट · QR','સુરક્ષિત ચેકઆઉટ · QR'],
 'help.success':['Owner approved · ₹5 unpaid','Owner approval mila · ₹5 baaki','मंज़ूरी मिली · ₹5 बाकी','મંજૂરી મળી · ₹5 બાકી'],
 'help.pending':['Checking ₹5 payment…','₹5 payment check ho raha hai…','₹5 का भुगतान जाँच रहे हैं…','₹5 ની ચુકવણી તપાસી રહ્યા છીએ…'],
 'help.keep':['Keep your 4-digit code','4-digit code sambhal ke rakho','4 अंकों का कोड संभालें','4 અંકનો કોડ સાચવો'],
 'help.short':['Share only at delivery. Lost it? Verify your details or proof and pay ₹5 extra. No verification, no handover.','Delivery par hi batao. Code kho gaya? Details ya proof verify karao aur ₹5 extra do. Bina verification delivery nahi hogi.','डिलीवरी पर ही बताएं। कोड खो गया? जानकारी या प्रमाण की पुष्टि कराकर ₹5 अतिरिक्त दें। बिना पुष्टि डिलीवरी नहीं होगी।','ડિલિવરી વખતે જ આપો. કોડ ખોવાયો? વિગતો કે પુરાવાની ચકાસણી કરાવી ₹5 વધારાના આપો. ચકાસણી વિના ડિલિવરી નહીં મળે.'],
 'help.find':['Look for your receipt','Receipt check karo','रसीद खोजें','રસીદ શોધો'],
 'help.verify':['Verify with the owner','Owner se verify karao','मालिक से पुष्टि कराएं','માલિક પાસે ચકાસણી કરાવો'],
 'help.payStep':['Pay after approval','Approval ke baad pay karo','मंज़ूरी के बाद भुगतान करें','મંજૂરી પછી ચૂકવો'],
 'help.lookup':['Check Downloads for your HelloAloo receipt. Share your code only at handover.','Downloads mein HelloAloo receipt dekho. Code delivery par hi batao.','डाउनलोड में HelloAloo की रसीद देखें। कोड डिलीवरी पर ही बताएं।','ડાઉનલોડમાં HelloAlooની રસીદ તપાસો. કોડ ડિલિવરી વખતે જ આપો.'],
 'help.proof':['Tell the owner your name, phone, delivery address and order, or show proof in person. Never share an OTP or UPI PIN.','Owner ko naam, phone, address aur order batao ya saamne proof dikhao. OTP ya UPI PIN mat dena.','मालिक को नाम, फ़ोन, पता और ऑर्डर बताएं या सामने प्रमाण दिखाएं। OTP या UPI PIN न दें।','માલિકને નામ, ફોન, સરનામું અને ઓર્ડર જણાવો અથવા રૂબરૂ પુરાવો બતાવો. OTP કે UPI PIN આપશો નહીં.'],
 'help.extra':['The ₹5 fee applies only if you cannot show the code. Any COD balance is separate.','Code na ho tabhi ₹5 extra lagenge. COD alag hai.','कोड न होने पर ही ₹5 अतिरिक्त लगेंगे। COD अलग है।','કોડ ન હોય તો જ ₹5 વધારાના લાગશે. COD અલગ છે.'],
 'help.form':['Enter the 20 characters after HA- or open the owner’s link. Use the same browser until you receive the new code.','Order ID daalo ya owner ka link kholo. Payment confirm hone tak wait karo.','पूरा ऑर्डर ID डालें या मालिक का लिंक खोलें। भुगतान की पुष्टि होने दें।','પૂરો ઓર્ડર ID લખો અથવા માલિકની લિંક ખોલો. ચુકવણીની પુષ્ટિની રાહ જુઓ.'],
 'help.nav':['Help','Help','मदद','મદદ'],
 'help.title':['Lost your delivery code?','Delivery code kho gaya?','डिलीवरी कोड खो गया?','ડિલિવરી કોડ ખોવાઈ ગયો?'],
 'help.save':['Save your 4-digit code. Share it only at delivery.','4-digit code save karo. Sirf delivery par batao.','4 अंकों का कोड संभालें। डिलीवरी पर ही बताएं।','4 અંકનો કોડ સાચવો. ડિલિવરી વખતે જ આપો.'],
 'help.fee':['No code? The owner must verify your order details or proof. Then pay ₹5 extra.','Code nahi hai? Owner se order details ya proof verify karao. Phir ₹5 extra do.','कोड नहीं है? मालिक से ऑर्डर की जानकारी या प्रमाण की पुष्टि कराएं। फिर ₹5 अतिरिक्त दें।','કોડ નથી? માલિક પાસે ઓર્ડરની વિગતો કે પુરાવાની ચકાસણી કરાવો. પછી ₹5 વધારાના આપો.'],
 'help.deny':['Without a code or verified proof, we cannot hand over the order.','Code ya verified details/proof ke bina delivery nahi hogi.','कोड या सत्यापित जानकारी या प्रमाण के बिना ऑर्डर नहीं मिलेगा।','કોડ કે ચકાસેલી વિગતો અથવા પુરાવા વિના ઓર્ડર મળશે નહીં.'],
 'help.how':['Check your downloads for the receipt. If it is missing, contact the delivery partner. Tell the owner your name, phone, address and order, or show proof in person. Never share UPI PINs or OTPs.','Downloads mein receipt dekho. Na mile to partner se baat karo. Owner ko naam, phone, address aur order batao ya saamne proof dikhao. OTP ya UPI PIN mat dena.','डाउनलोड में रसीद देखें। न मिले तो डिलीवरी साथी से बात करें। मालिक को नाम, फ़ोन, पता और ऑर्डर बताएं या सामने प्रमाण दिखाएं। OTP या UPI PIN न दें।','ડાઉનલોડમાં રસીદ તપાસો. ન મળે તો ડિલિવરી સાથીને કહો. માલિકને નામ, ફોન, સરનામું અને ઓર્ડર જણાવો અથવા રૂબરૂ પુરાવો બતાવો. OTP કે UPI PIN આપશો નહીં.'],
 'help.step':['After owner approval, enter the full order ID or use the link the owner gives you. ₹5 is separate from any COD balance. Wait for confirmation before handover.','Approval ke baad poori order ID daalo ya owner ka link kholo. ₹5 COD se alag hain. Confirmation ka wait karo.','मंज़ूरी के बाद पूरा ऑर्डर ID डालें या मालिक का लिंक खोलें। ₹5 COD से अलग हैं। भुगतान की पुष्टि होने दें।','મંજૂરી પછી પૂરો ઓર્ડર ID લખો અથવા માલિકની લિંક ખોલો. ₹5 CODથી અલગ છે. ચુકવણીની પુષ્ટિની રાહ જુઓ.'],
 'help.check':['Check approval','Approval check karo','मंज़ूरी जांचें','મંજૂરી તપાસો'],
 'help.pay':['Pay ₹5 to receive order','Order lene ke liye ₹5 pay karo','ऑर्डर लेने के लिए ₹5 दें','ઓર્ડર મેળવવા ₹5 ચૂકવો'],
 'help.wait':['Approval not granted. Ask the owner to verify your order.','Payment available nahi hai. Owner se order verify karao.','भुगतान उपलब्ध नहीं। मालिक से पुष्टि कराएं।','ચુકવણી ઉપલબ્ધ નથી. માલિક પાસે ચકાસણી કરાવો.'],
 'help.paid':['₹5 confirmed. Show this to your delivery partner.','₹5 mil gaye. Partner ko dikhao.','₹5 मिल गए। डिलीवरी साथी को दिखाएं।','₹5 મળ્યા. ડિલિવરી સાથીને બતાવો.'],
 'help.retry':['Check payment','Payment check karo','भुगतान जांचें','ચુકવણી તપાસો'],
 'help.fail':['Unable to confirm. Check again before paying.','Confirm nahi hua. Dobara pay karne se pehle check karo.','पुष्टि नहीं हुई। दोबारा भुगतान से पहले जांचें।','પુષ્ટિ થઈ નથી. ફરી ચૂકવતાં પહેલાં તપાસો.']
 }
 for(const [key,list] of Object.entries(rows))['en','hing','hi','gu'].forEach((l,i)=>HELLOALOO_TRANSLATIONS[l][key]=list[i])
 if(document.body.dataset.product)return
 const el=id=>document.getElementById(id),form=el('findFee'),field=el('feeRef'),status=el('feeStatus'),pay=el('feePay'),host=el('hostedPay'),check=el('feeCheck')
 let seq=0,waiting=false
 let poll,started=0,deadlineTimer
 const result=document.createElement('div')
 result.className='feeResult'
 form.append(result)
 function showReceipt(r,ref){
  if(!r||!/^\d{4}$/.test(r.code)){status.textContent='Payment received. Open the original browser to see your code.';return}
  const t=HelloAloo.t
  const data={...r,ref,test:false,recovered:true,name:'—',phone:'—',updated:new Date(r.at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST'}
  status.textContent='Missing Code · #'+ref.slice(-6)+' · ₹5 '+t('paid')
  result.innerHTML='<strong>'+t('code')+'</strong><div class="newPin">'+[...r.code].map(n=>'<b>'+n+'</b>').join('')+'</div><small>'+t('guard')+'</small><button type="button">'+t('preview')+'</button><button type="button">'+t('download')+'</button>'
  const [view,save]=result.querySelectorAll('button')
  view.onclick=async()=>{const canvas=await demoReceipt(data,t,false);if(view.isConnected){result.querySelector('canvas')?.remove();result.append(canvas);canvas.scrollIntoView({block:'nearest'})}}
  save.onclick=()=>demoReceipt(data,t,true).catch(()=>view.click())
 }
 const reset=()=>{delete status.dataset.state;clearTimeout(poll);clearTimeout(deadlineTimer);started=0;result.replaceChildren();check.hidden=false;seq++;waiting=false;pay.hidden=host.hidden=true;status.textContent='';check.disabled=false;check.dataset.i18n='help.check';check.textContent=HelloAloo.t('help.check')}
 field.oninput=()=>{field.value=field.value.trim().toUpperCase().replace(/^HA-/,'');reset()}
 const normalize=()=>field.value.trim().toUpperCase().replace(/^HA-/,'')
 let approved='',guardPay
 pay.onclick=e=>{
  if(pay.hasAttribute('href'))return guardPay?.(e)
  if(!pay.hasAttribute('href')){
   e.preventDefault()
   if(approved==='HA-'+normalize()&&!check.disabled)update('start')
  }
 }
 function schedule(n){
  waiting=true
  if(!started)started=Date.now()
  if(Date.now()-started<360000)poll=setTimeout(()=>{if(!document.hidden&&n===seq)update('poll')},8000)
 }
 async function update(phase='lookup'){
  clearTimeout(poll);clearTimeout(deadlineTimer)
  const sent=Date.now()
  const ref='HA-'+normalize(),n=++seq,t=HelloAloo.t
  delete status.dataset.state
  approved=''
  const clearLinks=()=>{
   pay.hidden=host.hidden=true
   pay.removeAttribute('href');host.removeAttribute('href')
  }
  const refreshing=phase==='poll'&&!pay.hidden&&pay.hasAttribute('href')
  if(!refreshing)clearLinks()
  pay.removeAttribute('role')
  pay.removeAttribute('tabindex')
  if(!/^HA-[A-F0-9]{20}$/.test(ref)){status.textContent='Enter the 20 characters after HA- from the owner.';return}
  check.hidden=false;check.disabled=true;if(!refreshing)status.textContent=phase==='poll'?t('help.pending'):'…'
  try{
   const key='ha.fee.'+ref
   let client=localStorage.getItem(key)
   if(!client){client=Array.from(crypto.getRandomValues(new Uint8Array(24)),v=>v.toString(16).padStart(2,'0')).join('');localStorage.setItem(key,client)}
   const res=await fetch(HELLOALOO_CONFIG.ordersUrl,{method:'POST',body:JSON.stringify({action:'recovery',ref,client,phase,check:phase!=='start'}),signal:AbortSignal.timeout(30000),credentials:'omit'})
   const r=await res.json()
   if(n!==seq)return
   clearLinks()
   if(r.ok&&r.reconciling){
    status.textContent='The payment window has ended. FamGateway still shows pending. Check payment again in 30 seconds. Do not pay twice.'
    check.dataset.i18n='help.retry';check.textContent=t('help.retry');schedule(n);return
   }
   if(r.ok&&r.expired){
    waiting=false;started=0
    status.textContent='Payment session ended. If money was debited, contact the owner. Otherwise check approval for a new link.'
    check.dataset.i18n='help.check';check.textContent=t('help.check');return
   }
   if(r.disabled||r.code==='other-device'){
    status.textContent=r.disabled?'UPI is unavailable. Contact the owner.':'Continue in the browser that started payment.'
    waiting=false;started=0;check.dataset.i18n='help.check';check.textContent=t('help.check');return
   }
   if(!r.ok){
    if(r.code!=='missing')throw Error()
    status.textContent=t('help.wait');waiting=false;return
   }
   if(r.paid){check.hidden=true;waiting=false;showReceipt(r.receipt,ref);return}
   const success=t('help.success')+' · #'+ref.slice(-6)
   if(r.approved){
    pay.removeAttribute('target')
    approved=ref;pay.dataset.i18n='help.pay';pay.textContent=t('help.pay');status.textContent=success;check.hidden=true;pay.hidden=false
    pay.setAttribute('role','button');pay.tabIndex=0;return
   }
   if(!/^https:\/\/famgateway\.in\/pay\.php\?order_id=fg_[a-zA-Z0-9_-]+$/.test(r.checkout))throw Error()
   const direct=window.helloAlooIntent(r.intent,5)
   const deadline=sent+Math.min(300000,Number(r.remainingMs??300000))
   const stale=()=>!(deadline>Date.now()+30000)
   if(stale()){
    status.textContent='This session is ending. Wait for the status check before retrying.'
    schedule(n);return
   }
   const guard=e=>{if(stale()){e.preventDefault();if(n===seq)update('poll')}}
   host.onclick=guard
   guardPay=guard
   deadlineTimer=setTimeout(()=>{if(n===seq)update('poll')},deadline-Date.now()-30000)
   pay.dataset.i18n='help.qr';pay.textContent=t('help.qr')+' · ₹5'
   pay.href=r.checkout;pay.target='_blank';pay.rel='noopener noreferrer';pay.hidden=false
   host.removeAttribute('target');host.textContent=t('help.app')+' · ₹5'
   host.hidden=!direct
   if(direct)host.href=direct
   else host.removeAttribute('href')
   status.dataset.state='pending'
   status.textContent='Choose QR or one UPI app. Pay only once · #'+ref.slice(-6)+' · Valid until '+new Date(deadline).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata'})+' IST. ₹5 payment not confirmed. If debited, do not pay again.'
   check.dataset.i18n='help.retry';check.textContent=t('help.retry')
   schedule(n)
   // A deliberate tap opens either link, including on browsers blocking async redirects.
  }catch{
   if(n===seq){clearLinks();status.textContent=t('help.fail');if(waiting||phase==='start')schedule(n)}
  }finally{if(n===seq)check.disabled=false}
 }
 pay.onkeydown=e=>{if(!pay.hasAttribute('href')&&['Enter',' '].includes(e.key)){e.preventDefault();pay.click()}}
 form.onsubmit=e=>{e.preventDefault();if(!check.disabled&&!check.hidden)update(waiting?'poll':'lookup')}
 function load(){
  const m=location.hash.match(/^#help\/(HA-[A-F0-9]{20})$/)
  if(m){field.value=m[1].slice(3);reset();el('help').scrollIntoView();update()}
 }
 window.addEventListener('load',load)
 window.addEventListener('hashchange',load)
 window.addEventListener('pageshow',e=>{if(e.persisted&&waiting&&!check.disabled)update('poll')})
 document.addEventListener('visibilitychange',()=>{if(waiting&&!document.hidden&&!check.disabled)update('poll')})
})()
