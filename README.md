# عالم القهوة

موقع عربي عن القهوة: أخبار وقصص، خريطة مصادر القهوة، التوريد، ومحتوى المقاهي، مع لوحة تحكم لإضافة الأخبار.

## محتويات المشروع

| الملف | الوظيفة |
|---|---|
| `index.html` | الصفحة الرئيسية، تعرض آخر 4 أخبار منشورة |
| `news.html` | صفحة كل الأخبار مع التصنيفات والبحث |
| `article.html?id=…` | صفحة الخبر الكامل |
| `admin/` | لوحة التحكم: إضافة الأخبار وتعديلها وحذفها، ورسائل نموذج التواصل |
| `assets/js/config.js` | مفاتيح الربط (Supabase وWeb3Forms) |
| `assets/js/news-api.js` | قراءة الأخبار من قاعدة البيانات |
| `supabase/schema.sql` | الجداول وقواعد الحماية وحاوية الصور |
| `map.json` | بيانات خريطة القهوة |
| `.github/workflows/pages.yml` | النشر التلقائي على GitHub Pages |

الموقع ملفات ثابتة (HTML وCSS وJavaScript) بدون خادم. الأخبار والرسائل والصور محفوظة في Supabase.

## خطوات الربط (مرة واحدة)

### 1. قاعدة البيانات (Supabase)
1. أنشئ حسابًا مجانيًا على supabase.com، ثم مشروعًا جديدًا.
2. افتح **SQL Editor**، والصق محتوى `supabase/schema.sql`. بريد الأدمن فيه `alcoffeeworld@gmail.com`، ثم اضغط **Run**.
3. من **Authentication > Users** اضغط **Add user > Create new user**، وأدخل نفس البريد وكلمة مرور قوية، وفعّل **Auto Confirm User**.
4. من **Authentication > Sign In / Providers** أوقف **Allow new users to sign up**، حتى لا يسجّل أحد غيرك.
5. من **Project Settings > API** انسخ **Project URL** ومفتاح **anon public** إلى `assets/js/config.js`.

> مفتاح anon عام بطبيعته ومسموح يكون في كود الموقع. الحماية تأتي من قواعد الصلاحيات في `schema.sql`: الزوار يقرؤون الأخبار المنشورة ويرسلون الرسائل فقط، والتعديل للحسابات المضافة في جدول `admins`. لا تضع مفتاح `service_role` في الموقع أبدًا.

### 2. نموذج التواصل على البريد (Web3Forms)
1. ادخل web3forms.com واكتب بريدك، وسيصلك **Access Key**.
2. ضعه في `web3formsKey` داخل `assets/js/config.js`.

كل رسالة تصل على بريدك، وتنحفظ كمان في لوحة التحكم تحت «رسائل التواصل».

### 3. النشر على GitHub Pages
1. من إعدادات المستودع: **Settings > Pages > Source: GitHub Actions**.
2. أي تعديل على الفرع `main` ينشر الموقع تلقائيًا على `https://<اسم-الحساب>.github.io/<اسم-المستودع>/`.
3. لوحة التحكم على `…/admin/`.

## إضافة خبر
1. افتح `/admin/` وسجّل الدخول.
2. اضغط **خبر جديد**، واكتب العنوان والملخص والنص الكامل، واختر التصنيف وصورة الغلاف.
3. الحالة **منشور** يظهر فورًا، و**مسودة** لا يظهر. وتاريخ مستقبلي يعني نشر مجدول.
4. النص يدعم العناوين والقوائم والاقتباسات والروابط والصور داخل الخبر من شريط الأدوات، وتقدر تشوف المعاينة قبل الحفظ.

الأخبار تظهر مباشرة في الموقع بدون إعادة نشر، لأن الصفحات تقرأها من قاعدة البيانات.

## إيميلات التواصل المصمّمة (Resend)

الدالة `supabase/functions/contact-email` ترسل إيميلًا مصمّمًا بألوان الموقع لكل رسالة جديدة من النموذج.

