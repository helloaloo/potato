// Private in-memory preview. No upload or permanent customer record.
window.demoReceipt=async function(r,t,download){
 const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=1660;
 const c=canvas.getContext('2d');
 const box=(x,y,w,h,color,radius=30)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,radius);c.fill()};
 // The site resolves Light, Dark and System to the active data-theme.
 const paint=()=>{
   const dark=document.documentElement.dataset.theme==='dark';
   const ink=dark?'#F2EFE4':'#1b3326',green=dark?'#6FD1A2':'#126040';
   function label(v,x,y,size=32,align='center',color=ink,width=800){
     c.font='bold '+size+'px system-ui, sans-serif';c.fillStyle=color;c.textAlign=align;c.fillText(v,x,y,width);
   }
   box(0,0,1000,1660,dark?'#1B201C':'#fffaf0',0);box(36,36,928,1588,dark?'#242B25':'white',50);
   box(70,70,860,82,'#ffce52');label(r.method==='online'?'UPI  /  '+t('paid'):r.test===false?'COD  /  '+t('due'):r.test?'TEST  /  NO REAL ORDER OR PAYMENT':'DEMO  /  NO REAL ORDER OR PAYMENT',500,124,32,'center','#1b3326');
   const mask=document.querySelector('.brand-mascot');
   if(mask?.complete&&mask.naturalWidth&&location.protocol!=='file:')c.drawImage(mask,415,155,170,170);
   label('HelloAloo',500,382,68,'center',green);
   label((r.test?'LOCAL TEST':t('done'))+'  ·  '+'#'+r.ref.slice(-6),500,448,36);label(r.date,500,500,28);
   const rows=[[t('receiver'),r.name],[t('form.phone'),r.phone],[t('p_'+r.id),r.grams/1000+' '+t('kg')+' × '+t('rate')+' = ₹'+r.sub],[t('fees.fee'),r.fee?'₹'+r.fee:t('free')],[t('total'),'₹'+r.total],[t('pay'),r.method==='online'?'UPI · '+t('paid'):'COD · '+t('due')]];
   rows.forEach(([a,b],i)=>{const y=590+i*72;label(a,100,y,31,'left',ink,350);label(b,900,y,34,'right',green,425)});
   box(86,1014,828,242,dark?'#243A2D':'#e5f4e8');label(t('code'),500,1080,36);label([...r.code].join('  '),500,1200,106,'center',green);
   label(t('guard'),500,1315,27);label(r.recovered?'Missing Code  ·  ₹5  ·  '+t('paid'):t('help.fee'),500,1380,25,'center',ink,830);label(r.recovered?r.updated:t('help.deny'),500,1424,25,'center',ink,830);
   label('helloaloo.github.io/potato/#help',500,1490,29,'center',green);
   label(HELLOALOO_CONFIG.email,500,1550,27,'center',ink);
 };
 paint();
 if(!download){
   // Refresh an open preview when the OS switches its preferred theme.
   const panel=document.getElementById('panel');
   if(panel && typeof MutationObserver!=='undefined'){
     const observer=new MutationObserver(()=>{
       if(canvas.isConnected && panel.open)paint();
       else observer.disconnect();
     });
     observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
     panel.addEventListener('close',()=>observer.disconnect(),{once:true});
   }
   return canvas;
 }
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
 if(!blob)throw Error('PNG');
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='HelloAloo-'+'#'+r.ref.slice(-6)+'.png';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
};
