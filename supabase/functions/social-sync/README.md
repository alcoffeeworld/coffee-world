# الربط المباشر مع إنستغرام وتيك توك · خطوات التفعيل

كل قسم يربط حساباته من تبويب **الإعلام ← حساباتنا** بزر **«ربط»**. صاحب الحساب يسجّل الدخول مرة واحدة من صفحة المنصة الرسمية، وبعدها تصل الأرقام تلقائيًا كل يوم إلى قسمه فقط.

لا تُرسل أي مفتاح أو كلمة سر في المحادثة. كل المفاتيح تُكتب في Supabase فقط.

عنوان الرجوع (Redirect URI) لكل المنصات:

```
https://tlionruzugimyzevfuyu.supabase.co/functions/v1/social-sync
```

---

## 1. إنستغرام (Meta)

1. حوّل كل حساب إنستغرام للقسم إلى **حساب احترافي** (Business أو Creator) من: الإعدادات ← نوع الحساب.
2. افتح **developers.facebook.com** ← My Apps ← **Create App**.
   - نوع الاستخدام: Instagram (Instagram API with Instagram Login).
   - نوع التطبيق: Business.
3. من قسم **Instagram ← API setup with Instagram login**:
   - انسخ **Instagram App ID** و **Instagram App Secret**.
   - في **Business login settings ← OAuth redirect URIs** أضف عنوان الرجوع أعلاه.
4. من **App roles ← Roles ← Instagram Testers** أضف حساب إنستغرام لكل قسم.
   - ثم من تطبيق إنستغرام لكل حساب: الإعدادات ← Website permissions ← Apps and websites ← Tester invites ← قبول.
   - في وضع التطوير يكفي هذا لحساباتنا. لا نحتاج مراجعة من ميتا لأن الحسابات حساباتنا.
5. الصلاحيات المستخدمة: `instagram_business_basic` و `instagram_business_manage_insights`.

**ما يصل:**
- المتابعون.
- الوصول اليومي.
- زيارات البروفايل والحسابات المتفاعلة.
- كل منشور وريل: المشاهدات والوصول والتفاعل والحفظ والمشاركة ومتوسط وقت المشاهدة.
- الجمهور: الدول والمدن والأعمار والجنس (يحتاج 100 متابع أو أكثر).
- ساعات النشاط.

## 2. تيك توك

1. افتح **developers.tiktok.com** ← Manage apps ← **Connect an app**.
2. أضف منتج **Login Kit** مع الصلاحيات: `user.info.basic`، `user.info.profile`، `user.info.stats`، `video.list`.
3. أضف عنوان الرجوع أعلاه في Redirect URI.
4. انسخ **Client key** و **Client secret**.
5. للتجربة: من **Sandbox** أضف حسابات تيك توك الخاصة بالأقسام كـ Target users.
   - للتشغيل الدائم: قدّم التطبيق للمراجعة (Submit for review).

**ما يصل:**
- المتابعون.
- عدد الفيديوهات.
- كل فيديو: المشاهدات واللايكات والتعليقات والمشاركات والمدة.
- المشاهدات اليومية تُحسب من الفرق بين يوم ويوم، بدءًا من اليوم الثاني بعد الربط.
- بيانات الجمهور غير متاحة في هذا النوع من الربط من تيك توك.

## 3. Supabase (مرة واحدة)

1. **قاعدة البيانات:** شغّل الملف `supabase/migrations/025_social_sync.sql` في SQL Editor.
2. **الدالة:** Edge Functions ← Deploy new function باسم **`social-sync`** بالملفين `index.ts` و `sync.ts`.
   - ثم **أطفئ «Verify JWT»** لهذه الدالة فقط، لأن المنصات ترجع للدالة بدون جلسة. الدالة تتحقق من المستخدم بنفسها.
   - أو من سطر الأوامر: `supabase functions deploy social-sync --no-verify-jwt`
3. **المفاتيح:** Edge Functions ← **Secrets**، وأضف:

   | الاسم | القيمة |
   |---|---|
   | `IG_APP_ID` | Instagram App ID |
   | `IG_APP_SECRET` | Instagram App Secret |
   | `TT_CLIENT_KEY` | TikTok Client key |
   | `TT_CLIENT_SECRET` | TikTok Client secret |
   | `CRON_SECRET` | نص عشوائي طويل تختاره أنت |

   يمكن تفعيل منصة واحدة أولًا. زر «ربط» للمنصة الأخرى يعرض «لم يُفعَّل على الخادم بعد».
4. **التحديث اليومي:** Integrations ← **Cron** ← Create job:
   - النوع: Supabase Edge Function ← `social-sync` ← POST.
   - الجسم: `{"action":"sync_all"}`
   - الترويسة: `x-cron-secret` = نفس قيمة `CRON_SECRET`.
   - الموعد: `0 4 * * *` (السابعة صباحًا بتوقيت الرياض).

## الأمان

- رموز الاتصال محفوظة في جدول لا يقرؤه إلا الخادم. لا تصل للمتصفح أبدًا، ولا نحفظ كلمات المرور.
- لا يستطيع أحد من المتصفح أن يجعل حسابًا يبدو «مربوطًا»، فهذه الحالة تكتبها قاعدة البيانات من الخادم فقط.
- الربط وفصله وتحديثه متاح لمدير القسم ومن لديه صلاحية الإعدادات فقط.
- فصل الربط يحذف الرمز من الخادم ويُبقي الأرقام السابقة.
