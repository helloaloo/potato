/**
 * HelloAloo - central business configuration.
 * Every reusable business value lives here so Phase 2 (checkout) can share it.
 */
window.HELLOALOO_CONFIG = Object.freeze({
  brandName: 'HelloAloo',
  email: 'helloaloo.in@gmail.com',
  address: '886, Sahapur Khaca Rd, Old City, Halim Ni Khadki, Shahpur, Ahmedabad, Gujarat 380001',
  latitude: 23.0352451,
  longitude: 72.5823777,
  mapsUrl: 'https://www.google.com/maps?q=23.0352451,72.5823777',

  // Pricing and delivery rules
  pricePerKg: 20,
  minQuantityKg: 1,
  maxOnlineQuantityKg: 15,
  deliveryRadiusMetres: 1000,
  minDeliveryMinutes: 20,
  maxDeliveryMinutes: 30,

  // Demo is restricted to local preview. Paste the Google Apps Script web app /exec URL into ordersUrl to enable hosted COD.
  products:{normal:{id:'normal',name:'Normal Aloo',onlinePricePerKg:20,codPricePerKg:20,checkoutUrl:'./normal-aloo.html',image:'assets/images/normal-aloo.webp'},baby:{id:'baby',name:'Baby Aloo',onlinePricePerKg:20,codPricePerKg:20,checkoutUrl:'./baby-aloo.html',image:'assets/images/baby-aloo.webp'},red:{id:'red',name:'Red Aloo',onlinePricePerKg:20,codPricePerKg:20,checkoutUrl:'./red-aloo.html',image:'assets/images/red-aloo.webp'}},
  delivery:{min:1000,max:15000,step:500,freeAbove:5000,charges:{1000:10,1500:0,2000:5,2500:0,3000:5,3500:0,4000:5,4500:0,5000:5}},
  ordersUrl: 'https://script.google.com/macros/s/AKfycbywJ3zLBgE6gAv3cru7lAwu2ByL-M2bhEyhIabjW8Q8X80qlS2wLX_MSKXU-twjhT8P/exec',
  localDemo: false,

  // Web3Forms for enquiries and confirmed orders.
  web3forms: {
    endpoint: 'https://api.web3forms.com/submit',
    accessKey: '3f1358cd-5771-4172-8b82-257e545257fc',
    subject: 'New Contact Enquiry \u2014 HelloAloo',
    fromName: 'HelloAloo Website'
  },

  // Production SEO values. Fill in current public address (see README).
  siteUrl: 'https://helloaloo.web.app/'
});
