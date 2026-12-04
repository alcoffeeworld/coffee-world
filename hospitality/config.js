/*
  Settings for the hospitality landing page (hospitality/index.html).
  Leave a value empty and the page simply hides that item. Never put invented details here.

  - brandAr / brandEn: the company name shown in the header and footer (placeholder until the real name is set).
  - email: the public contact email (shows an email button beside the form and in the footer).
  - whatsapp: international number with country code, digits only, e.g. '9665XXXXXXXX'.
  - social: links to real accounts only, e.g. { instagram: 'https://instagram.com/...' }.

  Form delivery uses the same keys as the rest of the site (assets/js/config.js):
  - supabaseUrl + supabaseAnonKey: saves each request in the admin inbox ("رسائل التواصل").
  - web3formsKey: also sends each request to your inbox.
*/
window.HOSP_CONFIG = {
  brandAr: 'شريك الضيافة',
  brandEn: 'Hospitality Partner',
  email: '',
  whatsapp: '',
  social: {
    instagram: '',
    linkedin: '',
    x: '',
    tiktok: ''
  }
};
