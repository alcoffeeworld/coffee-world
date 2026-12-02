/* All page content, Arabic and English. Each text is [ar, en].
   Keep claims factual: no prices, numbers, clients or certificates that are not real. */
window.SD = (function () {

  /* static texts in index.html (Arabic is written in the HTML; English replaces it) */
  const EN = {
    'skip': 'Skip to content',
    'nav.home': 'Home', 'nav.pack': 'Packaging', 'nav.mat': 'Materials', 'nav.cus': 'Customisation', 'nav.sectors': 'Sectors', 'nav.how': 'How we work',
    'cta.quote': 'Request a quote', 'cta.explore': 'Explore our solutions', 'menu': 'Menu',
    'hero.eyebrow': 'Packaging solutions for brands, businesses and factories',
    'hero.t': 'From the factory to your brand.',
    'hero.lead': 'End-to-end packaging solutions, developed around your product and identity — from choosing the pack to its arrival at your door.',
    'roles.t': 'Good packaging does three jobs at once.',
    'pack.eyebrow': 'Packaging categories', 'pack.t': 'More than a container.',
    'pack.lead': 'Packaging is the first thing your customer sees and the last thing protecting your product. We bring function, quality, design and customisation together.',
    'make.eyebrow': 'The manufacturing journey', 'make.t': 'From raw material to finished product.',
    'make.lead': 'Pick a production line and scroll: the machine opens, the material moves through each stage, and leaves as a pack carrying your brand.',
    'nav.make': 'Manufacturing',
    'mat.eyebrow': 'Materials', 'mat.t': 'Every pack starts with the right material.',
    'mat.note': 'Properties listed are general and vary with material grade, thickness and manufacturer. Exact specifications are set with the factory for each order before approval.',
    'cus.eyebrow': 'Manufacturing & customisation', 'cus.t': 'Packaging that carries your identity, not ours.',
    'cus.lead': 'From material and size to printing and finishing, we help you develop packaging that expresses your brand.',
    'cus.more': 'The same idea, on every pack.',
    'fin.eyebrow': 'Printing & finishing', 'fin.t': 'The details that make the impression.',
    'fin.lead': 'Pick a finish to see how it changes the same box. Finishes can be combined, and what is possible depends on the material and the factory.',
    'sec.eyebrow': 'Sectors we serve', 'sec.t': 'Every product needs its own pack.',
    'sec.lead': 'Pick your sector to see the packaging closest to what you make and sell.',
    'svc.eyebrow': 'Our services', 'svc.t': 'Beyond supplying packaging.',
    'route.eyebrow': 'From China to the Gulf', 'route.t': 'Bringing manufacturing closer to your brand.',
    'route.note': 'An illustrative map of the markets we target. It does not indicate branches, warehouses or operations in these countries. Routes are approximate.',
    'how.eyebrow': 'How do we work?', 'how.t': 'From your first idea to your next order.',
    'cyc.eyebrow': 'Reorders', 'cyc.t': 'Your products keep selling, and your packaging keeps coming.',
    'cyc.lead': 'Whether you run a café, a roastery, a factory or a brand, we help you plan packaging reorders around your sales so you never run out mid-season.',
    'why.eyebrow': 'Why choose us?', 'why.t': 'Clearer packaging, better decisions.',
    'faq.eyebrow': 'Frequently asked questions', 'faq.t': 'Before you start.',
    'faq.lead': 'Prices, quantities and lead times always depend on the pack, the factory, the destination and the specifications, so we set them out for each request in the quotation.',
    'q.eyebrow': 'Request a quote', 'q.t': 'Tell us about your product, and we will find the right pack.',
    'q.lead': 'Whether you need one specific pack or a full packaging range for a brand, share the details and we will start working on them.',
    'f.about': 'A packaging partner connecting brands and businesses in the Gulf with packaging factories and suppliers.',
    'f.links': 'Sections', 'f.markets': 'Target markets', 'f.contact': 'Contact', 'f.rights': 'All rights reserved.', 'f.privacy': 'Privacy policy',
    'p.t': 'Privacy policy'
  };

  const UI = {
    inquire: ['استفسر عن هذه المنتجات', 'Ask about these products'],
    madeFrom: ['يُصنع منها', 'Made from it'],
    askSector: ['اطلب عرضًا لهذا القطاع', 'Request a quote for this sector'],
    goCats: ['استكشف الفئات', 'Explore the categories'],
    logo: ['شعارك', 'YOUR LOGO'],
    sample: ['عينة', 'SAMPLE'],
    before: ['قبل', 'Before'], after: ['بعد', 'After'],
    cycSell: ['بيع', 'Sell'], cycRe: ['إعادة طلب', 'Reorder'],
    sea: ['شحن بحري', 'Sea freight'], air: ['شحن جوي', 'Air freight'],
    china: ['الصين', 'China'], gcc: ['دول الخليج', 'Gulf states'],
    whyNote: ['لا نعرض أرقامًا أو شعارات عملاء أو شهادات قبل أن تكون موثّقة ومتاحة للنشر.', 'We publish no figures, client logos or testimonials until they are documented and cleared for publication.'],
    whatsapp: ['تواصل عبر واتساب', 'Chat on WhatsApp'],
    email: ['راسلنا بالبريد', 'Email us'],
    quoteForm: ['نموذج طلب عرض السعر', 'Quote request form'],
    finUse: ['يناسب', 'Suits']
  };

  /* three jobs of packaging */
  const ROLES = [
    { t: ['يحمي', 'Protects'], d: ['يصل المنتج سليمًا من خط الإنتاج إلى يد العميل، مهما طال الطريق.', 'The product arrives intact from the production line to the customer, however long the journey.'],
      bg: 'var(--sky3)', vis: [['mailer', 'kraft', 10, 26, 32, -3, '-12px,-10px,-4deg'], ['tape', 'kraft', 50, 50, 15, 0, '10px,-8px,8deg'], ['roll', 'film', 58, 8, 20, 0, '8px,-14px,3deg']] },
    { t: ['يعرّف', 'Presents'], d: ['أول ما يراه عميلك، يحمل اسمك ولونك ويصنع الانطباع قبل فتح العبوة.', 'The first thing your customer sees: your name and colour, making the impression before it is opened.'],
      bg: 'var(--sky3)', vis: [['box', 'greenG', 8, 30, 34, -2, '-12px,-12px,-3deg'], ['bag', 'kraftG', 52, 4, 24, 3, '6px,-14px,4deg'], ['perfume', 'amber', 72, 40, 15, 5, '12px,-6px,8deg']] },
    { t: ['يخدم الاستخدام', 'Serves the use'], d: ['يحفظ القهوة طازجة، ويضبط كمية الكريم، ويسهّل حمل الطلب. الشكل يتبع الاستخدام.', 'Keeps coffee fresh, doses the cream, makes the order easy to carry. Form follows use.'],
      bg: 'var(--sky3)', vis: [['pouch', 'greenG', 8, 14, 24, -3, '-10px,-12px,-5deg'], ['pump', 'stoneG', 40, 8, 17, 2, '0,-16px,3deg'], ['cup', 'paperG', 64, 34, 17, 3, '10px,-8px,6deg']] }
  ];

  const PACK = [
    { id: 'food', bg: 'var(--sky3)', t: ['تغليف الأغذية والمشروبات', 'Food & beverage packaging'],
      d: ['عبوات تحافظ على الطعام وتقدّم علامتك في كل طلب، من المطبخ إلى يد العميل.', 'Packaging that keeps food right and presents your brand in every order, from kitchen to customer.'],
      items: [['الأكواب الورقية', 'Paper cups'], ['علب الطعام', 'Food boxes'], ['أكياس المطاعم', 'Restaurant bags'], ['عبوات الوجبات', 'Meal containers'], ['علب الحلويات والمخبوزات', 'Pastry & bakery boxes'], ['حاويات الصلصات', 'Sauce containers'], ['الأغطية وورق التغليف', 'Lids & wrapping paper']],
      vis: [['bag', 'kraftG', 6, 20, 30, -3], ['foodbox', 'kraft', 30, 48, 36, 0], ['cup', 'paper', 58, 22, 20, 4], ['jar', 'whiteS', 64, 66, 14, 0], ['cup', 'paperK', 12, 58, 16, -4]] },
    { id: 'coffee', bg: 'var(--sky3)', t: ['تغليف القهوة والمحامص', 'Coffee & roastery packaging'],
      d: ['أكياس تحفظ البن وتحمل هوية المحمصة، وأكواب وحوامل تكمل تجربة المشروب.', 'Bags that keep beans and carry the roastery identity, with cups and carriers that complete the drink.'],
      items: [['أكياس البن', 'Coffee bags'], ['العبوات المحكمة', 'Sealed containers'], ['أكياس الصمامات', 'Valve bags'], ['أكواب القهوة', 'Coffee cups'], ['حوامل الأكواب', 'Cup carriers'], ['عبوات المشروبات', 'Beverage packaging']],
      vis: [['pouch', 'greenG', 10, 16, 26, -2], ['pouch', 'kraftG', 34, 26, 24, 3], ['pouch', 'charG', 56, 12, 22, -2], ['cup', 'char', 22, 60, 15, 0], ['cup', 'paper', 62, 58, 15, 3]] },
    { id: 'perfume', bg: 'var(--sky3)', t: ['تغليف العطور', 'Perfume packaging'],
      d: ['زجاجات وصناديق تمنح العطر حضوره على الرف وفي لحظة الإهداء.', 'Bottles and boxes that give a fragrance its presence on the shelf and in the moment of gifting.'],
      items: [['زجاجات العطور', 'Perfume bottles'], ['البخاخات', 'Sprayers'], ['الأغطية', 'Caps'], ['الصناديق الفاخرة', 'Luxury boxes'], ['عبوات البخور والمعطرات', 'Incense & fragrance containers']],
      vis: [['box', 'greenG', 4, 40, 40, -2], ['perfume', 'amber', 44, 14, 20, 0], ['perfume', 'clearG', 64, 32, 17, 4], ['jar', 'charG', 30, 66, 15, 0]] },
    { id: 'cosmetic', bg: 'var(--sky3)', t: ['تغليف التجميل والعناية الشخصية', 'Cosmetics & personal care'],
      d: ['عبوات تناسب قوام كل منتج وطريقة استخدامه، بتشطيب يليق بعلامتك.', 'Containers matched to each formula and how it is used, finished to suit your brand.'],
      items: [['عبوات الكريمات', 'Cream jars'], ['زجاجات السيروم', 'Serum bottles'], ['عبوات الزيوت', 'Oil bottles'], ['المضخات', 'Pumps'], ['الأنابيب', 'Tubes'], ['عبوات مستحضرات التجميل', 'Cosmetic containers']],
      vis: [['pump', 'stone', 8, 22, 18, -2], ['dropper', 'amber', 28, 34, 15, 0], ['tube', 'sageL', 46, 16, 14, 5], ['jar', 'whiteG', 60, 52, 22, 0], ['tube', 'stone', 16, 62, 12, -8]] },
    { id: 'gift', bg: 'var(--sky3)', t: ['التغليف الفاخر والهدايا', 'Luxury & gift packaging'],
      d: ['صناديق وأكياس تحوّل المنتج إلى هدية، وتجعل فتحه جزءًا من التجربة.', 'Boxes and bags that turn a product into a gift, and make opening it part of the experience.'],
      items: [['الصناديق المغناطيسية', 'Magnetic boxes'], ['علب المجوهرات', 'Jewellery boxes'], ['علب التمور والشوكولاتة', 'Date & chocolate boxes'], ['أكياس التسوق', 'Shopping bags'], ['تغليف الهدايا المؤسسية', 'Corporate gift packaging']],
      vis: [['bag', 'charG', 4, 14, 28, -2], ['box', 'greenG', 28, 44, 38, 0], ['box', 'beigeG', 62, 26, 24, 4], ['box', 'whiteG', 66, 64, 16, -3]] },
    { id: 'ecom', bg: 'var(--sky3)', t: ['التغليف التجاري والإلكتروني', 'Retail & e-commerce packaging'],
      d: ['تغليف يحمي الشحنة في الطريق، ويصل إلى العميل بصورة مرتبة تحمل اسمك.', 'Packaging that protects the parcel in transit and arrives neat, carrying your name.'],
      items: [['صناديق الشحن', 'Shipping boxes'], ['الأكياس البريدية', 'Mailer bags'], ['ملصقات الباركود', 'Barcode labels'], ['الأشرطة اللاصقة', 'Adhesive tapes'], ['مواد الحماية', 'Protective materials']],
      vis: [['mailer', 'kraft', 6, 38, 38, -2], ['mailer', 'kraft', 40, 20, 28, 3], ['pouch', 'charG', 64, 40, 20, 6], ['tape', 'kraft', 36, 70, 16, 0]] },
    { id: 'industrial', bg: 'var(--sky3)', t: ['التغليف الصناعي', 'Industrial packaging'],
      d: ['مواد تعبئة وربط تخدم خطوط الإنتاج والمستودعات وحركة البضائع.', 'Packing and strapping materials for production lines, warehouses and goods handling.'],
      items: [['لفائف التغليف', 'Stretch & wrap rolls'], ['الأكياس الصناعية', 'Industrial sacks'], ['أحزمة الربط', 'Strapping'], ['مواد التعبئة للمصانع والمستودعات', 'Factory & warehouse packing materials']],
      vis: [['roll', 'film', 6, 26, 26, 0], ['roll', 'film', 26, 40, 22, 0], ['mailer', 'kraft', 48, 22, 34, 0], ['tape', 'char', 66, 66, 14, 0]] }
  ];

  /* material: texture, products made from it, general properties (no environmental claims) */
  const MAT = [
    { id: 'paper', t: ['الورق', 'Paper'],
      d: ['سطح مناسب للطباعة بأوزان وتشطيبات متعددة، يُستخدم في العبوات الخفيفة التي تُرى وتُلمس.', 'A print-friendly surface in many weights and finishes, used for light packs that are seen and handled.'],
      p: [['يُحدَّد بالوزن (غرام لكل متر مربع) حسب الاستخدام', 'Specified by weight (GSM) to suit the use'], ['يقبل الطباعة والتشطيبات المختلفة', 'Takes print and a range of finishes'], ['قد يحتاج طبقة إضافية عند ملامسة السوائل', 'May need an added layer when in contact with liquids']],
      u: [['cup', 'paper', ['أكواب', 'Cups']], ['bag', 'whiteG', ['أكياس', 'Bags']], ['foodbox', 'whiteS', ['علب حلويات', 'Pastry boxes']]] },
    { id: 'board', t: ['الكرتون', 'Cardboard'],
      d: ['يحفظ الشكل ويتحمل الرص والنقل، ويصلح للصناديق اليومية والفاخرة.', 'Holds its shape and stands up to stacking and transit, for everyday and premium boxes alike.'],
      p: [['أنواع مفردة ومموجة بطبقات مختلفة', 'Single and corrugated grades with different flute layers'], ['قابل للقص والتشكيل حسب المقاس', 'Die-cut and formed to size'], ['يُغلّف بورق مطبوع أو يُطبع مباشرة', 'Wrapped in printed paper or printed directly']],
      u: [['mailer', 'kraft', ['صناديق شحن', 'Shipping boxes']], ['box', 'greenG', ['صناديق فاخرة', 'Rigid boxes']], ['foodbox', 'kraft', ['علب طعام', 'Food boxes']]] },
    { id: 'kraft', t: ['ورق الكرافت', 'Kraft paper'],
      d: ['مظهر بني طبيعي ومتانة جيدة، يمنح العبوة طابعًا بسيطًا وواضحًا.', 'A natural brown look and good strength, giving packs a simple, honest character.'],
      p: [['لون طبيعي أو مبيّض حسب الطلب', 'Natural or bleached, as required'], ['متانة مناسبة للأكياس والتغليف الخارجي', 'Strong enough for bags and outer wraps'], ['يمكن دمجه مع طبقات أخرى للحماية', 'Can be combined with other layers for protection']],
      u: [['bag', 'kraftG', ['أكياس تسوق', 'Shopping bags']], ['pouch', 'kraftG', ['أكياس بن', 'Coffee bags']], ['tape', 'kraft', ['أشرطة', 'Tapes']]] },
    { id: 'glass', t: ['الزجاج', 'Glass'],
      d: ['شفافية ووزن يمنحان المنتج إحساسًا بالقيمة، ويُظهران لونه ومحتواه.', 'Clarity and weight that give a product a sense of value and show off its colour and contents.'],
      p: [['شفاف أو ملوّن أو مصنفر', 'Clear, tinted or frosted'], ['يقبل الطباعة والرش والتشطيبات المعدنية', 'Takes printing, spray coating and metallic finishes'], ['يحتاج تغليفًا واقيًا أثناء الشحن', 'Needs protective packing in transit']],
      u: [['perfume', 'clearG', ['زجاجات عطر', 'Perfume bottles']], ['dropper', 'amber', ['سيروم', 'Serum']], ['jar', 'clearG', ['برطمانات', 'Jars']]] },
    { id: 'plastic', t: ['البلاستيك', 'Plastic'],
      d: ['أنواع متعددة تختلف في الصلابة والشفافية، ويُختار النوع المناسب حسب المنتج.', 'Many types that differ in rigidity and clarity; the right one is chosen for each product.'],
      p: [['أنواع مختلفة تُحدَّد حسب المحتوى والاستخدام', 'Different resins chosen for the contents and use'], ['خفيف الوزن ومتعدد الأشكال', 'Light and highly formable'], ['يقبل الألوان والطباعة والملصقات', 'Takes colour, printing and labels']],
      u: [['pump', 'stone', ['عبوات بمضخة', 'Pump bottles']], ['tube', 'sageL', ['أنابيب', 'Tubes']], ['jar', 'whiteS', ['حاويات صلصات', 'Sauce pots']]] },
    { id: 'alu', t: ['الألمنيوم', 'Aluminium'],
      d: ['لمسة معدنية للأغطية والعبوات، ورقائق تحجب الضوء والهواء في التغليف المرن.', 'A metallic touch for caps and containers, and foil that blocks light and air in flexible packs.'],
      p: [['يُستخدم في الأغطية والأنابيب والحاويات', 'Used for caps, tubes and containers'], ['يقبل الأنودة والتلوين والطباعة', 'Can be anodised, coloured and printed'], ['يدخل كطبقة في الأكياس متعددة الطبقات', 'Used as a layer in multi-layer pouches']],
      u: [['perfume', 'steelCap', ['أغطية', 'Caps']], ['tube', 'steel', ['أنابيب', 'Tubes']], ['jar', 'steel', ['حاويات', 'Containers']]] },
    { id: 'fibre', t: ['الألياف النباتية', 'Plant fibres'],
      d: ['ألياف تُشكَّل بالقوالب لعبوات مثل الحوامل والصواني وعلب الطعام.', 'Fibres moulded into packs such as carriers, trays and food boxes.'],
      p: [['ملمس طبيعي غير لامع', 'A natural, matte texture'], ['تُشكَّل بالقوالب حسب التصميم', 'Moulded to the design'], ['تُراجع ملاءمتها للطعام والسوائل حسب المنتج', 'Suitability for food and liquids is checked per product']],
      u: [['foodbox', 'pulp', ['علب طعام', 'Food boxes']], ['tray', 'pulp', ['حوامل أكواب', 'Cup carriers']], ['box', 'pulp', ['حشوات داخلية', 'Inserts']]] },
    { id: 'composite', t: ['المواد المركبة', 'Composites'],
      d: ['طبقات من مواد مختلفة تجتمع في عبوة واحدة لتجمع خصائصها معًا.', 'Layers of different materials combined in one pack to bring their properties together.'],
      p: [['تجمع الطباعة والحماية والإغلاق في عبوة واحدة', 'Combine print, protection and sealing in one pack'], ['تُصمَّم الطبقات حسب المنتج المحفوظ', 'Layers are designed around the product inside'], ['تناسب الأكياس الواقفة والأنابيب', 'Suit stand-up pouches and tubes']],
      u: [['pouch', 'greenG', ['أكياس بصمام', 'Valve pouches']], ['tube', 'stone', ['أنابيب', 'Tubes']], ['pouch', 'charG', ['أكياس واقفة', 'Stand-up pouches']]] },
    { id: 'fabric', t: ['الأقمشة', 'Textiles'],
      d: ['أكياس وأغلفة قماشية تمنح الهدية والمنتج الفاخر لمسة يحتفظ بها العميل.', 'Cloth bags and wraps that give gifts and premium products something the customer keeps.'],
      p: [['تُحدَّد بنوع النسج والوزن واللون', 'Specified by weave, weight and colour'], ['تقبل الطباعة والتطريز بالشعار', 'Can be printed or embroidered with a logo'], ['تناسب الأكياس ذات الرباط وأغلفة الهدايا', 'Suit drawstring bags and gift wraps']],
      u: [['bag', 'stone', ['أكياس قماشية', 'Cloth bags']], ['pouch', 'stone', ['أكياس هدايا', 'Gift pouches']], ['box', 'beigeG', ['صناديق مكسوّة', 'Covered boxes']]] }
  ];

  const CUS = [
    [['اختيار المنتج', 'Choose the pack'], ['صندوق أبيض، دون أي هوية.', 'A plain white box, no identity yet.']],
    [['تحديد المقاسات والخامات', 'Set sizes & materials'], ['خامة جديدة، وأبعاد على مقاس منتجك.', 'A new material, and dimensions sized to your product.']],
    [['إضافة الهوية والألوان', 'Add identity & colour'], ['لون علامتك وشعارها.', 'Your brand colour and logo.']],
    [['اختيار الطباعة والتشطيبات', 'Choose print & finishes'], ['طباعة بارزة ولمسة رقائق ذهبية.', 'Embossing and a touch of gold foil.']],
    [['تطوير العينة', 'Develop the sample'], ['عينة تُراجع وتُعتمد قبل الإنتاج.', 'A sample reviewed and approved before production.']],
    [['اعتماد المنتج والتصنيع', 'Approve & manufacture'], ['ينفتح الصندوق، ويبدأ الإنتاج.', 'The box opens, and production begins.']]
  ];
  const TRIO = [
    { s: 'perfume', a: 'clearPlain', b: 'clearG', t: ['زجاجة عطر', 'Perfume bottle'], d: ['لون الزجاج، الغطاء، والطباعة على السطح.', 'Glass tint, cap and printing on the surface.'] },
    { s: 'cup', a: 'whitePlain', b: 'paperG', t: ['كوب ورقي', 'Paper cup'], d: ['ألوانك وشعارك على الكوب والحامل.', 'Your colours and logo on cup and sleeve.'] },
    { s: 'pouch', a: 'pouchPlain', b: 'greenG', t: ['كيس قهوة', 'Coffee bag'], d: ['اللون والملصق والصمام ونوع الإغلاق.', 'Colour, label, valve and closure type.'] }
  ];

  /* printing & finishing: each one restyles the same box lid */
  const FIN = [
    { id: 'emboss', t: ['الطباعة البارزة', 'Embossing'], d: ['يرتفع الشعار عن السطح فيُرى ويُلمس.', 'The logo rises from the surface, to be seen and felt.'], u: [['الصناديق الفاخرة', 'Luxury boxes'], ['علب الهدايا', 'Gift boxes']] },
    { id: 'deboss', t: ['الطباعة الغائرة', 'Debossing'], d: ['ينخفض الشعار داخل الخامة بأثر هادئ.', 'The logo is pressed into the material for a quiet effect.'], u: [['الكرتون السميك', 'Thick board'], ['الأغلفة الجلدية', 'Leather-look wraps']] },
    { id: 'foil', t: ['الرقائق المعدنية', 'Foil stamping'], d: ['ذهبي أو فضي أو ملوّن، يلمع مع الضوء.', 'Gold, silver or coloured, catching the light.'], u: [['العطور', 'Perfume'], ['التمور والشوكولاتة', 'Dates & chocolate']] },
    { id: 'spot', t: ['اللمعة الموضعية', 'Spot UV'], d: ['لمعة على أجزاء محددة فوق سطح مطفأ.', 'Gloss on chosen areas over a matte surface.'], u: [['علب التجميل', 'Cosmetic boxes'], ['الكتيبات والبطاقات', 'Inserts & cards']] },
    { id: 'matte', t: ['السلوفان المطفأ', 'Matte lamination'], d: ['سطح ناعم هادئ يقلل الانعكاس.', 'A soft, calm surface with little glare.'], u: [['الصناديق الفاخرة', 'Luxury boxes'], ['أكياس التسوق', 'Shopping bags']] },
    { id: 'gloss', t: ['السلوفان اللامع', 'Gloss lamination'], d: ['ألوان أعمق وسطح عاكس.', 'Deeper colours and a reflective surface.'], u: [['علب المنتجات', 'Product boxes'], ['الملصقات', 'Labels']] },
    { id: 'window', t: ['النافذة الشفافة', 'Window cut-out'], d: ['فتحة تُظهر المنتج دون فتح العبوة.', 'An opening that shows the product without opening the pack.'], u: [['علب الحلويات', 'Pastry boxes'], ['أكياس البن', 'Coffee bags']] },
    { id: 'magnet', t: ['الإغلاق المغناطيسي', 'Magnetic closure'], d: ['غطاء يُغلق بهدوء ويُعاد استخدامه.', 'A lid that closes softly and gets reused.'], u: [['صناديق الهدايا', 'Gift boxes'], ['علب المجوهرات', 'Jewellery boxes']] }
  ];

  const P_ = (ar, en) => [ar, en];
  const SECT = [
    { t: ['المطاعم والمقاهي', 'Restaurants & cafés'], d: ['تغليف الطلبات بهويتك، من الكوب إلى الكيس.', 'Branded takeaway packaging, from the cup to the bag.'], pk: [P_('الأكواب الورقية', 'Paper cups'), P_('علب الطعام', 'Food boxes'), P_('أكياس المطاعم', 'Restaurant bags'), P_('حاويات الصلصات', 'Sauce containers'), P_('حوامل الأكواب', 'Cup carriers')], cat: 'food', v: [['cup', 'paperG'], ['foodbox', 'kraft'], ['bag', 'kraftG']] },
    { t: ['المحامص', 'Roasteries'], d: ['أكياس البن بالصمامات والطباعة، وأكواب تحمل اسم المحمصة.', 'Printed valve bags for beans, and cups that carry the roastery name.'], pk: [P_('أكياس البن', 'Coffee bags'), P_('أكياس الصمامات', 'Valve bags'), P_('أكواب القهوة', 'Coffee cups'), P_('صناديق الشحن', 'Shipping boxes')], cat: 'coffee', v: [['pouch', 'greenG'], ['pouch', 'kraftG'], ['cup', 'char']] },
    { t: ['المخابز والحلويات', 'Bakeries & sweets'], d: ['علب تحافظ على شكل المنتج وتعرضه بأفضل صورة.', 'Boxes that keep the product in shape and show it at its best.'], pk: [P_('علب الحلويات والمخبوزات', 'Pastry & bakery boxes'), P_('علب بنافذة', 'Window boxes'), P_('ورق التغليف', 'Wrapping paper'), P_('أكياس ورقية', 'Paper bags')], cat: 'food', v: [['foodbox', 'whiteS'], ['box', 'beigeG'], ['bag', 'whiteG']] },
    { t: ['التمور والشوكولاتة', 'Dates & chocolate'], d: ['علب فاخرة بحشوات داخلية تناسب الإهداء والمواسم.', 'Premium boxes with inserts for gifting and seasons.'], pk: [P_('علب التمور', 'Date boxes'), P_('علب الشوكولاتة', 'Chocolate boxes'), P_('الحشوات الداخلية', 'Inserts'), P_('أكياس الهدايا', 'Gift bags')], cat: 'gift', v: [['box', 'greenG'], ['box', 'beigeG'], ['bag', 'charG']] },
    { t: ['مصانع الأغذية', 'Food factories'], d: ['عبوات المنتج ومواد التعبئة لخطوط الإنتاج والمستودعات.', 'Product packaging and packing materials for production lines and warehouses.'], pk: [P_('عبوات الأغذية', 'Food packaging'), P_('صناديق الشحن', 'Shipping boxes'), P_('لفائف التغليف', 'Wrap rolls'), P_('الملصقات', 'Labels')], cat: 'industrial', v: [['foodbox', 'kraft'], ['mailer', 'kraft'], ['roll', 'film']] },
    { t: ['شركات العطور والبخور', 'Perfume & incense companies'], d: ['زجاجات وعبوات وصناديق تُطوَّر حول هوية العطر.', 'Bottles, containers and boxes developed around the fragrance identity.'], pk: [P_('زجاجات العطور', 'Perfume bottles'), P_('البخاخات والأغطية', 'Sprayers & caps'), P_('الصناديق الفاخرة', 'Luxury boxes'), P_('عبوات البخور', 'Incense containers')], cat: 'perfume', v: [['perfume', 'amber'], ['perfume', 'clearG'], ['box', 'greenG']] },
    { t: ['شركات التجميل والعناية', 'Cosmetics & care brands'], d: ['عبوات تناسب قوام كل منتج، وعلب خارجية تكمل الهوية.', 'Containers matched to each formula, with outer boxes that complete the identity.'], pk: [P_('عبوات الكريمات', 'Cream jars'), P_('زجاجات السيروم', 'Serum bottles'), P_('المضخات والأنابيب', 'Pumps & tubes'), P_('العلب الخارجية', 'Outer boxes')], cat: 'cosmetic', v: [['jar', 'whiteG'], ['dropper', 'amber'], ['tube', 'sageL']] },
    { t: ['المتاجر والعلامات التجارية', 'Retailers & brands'], d: ['أكياس وصناديق وتغليف يعكس العلامة في المتجر وخارجه.', 'Bags, boxes and packaging that carry the brand in store and beyond.'], pk: [P_('أكياس التسوق', 'Shopping bags'), P_('صناديق الهدايا', 'Gift boxes'), P_('الملصقات', 'Labels'), P_('ورق التغليف', 'Tissue & wrapping paper')], cat: 'gift', v: [['bag', 'charG'], ['box', 'beigeG'], ['bag', 'kraftG']] },
    { t: ['شركات التجارة الإلكترونية', 'E-commerce companies'], d: ['تغليف شحن يحمي الطلب ويصل إلى العميل بهوية واضحة.', 'Shipping packaging that protects the order and arrives with a clear identity.'], pk: [P_('صناديق الشحن', 'Shipping boxes'), P_('الأكياس البريدية', 'Mailer bags'), P_('ملصقات الباركود', 'Barcode labels'), P_('الأشرطة ومواد الحماية', 'Tapes & protection')], cat: 'ecom', v: [['mailer', 'kraft'], ['pouch', 'charG'], ['tape', 'kraft']] },
    { t: ['المصانع والمستودعات', 'Factories & warehouses'], d: ['مواد تعبئة وربط وحماية لحركة البضائع اليومية.', 'Packing, strapping and protection for daily goods handling.'], pk: [P_('لفائف التغليف', 'Stretch & wrap rolls'), P_('الأكياس الصناعية', 'Industrial sacks'), P_('أحزمة الربط', 'Strapping'), P_('صناديق الشحن', 'Shipping boxes')], cat: 'industrial', v: [['roll', 'film'], ['mailer', 'kraft'], ['tape', 'char']] },
    { t: ['المستوردون والموزعون', 'Importers & distributors'], d: ['البحث عن مصانع التغليف ومقارنة المواصفات وتنسيق الطلبات بالجملة.', 'Sourcing packaging factories, comparing specs and coordinating bulk orders.'], pk: [P_('منتجات تغليف بالجملة', 'Bulk packaging products'), P_('تغليف بعلامتك الخاصة', 'Private-label packaging')], cat: '', v: [['mailer', 'kraft'], ['roll', 'film'], ['box', 'whiteG']] },
    { t: ['الهدايا المؤسسية', 'Corporate gifting'], d: ['تغليف هدايا يحمل هوية الشركة في المناسبات والفعاليات.', 'Gift packaging that carries the company identity at events and occasions.'], pk: [P_('صناديق الهدايا', 'Gift boxes'), P_('أكياس بهوية الشركة', 'Branded bags'), P_('البطاقات والملصقات', 'Cards & stickers')], cat: 'gift', v: [['box', 'greenG'], ['bag', 'greenG'], ['box', 'whiteG']] }
  ];

  const SVC = [
    [['البحث عن مصانع التغليف والموردين', 'Finding packaging factories & suppliers'], ['نبحث عن جهات تصنيع تناسب العبوة والكمية والجودة المطلوبة.', 'We look for manufacturers that fit the pack, quantity and quality you need.'], 'factory'],
    [['تطوير العبوة والتصنيع المخصص', 'Pack development & custom manufacturing'], ['ننقل فكرتك ومواصفاتك إلى المصنع ونتابع تحويلها إلى عبوة.', 'We take your idea and specs to the factory and follow them into a finished pack.'], 'sample'],
    [['مقارنة الأسعار والمواصفات', 'Comparing prices & specifications'], ['نضع الخيارات المتاحة جنبًا إلى جنب لتتخذ قرارك بوضوح.', 'We put the available options side by side so you can decide clearly.'], 'docs'],
    [['التفاوض التجاري', 'Commercial negotiation'], ['نتفاوض على الشروط والمواصفات والكميات بالنيابة عنك.', 'We negotiate terms, specifications and quantities on your behalf.'], 'docs'],
    [['تنسيق العينات', 'Sample coordination'], ['ننسق إرسال العينات ومراجعتها وتعديلها قبل الإنتاج.', 'We coordinate sending, reviewing and revising samples before production.'], 'sample'],
    [['تنسيق فحص الجودة', 'Quality inspection coordination'], ['ننسق فحص العبوات وفق المواصفات المتفق عليها قبل الشحن.', 'We coordinate inspection against the agreed specifications before shipping.'], 'qc'],
    [['إدارة طلبات التصنيع', 'Managing production orders'], ['نتابع مراحل الطلب مع المصنع ونبقيك على اطلاع.', 'We follow each stage of the order with the factory and keep you informed.'], 'factory'],
    [['تنسيق الشحن والخدمات اللوجستية', 'Shipping & logistics coordination'], ['ننسق الشحن ووصول الطلب إلى وجهته.', 'We coordinate freight and the arrival of the order at its destination.'], 'ship'],
    [['التوريد بالجملة', 'Bulk supply'], ['كميات تجارية تناسب حجم عملك.', 'Commercial quantities that fit the size of your business.'], 'store'],
    [['إعادة الطلب الدوري', 'Scheduled reorders'], ['تخطيط طلبات العبوات المتكررة حسب مبيعاتك.', 'Planning recurring packaging orders around your sales.'], 'cycle']
  ];
  const SVC_ART = { factory: ['المصنع', 'Factory'], sample: ['العينة', 'Sample'], docs: ['المواصفات والعروض', 'Specs & offers'], qc: ['فحص الجودة', 'Quality check'], ship: ['الشحن', 'Shipping'], store: ['المستودع', 'Warehouse'], cycle: ['إعادة الطلب', 'Reorders'] };

  const GCC = [
    { id: 'sa', t: ['السعودية', 'Saudi Arabia'], x: 620, y: 219, lx: -3, ly: 6, a: 'end' },
    { id: 'kw', t: ['الكويت', 'Kuwait'], x: 634.5, y: 200.5, lx: -3, ly: -2, a: 'end' },
    { id: 'bh', t: ['البحرين', 'Bahrain'], x: 637.5, y: 210.6, lx: -3, ly: 0, a: 'end' },
    { id: 'qa', t: ['قطر', 'Qatar'], x: 639.3, y: 215.4, lx: -1, ly: 6, a: 'end' },
    { id: 'ae', t: ['الإمارات', 'UAE'], x: 651.5, y: 217.6, lx: 3, ly: -2.5, a: 'start' },
    { id: 'om', t: ['عُمان', 'Oman'], x: 659, y: 225, lx: 3, ly: 2, a: 'start' }
  ];

  const HOW = [
    [['شاركنا تفاصيل منتجك', 'Share your product details'], ['نحدد نوع العبوة والكميات والمقاسات والمواصفات المطلوبة.', 'We define the pack type, quantities, sizes and specifications.']],
    [['البحث والتقييم', 'Research & evaluation'], ['نبحث عن خيارات التصنيع المناسبة للعبوة.', 'We search for suitable manufacturing options for the pack.']],
    [['عرض السعر', 'Quotation'], ['نقدم عرضًا يوضح المواصفات والتكاليف والشروط.', 'We present an offer setting out specifications, costs and terms.']],
    [['العينة والاعتماد', 'Sample & approval'], ['ننسق تطوير العينة ومراجعتها قبل الإنتاج.', 'We coordinate developing and reviewing the sample before production.']],
    [['التصنيع والفحص', 'Production & inspection'], ['نتابع تنفيذ الطلب وفق المواصفات المتفق عليها.', 'We follow the order through production to the agreed specifications.']],
    [['الشحن والتوريد', 'Shipping & delivery'], ['ننسق وصول الطلب وإمكانية إعادة الطلب.', 'We coordinate delivery and the option to reorder.']]
  ];

  const CYC = [
    [['طلب لمرة واحدة', 'One-time order'], ['عبوة محددة بكمياتها ومواصفاتها، من البداية حتى الوصول.', 'A defined pack with its quantities and specs, from start to arrival.']],
    [['إعادة طلب دورية', 'Scheduled reorders'], ['خطة طلبات متكررة تتابع مبيعاتك ومخزونك من العبوات.', 'A recurring order plan that follows your sales and packaging stock.']],
    [['تغليف لإطلاق منتج جديد', 'Packaging for a product launch'], ['تجهيز مجموعة عبوات كاملة لمنتج أو علامة جديدة.', 'A complete packaging set for a new product or brand.']]
  ];

  const WHY = [
    [['كل فئات التغليف من جهة تواصل واحدة', 'Every packaging category, one contact'], ['الأكواب والصناديق والزجاجات وأكياس الشحن في محادثة واحدة.', 'Cups, boxes, bottles and mailers in one conversation.']],
    [['إمكانية تخصيص العبوات', 'Customisable packaging'], ['الخامة والمقاس واللون والشعار والتشطيب حسب علامتك.', 'Material, size, colour, logo and finish to suit your brand.']],
    [['البحث عن خيارات تصنيع مناسبة', 'Finding suitable manufacturing'], ['نبحث عن الجهة الأنسب لكل عبوة بدل الاكتفاء بخيار واحد.', 'We look for the best fit for each pack rather than settling for one option.']],
    [['وضوح المواصفات والتكاليف', 'Clear specifications & costs'], ['عرض السعر يوضح ما ستحصل عليه وشروطه قبل أي التزام.', 'The quotation shows what you get and on what terms before any commitment.']],
    [['تنسيق العينات قبل الإنتاج', 'Samples before production'], ['ترى العبوة وتعتمدها قبل بدء التصنيع.', 'You see and approve the pack before manufacturing begins.']],
    [['دعم إعادة الطلب', 'Support for reorders'], ['تخطيط الطلبات القادمة بدل البدء من الصفر كل مرة.', 'Planning the next orders instead of starting from scratch each time.']],
    [['حلول مخصصة لكل منتج', 'Solutions shaped to each product'], ['كيس البن غير علبة العطر، ونتعامل مع كل منهما كما هو.', 'A coffee bag is not a perfume box; we treat each as it is.']]
  ];

  const FAQ = [
    [['هل يمكن تصنيع العبوات بشعار شركتي؟', 'Can packaging be made with my company logo?'], ['نعم، معظم العبوات قابلة للتخصيص بالشعار والألوان، وتختلف طرق التخصيص المتاحة (طباعة، بارز، رقائق، ملصقات) حسب العبوة والخامة والمصنع.', 'Yes. Most packs can carry your logo and colours. The available methods (printing, embossing, foil, labels) depend on the pack, material and factory.']],
    [['هل يمكن طلب عينات؟', 'Can I request samples?'], ['نعم، ننسق العينات قبل الإنتاج. تكلفة العينة ومدتها تعتمد على العبوة ونوع التخصيص، ونوضحها في عرض السعر.', 'Yes, we coordinate samples before production. Sample cost and timing depend on the pack and customisation, and are set out in the quotation.']],
    [['ما الحد الأدنى للطلب؟', 'What is the minimum order?'], ['يختلف الحد الأدنى حسب العبوة والمصنع ونوع التخصيص. العبوات المخصصة عادة تتطلب كميات أكبر من العبوات الجاهزة، ونحدده لكل طلب.', 'It varies by pack, factory and customisation. Custom packs usually need larger quantities than stock items; we confirm it for each request.']],
    [['هل يمكن عمل عبوة بمقاس خاص؟', 'Can you make a pack in a custom size?'], ['في كثير من العبوات نعم، خاصة الصناديق والأكياس. أرسل مقاسات منتجك ونتحقق من الإمكانية مع المصنع.', 'For many packs yes, especially boxes and bags. Send your product dimensions and we check feasibility with the factory.']],
    [['هل يمكن توريد عبوات غير معروضة هنا؟', 'Can you supply packs not shown here?'], ['نعم، أرسل لنا وصف العبوة أو صورتها ومواصفاتها، ونبحث عن خيارات تصنيع مناسبة.', 'Yes. Send us a description or photo and specifications, and we will look for suitable manufacturing options.']],
    [['ماذا أرسل لكم لأحصل على عرض سعر؟', 'What should I send for a quotation?'], ['نوع العبوة، المقاس، الخامة إن كانت محددة، الكمية التقريبية، ملف الشعار أو التصميم إن وجد، ودولة التسليم. وإذا لم تكن متأكدًا من بعضها، نساعدك في تحديدها.', 'The pack type, size, material if decided, approximate quantity, your logo or artwork if available, and the delivery country. If you are unsure about some of these, we help you define them.']],
    [['هل يمكن إعادة الطلب بشكل دوري؟', 'Can I set up scheduled reorders?'], ['نعم، نساعدك في تخطيط طلبات متكررة حسب مبيعاتك ومخزونك.', 'Yes. We help plan recurring orders based on your sales and stock.']],
    [['كم يستغرق التصنيع والشحن؟', 'How long do production and shipping take?'], ['تعتمد المدة على العبوة والكمية والتخصيص ومرحلة العينة وطريقة الشحن والوجهة، ونوضح الجدول المتوقع لكل طلب في عرض السعر.', 'It depends on the pack, quantity, customisation, the sample stage, shipping method and destination. We set out the expected timeline for each request in the quotation.']],
    [['هل يمكن طلب أكثر من نوع عبوة؟', 'Can I order several pack types?'], ['نعم، يمكنك جمع أكثر من عبوة في طلب واحد، ونوضح لكل عبوة مواصفاتها وشروطها.', 'Yes. You can combine several packs in one request; each gets its own specs and terms.']],
    [['ما الدول التي يمكن التوريد إليها؟', 'Which countries can you supply to?'], ['نستهدف دول الخليج: السعودية والإمارات وقطر والكويت والبحرين وعُمان. للوجهات الأخرى، شاركنا التفاصيل ونخبرك بما هو ممكن.', 'We target the Gulf states: Saudi Arabia, UAE, Qatar, Kuwait, Bahrain and Oman. For other destinations, share the details and we will tell you what is possible.']],
    [['كيف يتم تحديد الأسعار؟', 'How are prices set?'], ['السعر يعتمد على العبوة والخامة والكمية والتخصيص والمصنع وطريقة الشحن والوجهة، لذلك نقدم عرض سعر خاصًا بكل طلب بدل قائمة أسعار ثابتة.', 'Price depends on pack, material, quantity, customisation, factory, shipping method and destination, so we quote each request individually rather than publishing a fixed price list.']]
  ];

  const FORM = {
    name: ['الاسم', 'Name'], company: ['اسم الشركة أو العلامة', 'Company or brand'], country: ['الدولة', 'Country'],
    email: ['البريد الإلكتروني', 'Email'], phone: ['رقم الهاتف', 'Phone number'], phoneHint: ['مع رمز الدولة، مثل ‎+966', 'With country code, e.g. +966'],
    business: ['نوع النشاط', 'Type of business'], choose: ['اختر', 'Select'],
    category: ['فئة التغليف', 'Packaging category'],
    products: ['العبوات المطلوبة', 'Packs needed'], productsPh: ['مثال: أكواب ورقية 8 أونص، أكياس بن 250 غ…', 'e.g. 8oz paper cups, 250g coffee bags…'],
    qty: ['الكميات التقريبية', 'Approximate quantities'], qtyPh: ['مثال: 10,000 كوب', 'e.g. 10,000 cups'],
    brand: ['هل تحتاج طباعة هويتك التجارية؟', 'Do you need your branding printed?'], yes: ['نعم', 'Yes'], no: ['لا', 'No'], unsure: ['لم أقرر بعد', 'Not sure yet'],
    desc: ['وصف المنتج والعبوة', 'Describe the product and pack'], descPh: ['المنتج الذي ستُعبّئه، المقاسات، الخامة، التشطيبات، موعد الحاجة، وأي تفاصيل تساعدنا.', 'The product you will pack, sizes, material, finishes, when you need it, and anything that helps.'],
    files: ['إرفاق صور أو ملفات التصميم والمواصفات', 'Attach photos, artwork or specification files'], filesBtn: ['اختر الملفات', 'Choose files'],
    filesNote: ['نسجّل أسماء الملفات مع طلبك، ونطلبها منك مباشرة عند الرد لأن النموذج لا يرفع الملفات بعد.', 'We record the file names with your request and ask you for the files when we reply, as the form does not upload files yet.'],
    consent: ['أوافق على التواصل معي بخصوص هذا الطلب، وعلى سياسة الخصوصية.', 'I agree to be contacted about this request and to the privacy policy.'],
    submit: ['أرسل طلب عرض السعر', 'Send quote request'], sending: ['جارٍ الإرسال…', 'Sending…'],
    req: ['هذا الحقل مطلوب', 'This field is required'], badEmail: ['صيغة البريد الإلكتروني غير صحيحة', 'Please enter a valid email'], badPhone: ['أدخل رقمًا صحيحًا مع رمز الدولة', 'Enter a valid number with country code'], needConsent: ['نحتاج موافقتك للتواصل معك', 'We need your consent to contact you'],
    ok: ['وصل طلبك. سنراجعه ونتواصل معك على البريد الذي أدخلته.', 'Your request has arrived. We will review it and reply to the email you entered.'],
    bad: ['تعذّر إرسال الطلب. بياناتك ما زالت في النموذج، حاول مرة أخرى.', 'The request could not be sent. Your details are still in the form; please try again.'],
    off: ['النموذج غير مربوط بخدمة إرسال بعد، لذلك لم يُرسل شيء. بياناتك ما زالت في النموذج.', 'The form is not connected to a sending service yet, so nothing was sent. Your details are still in the form.'],
    other: ['أخرى', 'Other'], several: ['أكثر من فئة', 'Several categories']
  };
  const COUNTRIES = [['السعودية', 'Saudi Arabia'], ['الإمارات', 'United Arab Emirates'], ['قطر', 'Qatar'], ['الكويت', 'Kuwait'], ['البحرين', 'Bahrain'], ['عُمان', 'Oman']];

  const PRIVACY = [
    [['ما الذي نجمعه', 'What we collect'], ['البيانات التي تكتبها في نموذج طلب عرض السعر فقط: الاسم، اسم الشركة، الدولة، البريد الإلكتروني، رقم الهاتف، تفاصيل الطلب، وأسماء الملفات التي تختارها. لا نستخدم ملفات تعريف ارتباط إعلانية في هذه الصفحة.', 'Only what you type into the quote form: name, company, country, email, phone, request details and the names of files you select. This page uses no advertising cookies.']],
    [['لماذا نجمعها', 'Why we collect it'], ['لدراسة طلبك وإعداد عرض السعر والتواصل معك بخصوصه.', 'To review your request, prepare a quotation and contact you about it.']],
    [['أين تُحفظ', 'Where it is kept'], ['تُرسل بيانات الطلب إلى بريدنا عبر خدمة إرسال نماذج، وقد تُحفظ في قاعدة بيانات محمية لا يصل إليها إلا فريقنا.', 'Request data is sent to our inbox through a form-delivery service and may be stored in a protected database that only our team can access.']],
    [['مشاركتها', 'Sharing'], ['لا نبيع بياناتك. قد نشارك مواصفات العبوة المطلوبة مع المصانع والموردين لإعداد العرض، دون بيانات تواصلك إلا بموافقتك.', 'We do not sell your data. We may share the requested pack specifications with factories and suppliers to prepare the offer, without your contact details unless you agree.']],
    [['حقوقك', 'Your rights'], ['يمكنك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها بالرد على أي رسالة منا.', 'You can ask to see, correct or delete your data by replying to any message from us.']]
  ];

  /* manufacturing journey: simplified, general stages as found at suppliers; no specs or speeds */
  const MAKE = [
    { id: 'cup', t: ['الأكواب الورقية', 'Paper cups'], stages: [
      { tool: 'none', t: ['المواد الخام', 'Raw materials'], d: ['قطع ورقية مقصوصة على شكل مروحة لجسم الكوب، ولفافة ورقية للقاعدة.', 'Fan-shaped paper blanks for the cup body, and a paper reel for the bottom.'] },
      { tool: 'feed', t: ['تغذية الورق', 'Paper feeding'], d: ['تدخل القطع الورقية إلى الماكينة بالتتابع عبر نظام التغذية الآلي.', 'Blanks enter the machine one after another through the automatic feeder.'] },
      { tool: 'mandrel', t: ['تشكيل جسم الكوب', 'Forming the body'], d: ['يلتف الورق حول قالب معدني، ويُغلق الطرف الجانبي بالحرارة أو الموجات فوق الصوتية حسب الماكينة.', 'The paper wraps around a metal mandrel and the side seam is sealed with heat or ultrasound, depending on the machine.'] },
      { tool: 'punch', t: ['تشكيل القاعدة', 'Forming the bottom'], d: ['تُقص القاعدة الدائرية من اللفافة الورقية وتُثبت داخل جسم الكوب.', 'A round bottom is cut from the paper reel and placed inside the body.'] },
      { tool: 'heat', t: ['إحكام القاعدة', 'Sealing the bottom'], d: ['تسخين وضغط الجزء السفلي لتثبيت القاعدة وإحكام اتصالها بالجسم.', 'The base is heated and pressed to fix the bottom and seal it to the body.'] },
      { tool: 'curl', t: ['تشكيل الحافة العلوية', 'Curling the rim'], d: ['تُلف الحافة العلوية للحصول على شكل الكوب النهائي.', 'The top edge is rolled to give the cup its final rim.'] },
      { tool: 'out', t: ['خروج الأكواب', 'Cups out'], d: ['تنتقل الأكواب إلى وحدة التجميع، ثم الفحص والتعبئة.', 'Cups move to the collecting unit, then inspection and packing.'] }
    ] },
    { id: 'box', t: ['البوكسات الكرتونية', 'Corrugated boxes'], stages: [
      { tool: 'none', t: ['ألواح الكرتون', 'Corrugated sheets'], d: ['تدخل ألواح الكرتون المموج إلى الخط بشكل متتابع.', 'Corrugated sheets enter the line one after another.'] },
      { tool: 'rollers', t: ['الطباعة', 'Printing'], d: ['يمر اللوح بين أسطوانات الطباعة فيظهر التصميم على سطحه.', 'The sheet passes between print cylinders and the design appears on it.'] },
      { tool: 'die', t: ['القص', 'Die-cutting'], d: ['يُقص اللوح لتتشكل حدود البوكس وفتحاته.', 'The sheet is cut to form the outline and openings of the box.'] },
      { tool: 'crease', t: ['التخديد', 'Creasing'], d: ['تُضغط خطوط الطي على اللوح ليُطوى بدقة.', 'Fold lines are pressed into the sheet so it folds cleanly.'] },
      { tool: 'fold', t: ['الطي', 'Folding'], d: ['ترتفع جوانب اللوح تدريجيًا على خطوط الطي.', 'The sides rise along the fold lines.'] },
      { tool: 'glue', t: ['اللصق', 'Gluing'], d: ['تُلصق نقاط الاتصال ليُغلق البوكس.', 'The joint is glued so the box holds together.'] },
      { tool: 'out', t: ['التجميع', 'Assembled'], d: ['يظهر البوكس بشكله النهائي، جاهزًا للرص والشحن.', 'The box takes its final shape, ready to stack and ship.'] }
    ] },
    { id: 'rigid', t: ['البوكسات الفاخرة', 'Luxury rigid boxes'], stages: [
      { tool: 'cut', t: ['قص الكرتون الصلب', 'Cutting the board'], d: ['تُقص ألواح الكرتون الصلب إلى قاعدة وجوانب وغطاء.', 'Rigid board is cut into base, walls and lid.'] },
      { tool: 'form', t: ['تشكيل القاعدة والجوانب', 'Forming base and walls'], d: ['تُرفع الجوانب حول القاعدة لتتشكل العلبة.', 'The walls are raised around the base to form the tray.'] },
      { tool: 'tape', t: ['تثبيت الزوايا', 'Fixing the corners'], d: ['تُثبّت الزوايا بشرائط لتحافظ العلبة على شكلها.', 'Corners are taped so the tray keeps its shape.'] },
      { tool: 'wrap', t: ['التغليف بالورق الخارجي', 'Wrapping'], d: ['تُغطّى العلبة بورق خارجي يمنحها ملمسها ولونها.', 'The tray is covered with outer paper that gives it its feel and colour.'] },
      { tool: 'rollers', t: ['الألوان والطباعة', 'Colour and print'], d: ['يحمل الورق الخارجي ألوان العلامة وطباعتها.', 'The outer paper carries the brand colours and print.'] },
      { tool: 'foil', t: ['الشعار المعدني أو البارز', 'Foil or embossed logo'], d: ['يُضاف الشعار برقائق معدنية أو طباعة بارزة.', 'The logo is added with foil or embossing.'] },
      { tool: 'press', t: ['الغطاء والمغناطيس', 'Lid and magnets'], d: ['يُركّب الغطاء، ويُضاف المغناطيس عند الحاجة.', 'The lid is fitted, with magnets where needed.'] },
      { tool: 'out', t: ['الحشوة الداخلية', 'Inner insert'], d: ['تُضاف حشوة داخلية تثبّت المنتج في مكانه.', 'An inner insert holds the product in place.'] }
    ] },
    { id: 'bag', t: ['الأكياس الورقية', 'Paper bags'], stages: [
      { tool: 'none', t: ['لفافة الورق', 'Paper reel'], d: ['تدور اللفافة ويبدأ الورق بالانفراد على الخط.', 'The reel turns and the paper starts to unwind onto the line.'] },
      { tool: 'rollers', t: ['الطباعة', 'Printing'], d: ['يظهر التصميم على سطح الورق.', 'The design appears on the paper.'] },
      { tool: 'glue', t: ['التشكيل', 'Tube forming'], d: ['يلتف الورق ويُلصق طرفه ليصبح أنبوبًا.', 'The paper folds round and its edge is glued into a tube.'] },
      { tool: 'cut', t: ['القص', 'Cutting'], d: ['يُقص الأنبوب فينفصل كل كيس عن الآخر.', 'The tube is cut and each bag separates from the next.'] },
      { tool: 'fold', t: ['القاعدة', 'Bottom'], d: ['تُطوى أطراف القاعدة وتُلصق لتُغلق.', 'The bottom flaps are folded and glued shut.'] },
      { tool: 'press', t: ['المقابض', 'Handles'], d: ['تُثبّت المقابض على جانبي الكيس.', 'Handles are fixed to both sides of the bag.'] },
      { tool: 'out', t: ['المنتج النهائي', 'Finished bag'], d: ['يخرج الكيس بهويته التجارية.', 'The bag comes out carrying its brand.'] }
    ] },
    { id: 'flex', t: ['التغليف المرن', 'Flexible packaging'], stages: [
      { tool: 'none', t: ['طبقات الأفلام', 'Film layers'], d: ['طبقات منفصلة يُختار كل منها لدوره في حماية المنتج.', 'Separate layers, each chosen for its role in protecting the product.'] },
      { tool: 'rollers', t: ['الطباعة', 'Printing'], d: ['يُطبع التصميم على الطبقة الخارجية.', 'The design is printed on the outer layer.'] },
      { tool: 'lam', t: ['التصفيح', 'Lamination'], d: ['تقترب الطبقات من بعضها لتصبح مادة تغليف واحدة.', 'The layers come together into a single packaging material.'] },
      { tool: 'cut', t: ['القص', 'Slitting and cutting'], d: ['تُقص المادة إلى أحجام الأكياس المطلوبة.', 'The material is cut to the required pouch sizes.'] },
      { tool: 'seal', t: ['اللحام والتشكيل', 'Sealing and forming'], d: ['تُلحم الأطراف بالحرارة ليتشكل الكيس.', 'The edges are heat-sealed to form the pouch.'] },
      { tool: 'zip', t: ['السحاب والصمام', 'Zipper and valve'], d: ['يُضاف السحاب وصمام التفريغ عند الحاجة، كما في أكياس القهوة.', 'A zipper and degassing valve are added where needed, as on coffee bags.'] },
      { tool: 'out', t: ['الكيس النهائي', 'Finished pouch'], d: ['يخرج الكيس جاهزًا للتعبئة.', 'The pouch comes out ready to be filled.'] }
    ] },
    { id: 'print', t: ['الطباعة والتخصيص', 'Printing & customisation'], stages: [
      { tool: 'none', t: ['المنتج الخام', 'The plain pack'], d: ['العبوة بخامتها الأساسية، دون هوية.', 'The pack in its base material, with no identity.'] },
      { tool: 'rollers', t: ['الطباعة بالألوان', 'Colour printing'], d: ['تُطبع ألوان العلامة على السطح.', 'The brand colours are printed on the surface.'] },
      { tool: 'foil', t: ['الرقائق المعدنية', 'Foil stamping'], d: ['لوح ساخن ينقل الرقائق المعدنية إلى مكان الشعار.', 'A heated plate transfers foil onto the logo area.'] },
      { tool: 'emboss', t: ['البارز والتشطيب', 'Embossing and finish'], d: ['يرتفع الشعار عن السطح ويُضاف التشطيب النهائي.', 'The logo is raised and the final finish applied.'] },
      { tool: 'out', t: ['قبل وبعد', 'Before and after'], d: ['العبوة نفسها، تحمل الآن هوية عميلها.', 'The same pack, now carrying its owner’s identity.'] }
    ] }
  ];
  const MAKE_UI = {
    step: ['المرحلة', 'Stage'], of: ['من', 'of'], prev: ['السابقة', 'Previous'], next: ['المرحلة التالية', 'Next stage'],
    raw: ['المواد الخام', 'Raw material'], out: ['المنتج', 'Product'],
    note: ['رسم توضيحي مبسّط لمراحل التصنيع العامة لدى الموردين، وليس مخططًا هندسيًا لماكينة محددة. تختلف التفاصيل من مصنع لآخر.', 'A simplified illustration of general manufacturing stages at suppliers, not an engineering drawing of a specific machine. Details vary from factory to factory.']
  };

  return { EN, UI, ROLES, PACK, MAT, CUS, TRIO, FIN, SECT, SVC, SVC_ART, GCC, HOW, CYC, WHY, FAQ, FORM, COUNTRIES, PRIVACY, MAKE, MAKE_UI };
})();
