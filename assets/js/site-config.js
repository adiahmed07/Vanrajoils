window.VANRAJ_CONFIG = Object.freeze({
  brandName: 'Vanraj Oil Mill',
  legalName: 'A A MASTER & Co.',
  foundingYear: 1969,
  city: 'Palanpur, Gujarat',
  address: 'Sariya Marg, Kamalpura Road, Palanpur, Banaskantha, Gujarat 385001',
  phonePrimary: '9824465086',
  phoneSecondary: '7990016017',
  whatsappPhone: '919824465086',
  email: 'aamaster.support@gmail.com',
  instagramUrl: 'https://www.instagram.com/vanrajoilmill_/',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Sariya+Marg+Kamalpura+Road+Palanpur+Gujarat+385001',
  // After deploying the backend on Render/Railway, paste its HTTPS URL below
  // (e.g. 'https://vanraj-oil-mill-api.onrender.com'). Leave '' for local dev on port 4000.
  paymentApiBase: '',

  // Leave blank until verified; UI automatically hides blank fields.
  compliance: Object.freeze({
    fssaiNumber: '',
    gstin: ''
  }),

  delivery: Object.freeze({
    freeDeliveryThreshold: null,
    standardDeliveryCharge: null,
    confirmationText: 'Call 9824465086 to confirm delivery availability, charges, and timing.'
  }),

  // Optional YouTube/MP4 URLs for Mill & Recipe showcase. Leave empty to show clean static cards.
  mediaVideos: Object.freeze([])
});