1. سجّل في resend.com بنفس بريد الأدمن، وأنشئ **API Key** من صفحة API Keys.
2. في Supabase: **Edge Functions > Deploy a new function > Via Editor**، وسمّها `contact-email`، والصق محتوى `index.ts`، ثم **Deploy**. من إعدادات الدالة أوقف **Verify JWT** (الحماية بالمفتاح السري في الخطوة التالية).
3. **Edge Functions > Secrets**: أضف `RESEND_API_KEY` (المفتاح من Resend) و`WEBHOOK_SECRET` (أي نص طويل عشوائي تختاره).
4. **Database > Webhooks > Create a new hook**: الجدول `messages`، الحدث `Insert`، النوع **HTTP Request**، الطريقة `POST`، الرابط `https://<project-ref>.supabase.co/functions/v1/contact-email`، وأضف Header باسم `x-webhook-secret` وقيمته نفس `WEBHOOK_SECRET`.

قبل توثيق دومين في Resend، المرسل `onboarding@resend.dev` والإيميل يصل لبريد صاحب حساب Resend فقط، وهذا يكفي لإشعارات الأدمن.

## التصنيفات والرد على الرسائل

1. شغّل `supabase/migrations/002_categories_replies.sql` مرة واحدة في **SQL Editor** (ينشئ جدول التصنيفات وجدول الردود).
2. انشر الدالة `supabase/functions/send-reply` بنفس طريقة `contact-email`، واترك **Verify JWT** مفعّلًا. تستخدم نفس الأسرار (`RESEND_API_KEY`).
3. الرد بالبريد يُرسل من Gmail عبر SMTP: أضف في **Edge Functions > Secrets** القيمتين `GMAIL_USER` (بريد Gmail) و`GMAIL_APP_PASSWORD` (كلمة مرور تطبيق من حساب Google، وليست كلمة مرور Gmail العادية). بعد شراء دومين يمكن التحويل لـ Resend.

## بيانات الخريطة (تحديث تلقائي من USDA)

أرقام إنتاج القهوة في الخريطة تُقرأ من جدول `countries`، وتتحدث تلقائيًا من وزارة الزراعة الأمريكية (USDA FAS · PSD Online، رمز السلعة 0711100). أي رقم تعدّله يدويًا من «بيانات الخريطة» يُثبَّت ولا يغيّره التحديث التلقائي.

1. شغّل `supabase/migrations/003_countries.sql` في **SQL Editor**.
2. خذ مفتاح API مجاني من بوابة USDA FAS Open Data (apps.fas.usda.gov/opendatawebV2).
3. انشر الدالة `supabase/functions/sync-coffee` وأوقف **Verify JWT** فيها.
4. **Edge Functions > Secrets**: أضف `USDA_API_KEY` و`SYNC_SECRET` (نص عشوائي طويل).
5. **Integrations > Cron > Create job**: أسبوعيًا (مثلًا `0 6 * * 1`)، نوع **HTTP Request**، `POST` إلى `https://<project-ref>.supabase.co/functions/v1/sync-coffee` مع Header `x-sync-secret` بنفس القيمة.
6. من لوحة التحكم > بيانات الخريطة اضغط «تحديث الآن من USDA» للتجربة.

الدالة لا تكتب أي شيء إذا كانت البيانات ناقصة أو غير منطقية، وتسجّل سبب الفشل في لوحة التحكم.

## بنك الأفكار وتقويم المحتوى

داخل لوحة التحكم (قسم «المحتوى»):
- **بنك الأفكار:** لوحة بمراحل (فكرة، بحث، سكربت، إنتاج، جاهز، منشور). كل فكرة تمشي بخمس خطوات: الفكرة، البحث والتفاصيل، السكربت (افتتاحية ومشاهد وقوالب جاهزة)، النشر (كابشن وعدّاد أحرف لكل منصة)، والموعد.
- **تقويم المحتوى:** شهري، تسحب فيه الأفكار للأيام، مع خطة أسبوعية لكل منصة (إنستغرام، تيك توك، لينكدإن، إكس، تواصل مباشر).
- **الجهات:** المقاهي والشركات والمحامص، مع حالة التواصل والأفكار المرتبطة بكل جهة.

شغّل `supabase/migrations/004_content.sql` مرة واحدة في **SQL Editor**.

### روابط الجهات واللوقو
شغّل `supabase/migrations/005_target_links.sql` مرة واحدة في **SQL Editor** (يضيف الإيميل والواتساب واللوقو وحسابات السوشال للجهات).
