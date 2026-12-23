// Core dashboard labels. Values are never inserted as HTML.
const languages={
 Home:['Home','होम','હોમ'],Orders:['Orders','ऑर्डर','ઓર્ડર'],Partners:['Partners','साथी','સાથીઓ'],History:['History','इतिहास','ઇતિહાસ'],Settings:['Settings','सेटिंग्स','સેટિંગ્સ'],
 'Delivery overview':['Delivery ka haal','डिलीवरी विवरण','ડિલિવરી વિગતો'],'Add partner':['Partner jodo','साथी जोड़ें','સાથી ઉમેરો'],'Open orders':['Khule orders','खुले ऑर्डर','બાકી ઓર્ડર'],'On route':['Raaste mein','रास्ते में','રસ્તામાં'],'Active team':['Active team','सक्रिय साथी','સક્રિય સાથીઓ'],'Live orders':['Live orders','लाइव ऑर्डर','લાઇવ ઓર્ડર'],'View all':['Sab dekho','सभी देखें','બધા જુઓ'],
 'Ready to deliver':['Delivery ke liye taiyaar','डिलीवरी के लिए तैयार','ડિલિવરી માટે તૈયાર'],'You’re inactive':['Aap inactive ho','आप निष्क्रिय हैं','તમે નિષ્ક્રિય છો'],'New offers expire in 60 seconds.':['Offer 60 second tak rahega.','ऑफ़र 60 सेकंड तक रहेगा।','ઓફર 60 સેકન્ડ સુધી રહેશે.'],'New offers are paused.':['Naye offers band hain.','नए ऑफ़र बंद हैं।','નવી ઓફર બંધ છે.'],
 'My orders':['Mere orders','मेरे ऑर्डर','મારા ઓર્ડર'],'COD due':['Cash baaki','नकद बाकी','રોકડ બાકી'],'Active':['Active','सक्रिय','સક્રિય'],'Inactive':['Inactive','निष्क्रिय','નિષ્ક્રિય'],'Accept delivery':['Delivery lo','स्वीकार करें','સ્વીકારો'],'Decline':['Mana karo','अस्वीकार करें','નકારો'],'Mark as picked up':['Pickup ho gaya','ऑर्डर ले लिया','ઓર્ડર લીધો'],'Start delivery':['Delivery shuru karo','डिलीवरी शुरू करें','ડિલિવરી શરૂ કરો'],'Enter secret code':['Secret code daalo','गुप्त कोड डालें','ગુપ્ત કોડ દાખલ કરો'],'Verify & complete delivery':['Code verify karo','कोड जाँचकर पूरा करें','કોડ ચકાસીને પૂર્ણ કરો'],'Invalid code':['Galat code','गलत कोड','ખોટો કોડ'],'Code verified':['Code sahi hai','कोड सही है','કોડ સાચો છે'],'Deliver myself':['Khud deliver karu','खुद डिलीवर करें','જાતે પહોંચાડો'],'Assign partner':['Partner chuno','साथी चुनें','સાથી પસંદ કરો'],'Delivery partners':['Delivery partners','डिलीवरी साथी','ડિલિવરી સાથીઓ'],'Switch theme':['Theme badlo','थीम बदलें','થીમ બદલો'],'Sign out':['Logout','लॉग आउट','લૉગ આઉટ'],'Waiting':['Intezaar','प्रतीक्षा','રાહમાં'],'Accepted':['Accept kiya','स्वीकृत','સ્વીકાર્યું'],'Delivered':['Pahunch gaya','पहुँच गया','પહોંચી ગયું'],'Picked up':['Pickup ho gaya','ले लिया','લીધો'],'Offered':['Offer','ऑफ़र','ઓફર'],'Open Maps':['Map kholo','मैप खोलें','નકશો ખોલો'],'Enable notifications':['Alerts chalu karo','सूचनाएँ चालू करें','સૂચનાઓ ચાલુ કરો']
}
function translate(root){
 const lang=Number(localStorage.haDeliveryLang||0)
 if(!lang)return
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 let n
 while(n=walker.nextNode()){
  const t=n.nodeValue.trim()
  if(Object.hasOwn(languages,t)&&!n.parentElement.closest('input,select,option'))n.nodeValue=n.nodeValue.replace(t,languages[t][lang-1])
 }
}
