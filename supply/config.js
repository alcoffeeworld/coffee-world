/*
  Settings for the packaging & hospitality supply landing page (supply/index.html).
  Leave a value empty and the page simply hides that item. Never put invented details here.

  - brandAr / brandEn: the company name shown in the header and footer.
  - email: the public contact email (shows an email button next to the form and in the footer).
  - whatsapp: international number with country code, digits only, e.g. '9665XXXXXXXX'.
  - social: links to real accounts only, e.g. { instagram: 'https://instagram.com/...' }.

  Form delivery uses the same keys as the coffee site (assets/js/config.js):
  - web3formsKey: sends each request to your inbox.
  - supabaseUrl + supabaseAnonKey: saves each request in the admin inbox ("رسائل التواصل").
*/
window.SUPPLY_CONFIG = {
  brandAr: 'شريك التوريد',
  brandEn: 'Supply Partner',
  email: '',
  whatsapp: '',
  social: {
    instagram: '',
    linkedin: '',
    x: '',
    tiktok: ''
  }
};
