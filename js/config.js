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
  onlinePricePerKg: 20,
  codPricePerKg: 23,
  onlineSavingPerKg: 3,
  minQuantityKg: 1,
  maxOnlineQuantityKg: 15,
  freeDeliveryLimitKg: 10,
  deliveryRadiusMetres: 1000,
  minDeliveryMinutes: 20,
  maxDeliveryMinutes: 30,
  // Not finalised by the owner. Intentionally null. Decide in Phase 2.
  heavyOrderTransportCharge: null,

  // Phase 2 switch. Keep false until ./checkout.html exists.
  checkoutEnabled: false,
  checkoutUrl: './checkout.html',

  // Web3Forms (contact enquiries only). The access key is public by design.
  web3forms: {
    endpoint: 'https://api.web3forms.com/submit',
    accessKey: '3f1358cd-5771-4172-8b82-257e545257fc',
    subject: 'New Contact Enquiry \u2014 HelloAloo',
    fromName: 'HelloAloo Website'
  },

  // Production SEO values. Fill in after the domain is live (see README).
  siteUrl: ''
});
