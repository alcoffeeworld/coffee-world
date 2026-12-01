/*
  Site settings. These keys are public by design (they are meant to live in browser code):
  - supabaseUrl / supabaseAnonKey: Supabase project > Settings > API ("Project URL" and the "anon public" key).
    Data is protected by the row-level security rules in supabase/schema.sql, not by hiding this key.
  - web3formsKey: the access key Web3Forms emails you after you enter your address at web3forms.com.
  Leave a value empty to keep that feature on its built-in fallback.
*/
window.SITE_CONFIG = {
  siteName: 'عالم القهوة',
  supabaseUrl: 'https://tlionruzugimyzevfuyu.supabase.co',
  supabaseAnonKey: 'sb_publishable_EwLV0plxcykNnCsZnOL8Lw_yPM7GfjT',
  web3formsKey: '11a0fa9f-da6e-419a-b5ba-e85d6a0f2b9c',
  newsBucket: 'news'
};
