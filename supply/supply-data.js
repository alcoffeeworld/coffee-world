/* All page content, Arabic and English. Each text is [ar, en].
   Keep claims factual: no prices, numbers, clients or certificates that are not real. */
window.SD = (function () {

  /* static texts in index.html (Arabic is written in the HTML; English replaces it) */
  const EN = {
    'skip': 'Skip to content',
    'nav.home': 'Home', 'nav.pack': 'Packaging', 'nav.hosp': 'Hospitality supply', 'nav.sectors': 'Sectors', 'nav.how': 'How we work',
    'cta.quote': 'Request a quote', 'cta.explore': 'Explore our solutions', 'menu': 'Menu',
    'hero.eyebrow': 'Packaging · Hospitality & corporate supply',
    'hero.t': 'From the factory to your facility.',
    'hero.lead': 'End-to-end packaging and supply solutions, developed around your business — from choosing the product to its arrival at your door.',
    'worlds.t': 'Different needs, one partner.',
    'pack.eyebrow': 'The world of packaging', 'pack.t': 'More than a container.',
    'pack.lead': 'Packaging is the first thing your customer sees and the last thing protecting your product. We bring function, quality, design and customisation together.',
    'mat.eyebrow': 'Materials', 'mat.t': 'Every product starts with the right material.',
    'mat.note': 'Properties listed are general and vary with material grade, thickness and manufacturer. Exact specifications are set with the factory for each order before approval.',
    'cus.eyebrow': 'Manufacturing & customisation', 'cus.t': 'Products that carry your identity, not ours.',
    'cus.lead': 'From material and size to printing and finishing, we help you develop products that express your brand.',
    'cus.more': 'The same idea, on every product.',
    'hosp.eyebrow': 'The world of hospitality supply', 'hosp.t': 'Every detail that makes your facility ready.',
    'hosp.lead': 'Supply solutions for the daily and operational needs of hotels, companies, offices, residential and serviced units.',
    'fac.eyebrow': 'A journey through the facility', 'fac.t': 'From the entrance to the last detail.',
    'sec.eyebrow': 'Sectors we serve', 'sec.t': 'Wherever you operate, we reach your needs.',
    'sec.lead': 'Pick your sector to see the products and solutions closest to the way you work.',
    'svc.eyebrow': 'Our services', 'svc.t': 'Beyond supplying products.',
    'route.eyebrow': 'From China to the Gulf', 'route.t': 'Bringing manufacturing closer to your business.',
    'route.note': 'An illustrative map of the markets we target. It does not indicate branches, warehouses or operations in these countries. Routes are approximate.',
    'how.eyebrow': 'How do we work?', 'how.t': 'From your first need to your next order.',
    'cyc.eyebrow': 'Continuous supply', 'cyc.t': 'Your needs never stop, and neither does supply.',
    'cyc.lead': 'Whether you run a hotel, a group of offices, residential units or a brand, we help you organise recurring needs and plan supply orders to match the size of your operation.',
    'why.eyebrow': 'Why choose us?', 'why.t': 'Clearer supply, better decisions.',
    'faq.eyebrow': 'Frequently asked questions', 'faq.t': 'Before you start.',
    'faq.lead': 'Prices, quantities and lead times always depend on the product, the factory, the destination and the specifications, so we set them out for each request in the quotation.',
    'q.eyebrow': 'Request a quote', 'q.t': 'Tell us what you need, and we will find the right solution.',
    'q.lead': 'Whether you are looking for one specific product or fitting out a whole facility, share your needs and we will start working on them.',
    'f.about': 'A supply partner connecting businesses and facilities in the Gulf with factories and suppliers, across packaging, hospitality and facility supplies.',
    'f.links': 'Sections', 'f.markets': 'Target markets', 'f.contact': 'Contact', 'f.rights': 'All rights reserved.', 'f.privacy': 'Privacy policy',
    'p.t': 'Privacy policy'
  };

  const UI = {
    inquire: ['استفسر عن هذه المنتجات', 'Ask about these products'],
    explore: ['اكتشف', 'Explore'],
    goPack: ['إلى عالم التعبئة والتغليف', 'Into the world of packaging'],
    goHosp: ['إلى عالم التوريد والضيافة', 'Into the world of hospitality'],
    madeFrom: ['يُصنع منها', 'Made from it'],
    packSol: ['حلول التغليف', 'Packaging'],
    hospSol: ['التوريد والتشغيل', 'Supply & operations'],
    askSector: ['اطلب عرضًا لهذا القطاع', 'Request a quote for this sector'],
    overview: ['نظرة عامة', 'Overview'],
    facOverview: ['منشأة واحدة، ومئات التفاصيل. مرّر لتتنقل بين مساحاتها.', 'One facility, hundreds of details. Scroll to move through its spaces.'],
    weSupply: ['ما نوفّره هنا', 'What we supply here'],
    before: ['قبل', 'Before'], after: ['بعد', 'After'],
    logo: ['شعارك', 'YOUR LOGO'],
    sample: ['عينة', 'SAMPLE'],
    cycUse: ['استهلاك', 'Use'], cycRe: ['إعادة توريد', 'Restock'], cycPlan: ['تخطيط', 'Plan'],
    sea: ['شحن بحري', 'Sea freight'], air: ['شحن جوي', 'Air freight'],
    china: ['الصين', 'China'], gcc: ['دول الخليج', 'Gulf states'],
    whyNote: ['لا نعرض أرقامًا أو شعارات عملاء أو شهادات قبل أن تكون موثّقة ومتاحة للنشر.', 'We publish no figures, client logos or testimonials until they are documented and cleared for publication.'],
    whatsapp: ['تواصل عبر واتساب', 'Chat on WhatsApp'],
    email: ['راسلنا بالبريد', 'Email us'],
    quoteForm: ['نموذج طلب عرض السعر', 'Quote request form'],
    close: ['إغلاق', 'Close']
  };

  const PACK = [
    { id: 'food', bg: '#eee4d3', t: ['تغليف الأغذية والمشروبات', 'Food & beverage packaging'],
      d: ['عبوات تحافظ على الطعام وتقدّم علامتك في كل طلب، من المطبخ إلى يد العميل.', 'Packaging that keeps food right and presents your brand in every order, from kitchen to customer.'],
      items: [['الأكواب الورقية', 'Paper cups'], ['علب الطعام', 'Food boxes'], ['أكياس المطاعم', 'Restaurant bags'], ['عبوات الوجبات', 'Meal containers'], ['علب الحلويات والمخبوزات', 'Pastry & bakery boxes'], ['حاويات الصلصات', 'Sauce containers'], ['الأغطية وورق التغليف', 'Lids & wrapping paper']],
      vis: [['bag', 'kraftG', 6, 20, 30, -3], ['foodbox', 'kraft', 30, 48, 36, 0], ['cup', 'paper', 58, 22, 20, 4], ['jar', 'whiteS', 64, 66, 14, 0], ['cup', 'paperK', 12, 58, 16, -4]] },
    { id: 'coffee', bg: '#e6ddcf', t: ['تغليف القهوة والمحامص', 'Coffee & roastery packaging'],
      d: ['أكياس تحفظ البن وتحمل هوية المحمصة، وأكواب وحوامل تكمل تجربة المشروب.', 'Bags that keep beans and carry the roastery identity, with cups and carriers that complete the drink.'],
      items: [['أكياس البن', 'Coffee bags'], ['العبوات المحكمة', 'Sealed containers'], ['أكياس الصمامات', 'Valve bags'], ['أكواب القهوة', 'Coffee cups'], ['حوامل الأكواب', 'Cup carriers'], ['عبوات المشروبات', 'Beverage packaging']],
      vis: [['pouch', 'greenG', 10, 16, 26, -2], ['pouch', 'kraftG', 34, 26, 24, 3], ['pouch', 'charG', 56, 12, 22, -2], ['cup', 'char', 22, 60, 15, 0], ['cup', 'paper', 62, 58, 15, 3]] },
    { id: 'perfume', bg: '#e5dfd4', t: ['تغليف العطور', 'Perfume packaging'],
      d: ['زجاجات وصناديق تمنح العطر حضوره على الرف وفي لحظة الإهداء.', 'Bottles and boxes that give a fragrance its presence on the shelf and in the moment of gifting.'],
      items: [['زجاجات العطور', 'Perfume bottles'], ['البخاخات', 'Sprayers'], ['الأغطية', 'Caps'], ['الصناديق الفاخرة', 'Luxury boxes'], ['عبوات البخور والمعطرات', 'Incense & fragrance containers']],
      vis: [['box', 'greenG', 4, 40, 40, -2], ['perfume', 'amber', 44, 14, 20, 0], ['perfume', 'clearG', 64, 32, 17, 4], ['jar', 'charG', 30, 66, 15, 0]] },
    { id: 'cosmetic', bg: '#ebe5dc', t: ['تغليف التجميل والعناية الشخصية', 'Cosmetics & personal care'],
      d: ['عبوات تناسب قوام كل منتج وطريقة استخدامه، بتشطيب يليق بعلامتك.', 'Containers matched to each formula and how it is used, finished to suit your brand.'],
      items: [['عبوات الكريمات', 'Cream jars'], ['زجاجات السيروم', 'Serum bottles'], ['عبوات الزيوت', 'Oil bottles'], ['المضخات', 'Pumps'], ['الأنابيب', 'Tubes'], ['عبوات مستحضرات التجميل', 'Cosmetic containers']],
      vis: [['pump', 'stone', 8, 22, 18, -2], ['dropper', 'amber', 28, 34, 15, 0], ['tube', 'sageL', 46, 16, 14, 5], ['jar', 'whiteG', 60, 52, 22, 0], ['tube', 'stone', 16, 62, 12, -8]] },
    { id: 'gift', bg: '#e2dbce', t: ['التغليف الفاخر والهدايا', 'Luxury & gift packaging'],
      d: ['صناديق وأكياس تحوّل المنتج إلى هدية، وتجعل فتحه جزءًا من التجربة.', 'Boxes and bags that turn a product into a gift, and make opening it part of the experience.'],
      items: [['الصناديق المغناطيسية', 'Magnetic boxes'], ['علب المجوهرات', 'Jewellery boxes'], ['علب التمور والشوكولاتة', 'Date & chocolate boxes'], ['أكياس التسوق', 'Shopping bags'], ['الهدايا المؤسسية', 'Corporate gifts']],
      vis: [['bag', 'charG', 4, 14, 28, -2], ['box', 'greenG', 28, 44, 38, 0], ['box', 'beigeG', 62, 26, 24, 4], ['box', 'whiteG', 66, 64, 16, -3]] },
    { id: 'ecom', bg: '#e8e2d6', t: ['التغليف التجاري والإلكتروني', 'Retail & e-commerce packaging'],
      d: ['تغليف يحمي الشحنة في الطريق، ويصل إلى العميل بصورة مرتبة تحمل اسمك.', 'Packaging that protects the parcel in transit and arrives neat, carrying your name.'],
      items: [['صناديق الشحن', 'Shipping boxes'], ['الأكياس البريدية', 'Mailer bags'], ['ملصقات الباركود', 'Barcode labels'], ['الأشرطة اللاصقة', 'Adhesive tapes'], ['مواد الحماية', 'Protective materials']],
      vis: [['mailer', 'kraft', 6, 38, 38, -2], ['mailer', 'kraft', 40, 20, 28, 3], ['pouch', 'charG', 64, 40, 20, 6], ['tape', 'kraft', 36, 70, 16, 0]] },
    { id: 'industrial', bg: '#dfe1dc', t: ['التغليف الصناعي', 'Industrial packaging'],
      d: ['مواد تعبئة وربط تخدم خطوط الإنتاج والمستودعات وحركة البضائع.', 'Packing and strapping materials for production lines, warehouses and goods handling.'],
      items: [['لفائف التغليف', 'Stretch & wrap rolls'], ['الأكياس الصناعية', 'Industrial sacks'], ['أحزمة الربط', 'Strapping'], ['مواد التعبئة للمصانع والمستودعات', 'Factory & warehouse packing materials']],
      vis: [['roll', 'film', 6, 26, 26, 0], ['roll', 'film', 26, 40, 22, 0], ['mailer', 'kraft', 48, 22, 34, 0], ['tape', 'char', 66, 66, 14, 0]] }
  ];

  /* material: texture, swatch colour, products made from it, general properties (no environmental claims) */
  const MAT = [
    { id: 'paper', sw: '#f4f0e6', t: ['الورق', 'Paper'],
      d: ['سطح مناسب للطباعة بأوزان وتشطيبات متعددة، يُستخدم في المنتجات الخفيفة التي تُرى وتُلمس.', 'A print-friendly surface in many weights and finishes, used for light products that are seen and handled.'],
      p: [['يُحدَّد بالوزن (غرام لكل متر مربع) حسب الاستخدام', 'Specified by weight (GSM) to suit the use'], ['يقبل الطباعة والتشطيبات المختلفة', 'Takes print and a range of finishes'], ['قد يحتاج طبقة إضافية عند ملامسة السوائل', 'May need an added layer when in contact with liquids']],
      u: [['cup', 'paper', ['أكواب', 'Cups']], ['bag', 'whiteG', ['أكياس', 'Bags']], ['tissue', 'white', ['مناديل', 'Tissues']]] },
    { id: 'board', sw: '#c9a676', t: ['الكرتون', 'Cardboard'],
      d: ['يحفظ الشكل ويتحمل الرص والنقل، ويصلح للصناديق اليومية والفاخرة.', 'Holds its shape and stands up to stacking and transit, for everyday and premium boxes alike.'],
      p: [['أنواع مفردة ومموجة بطبقات مختلفة', 'Single and corrugated grades with different flute layers'], ['قابل للقص والتشكيل حسب المقاس', 'Die-cut and formed to size'], ['يُغلّف بورق مطبوع أو يُطبع مباشرة', 'Wrapped in printed paper or printed directly']],
      u: [['mailer', 'kraft', ['صناديق شحن', 'Shipping boxes']], ['box', 'greenG', ['صناديق فاخرة', 'Rigid boxes']], ['foodbox', 'kraft', ['علب طعام', 'Food boxes']]] },
    { id: 'kraft', sw: '#b98f5c', t: ['ورق الكرافت', 'Kraft paper'],
      d: ['مظهر بني طبيعي ومتانة جيدة، يمنح المنتج طابعًا بسيطًا وواضحًا.', 'A natural brown look and good strength, giving products a simple, honest character.'],
      p: [['لون طبيعي أو مبيّض حسب الطلب', 'Natural or bleached, as required'], ['متانة مناسبة للأكياس والتغليف الخارجي', 'Strong enough for bags and outer wraps'], ['يمكن دمجه مع طبقات أخرى للحماية', 'Can be combined with other layers for protection']],
      u: [['bag', 'kraftG', ['أكياس تسوق', 'Shopping bags']], ['pouch', 'kraftG', ['أكياس بن', 'Coffee bags']], ['tape', 'kraft', ['أشرطة', 'Tapes']]] },
    { id: 'glass', sw: '#dbe7e2', t: ['الزجاج', 'Glass'],
      d: ['شفافية ووزن يمنحان المنتج إحساسًا بالقيمة، ويُظهران لونه ومحتواه.', 'Clarity and weight that give a product a sense of value and show off its colour and contents.'],
      p: [['شفاف أو ملوّن أو مصنفر', 'Clear, tinted or frosted'], ['يقبل الطباعة والرش والتشطيبات المعدنية', 'Takes printing, spray coating and metallic finishes'], ['يحتاج تغليفًا واقيًا أثناء الشحن', 'Needs protective packing in transit']],
      u: [['perfume', 'clearG', ['زجاجات عطر', 'Perfume bottles']], ['dropper', 'amber', ['سيروم', 'Serum']], ['glass', 'film', ['أكواب', 'Glassware']]] },
    { id: 'plastic', sw: '#eef0ee', t: ['البلاستيك', 'Plastic'],
      d: ['أنواع متعددة تختلف في الصلابة والشفافية، ويُختار النوع المناسب حسب المنتج.', 'Many types that differ in rigidity and clarity; the right one is chosen for each product.'],
      p: [['أنواع مختلفة تُحدَّد حسب المحتوى والاستخدام', 'Different resins chosen for the contents and use'], ['خفيف الوزن ومتعدد الأشكال', 'Light and highly formable'], ['يقبل الألوان والطباعة والملصقات', 'Takes colour, printing and labels']],
      u: [['pump', 'stone', ['عبوات بمضخة', 'Pump bottles']], ['tube', 'sageL', ['أنابيب', 'Tubes']], ['spray', 'sage', ['بخاخات', 'Sprayers']]] },
    { id: 'alu', sw: '#c9cdcc', t: ['الألمنيوم', 'Aluminium'],
      d: ['لمسة معدنية للأغطية والعبوات، ورقائق تحجب الضوء والهواء في التغليف المرن.', 'A metallic touch for caps and containers, and foil that blocks light and air in flexible packs.'],
      p: [['يُستخدم في الأغطية والأنابيب والحاويات', 'Used for caps, tubes and containers'], ['يقبل الأنودة والتلوين والطباعة', 'Can be anodised, coloured and printed'], ['يدخل كطبقة في الأكياس متعددة الطبقات', 'Used as a layer in multi-layer pouches']],
      u: [['perfume', 'steelCap', ['أغطية', 'Caps']], ['tube', 'steel', ['أنابيب', 'Tubes']], ['jar', 'steel', ['حاويات', 'Containers']]] },
    { id: 'fibre', sw: '#e0d3bb', t: ['الألياف النباتية', 'Plant fibres'],
      d: ['ألياف تُشكَّل بالقوالب لمنتجات مثل الحوامل والصواني وعلب الطعام.', 'Fibres moulded into products such as carriers, trays and food boxes.'],
      p: [['ملمس طبيعي غير لامع', 'A natural, matte texture'], ['تُشكَّل بالقوالب حسب التصميم', 'Moulded to the design'], ['تُراجع ملاءمتها للطعام والسوائل حسب المنتج', 'Suitability for food and liquids is checked per product']],
      u: [['foodbox', 'pulp', ['علب طعام', 'Food boxes']], ['tray', 'pulp', ['صواني', 'Trays']], ['slipper', 'pulp', ['نعال', 'Slippers']]] },
    { id: 'composite', sw: '#8f8a7c', t: ['المواد المركبة', 'Composites'],
      d: ['طبقات من مواد مختلفة تجتمع في عبوة واحدة لتجمع خصائصها معًا.', 'Layers of different materials combined in one pack to bring their properties together.'],
      p: [['تجمع الطباعة والحماية والإغلاق في عبوة واحدة', 'Combine print, protection and sealing in one pack'], ['تُصمَّم الطبقات حسب المنتج المحفوظ', 'Layers are designed around the product inside'], ['تناسب الأكياس الواقفة والأنابيب', 'Suit stand-up pouches and tubes']],
      u: [['pouch', 'greenG', ['أكياس بصمام', 'Valve pouches']], ['tube', 'stone', ['أنابيب', 'Tubes']], ['pouch', 'charG', ['أكياس واقفة', 'Stand-up pouches']]] },
    { id: 'fabric', sw: '#f1ede4', t: ['الأقمشة', 'Textiles'],
      d: ['منسوجات للغرف والحمامات والضيافة، تُختار حسب الوزن والنسج والاستخدام.', 'Textiles for rooms, bathrooms and hospitality, chosen by weight, weave and use.'],
      p: [['تُحدَّد بالوزن ونوع النسج والخيط', 'Specified by weight, weave and yarn'], ['تقبل التطريز والنسج بالشعار', 'Can be embroidered or woven with a logo'], ['تُراجع ملاءمتها للغسيل المتكرر', 'Checked for repeated laundering']],
      u: [['towel', 'towel', ['مناشف', 'Towels']], ['pillow', 'white', ['وسائد', 'Pillows']], ['slipper', 'white', ['نعال', 'Slippers']]] }
  ];

  const CUS = [
    [['اختيار المنتج', 'Choose the product'], ['صندوق أبيض، دون أي هوية.', 'A plain white box, no identity yet.']],
    [['تحديد المقاسات والخامات', 'Set sizes & materials'], ['خامة جديدة، وأبعاد على مقاس منتجك.', 'A new material, and dimensions sized to your product.']],
    [['إضافة الهوية والألوان', 'Add identity & colour'], ['لون علامتك وشعارها.', 'Your brand colour and logo.']],
    [['اختيار الطباعة والتشطيبات', 'Choose print & finishes'], ['طباعة بارزة ولمسة رقائق ذهبية.', 'Embossing and a touch of gold foil.']],
    [['تطوير العينة', 'Develop the sample'], ['عينة تُراجع وتُعتمد قبل الإنتاج.', 'A sample reviewed and approved before production.']],
    [['اعتماد المنتج والتصنيع', 'Approve & manufacture'], ['ينفتح الصندوق، ويبدأ الإنتاج.', 'The box opens, and production begins.']]
  ];
  const TRIO = [
    { s: 'perfume', a: 'clearPlain', b: 'clearG', t: ['زجاجة عطر', 'Perfume bottle'], d: ['لون الزجاج، الغطاء، والطباعة على السطح.', 'Glass tint, cap and printing on the surface.'] },
    { s: 'cup', a: 'whitePlain', b: 'paperG', t: ['كوب ورقي', 'Paper cup'], d: ['ألوانك وشعارك على الكوب والحامل.', 'Your colours and logo on cup and sleeve.'] },
    { s: 'towel', a: 'towelPlain', b: 'towelG', t: ['منشفة فندقية', 'Hotel towel'], d: ['شريط منسوج ولون ومقاس محدد.', 'A woven band, colour and set size.'] }
  ];

  const HOSP = [
    { id: 'guest', t: ['مستلزمات الضيوف', 'Guest amenities'], items: [['النعال الفندقية', 'Hotel slippers'], ['أطقم الأسنان', 'Dental kits'], ['أطقم الحلاقة', 'Shaving kits'], ['أغطية الاستحمام', 'Shower caps'], ['أكياس الغسيل', 'Laundry bags'], ['أطقم الترحيب', 'Welcome kits']],
      vis: [['slipper', 'white', 8, 34, 30, -8], ['box', 'sageG', 40, 44, 24, 0], ['box', 'whiteG', 60, 22, 18, 4], ['tube', 'sageL', 72, 52, 10, 8]] },
    { id: 'care', t: ['العناية الشخصية', 'Personal care'], items: [['الصابون', 'Soap'], ['الشامبو', 'Shampoo'], ['البلسم', 'Conditioner'], ['عبوات العناية الشخصية', 'Personal care bottles'], ['موزعات السوائل', 'Liquid dispensers']],
      vis: [['pump', 'stoneG', 10, 14, 18, 0], ['pump', 'sageG', 28, 22, 17, 0], ['pump', 'charG', 45, 18, 17, 0], ['soap', 'whiteG', 60, 52, 26, 0]] },
    { id: 'textile', t: ['المنسوجات والمفروشات', 'Linen & bedding'], items: [['المناشف', 'Towels'], ['أرواب الاستحمام', 'Bathrobes'], ['أغطية الأسرّة', 'Bed sheets'], ['الوسائد', 'Pillows'], ['الألحفة', 'Duvets'], ['واقيات المراتب', 'Mattress protectors']],
      vis: [['pillow', 'white', 6, 26, 40, -2], ['towel', 'towelG', 44, 22, 34, 0], ['towel', 'towel', 18, 54, 26, 0]] },
    { id: 'room', t: ['تجهيزات الغرف', 'Room fittings'], items: [['الغلايات', 'Kettles'], ['صواني الضيافة', 'Hospitality trays'], ['علاقات الملابس', 'Clothes hangers'], ['مجففات الشعر', 'Hair dryers'], ['سلال النفايات', 'Waste baskets'], ['حوامل الحقائب', 'Luggage racks']],
      vis: [['kettle', 'stone', 8, 22, 28, 0], ['tray', 'beige', 36, 52, 40, 0], ['hanger', 'char', 50, 10, 30, 0], ['mug', 'white', 40, 38, 14, 0]] },
    { id: 'office', t: ['مستلزمات المكاتب والشركات', 'Office & corporate supplies'], items: [['الأكواب', 'Cups & mugs'], ['المناديل', 'Tissues'], ['أدوات الضيافة', 'Hospitality items'], ['القرطاسية', 'Stationery'], ['أدوات التنظيم', 'Organisers'], ['مستهلكات المطابخ', 'Pantry consumables'], ['الهدايا المؤسسية', 'Corporate gifts']],
      vis: [['note', 'green', 8, 40, 34, 0], ['mug', 'greenG', 42, 30, 18, 0], ['tissue', 'white', 58, 44, 26, 0], ['box', 'beigeG', 22, 12, 20, -4]] },
    { id: 'units', t: ['مستلزمات الوحدات السكنية والفندقية', 'Residential & serviced units'], items: [['أطقم الترحيب', 'Welcome kits'], ['تجهيزات المطابخ', 'Kitchen fit-out'], ['مستلزمات الحمامات', 'Bathroom supplies'], ['المفروشات', 'Furnishings'], ['أدوات الإقامة', 'Stay essentials']],
      vis: [['kettle', 'char', 6, 26, 24, 0], ['plate', 'white', 30, 50, 34, 0], ['towel', 'towel', 62, 40, 26, 0], ['box', 'sageG', 40, 16, 18, 0]] },
    { id: 'dining', t: ['المطاعم والبوفيهات', 'Restaurants & buffets'], items: [['الأطباق', 'Plates'], ['أدوات المائدة', 'Cutlery'], ['الأكواب الزجاجية', 'Glassware'], ['صواني التقديم', 'Serving trays'], ['حافظات الطعام', 'Food warmers & containers'], ['مستلزمات البوفيهات', 'Buffet equipment']],
      vis: [['plate', 'white', 6, 48, 40, 0], ['glass', 'film', 46, 22, 16, 0], ['glass', 'film', 60, 30, 14, 0], ['tray', 'char', 44, 62, 40, 0]] },
    { id: 'ops', t: ['النظافة والتشغيل', 'Cleaning & operations'], items: [['عربات التنظيف', 'Cleaning trolleys'], ['المماسح', 'Mops'], ['أدوات التنظيف', 'Cleaning tools'], ['أكياس النفايات', 'Waste bags'], ['الموزعات', 'Dispensers'], ['مستلزمات إدارة المرافق', 'Facility management supplies']],
      vis: [['bucket', 'green', 10, 40, 30, 0], ['spray', 'sage', 42, 26, 18, 0], ['spray', 'stone', 58, 36, 16, 6], ['roll', 'char', 70, 56, 16, 0]] }
  ];

  /* facility journey: order as in the brief */
  const FAC = [
    { id: 'reception', t: ['الاستقبال', 'Reception'], d: ['أول انطباع لدى الضيف: تجهيزات الاستقبال وأدوات الضيافة وأطقم الترحيب.', "The guest's first impression: front-desk supplies, hospitality items and welcome kits."], prods: [['box', 'greenG'], ['mug', 'white'], ['bag', 'kraftG']], items: [['أطقم الترحيب', 'Welcome kits'], ['أدوات الضيافة', 'Hospitality items'], ['أكياس الهدايا', 'Gift bags'], ['القرطاسية', 'Stationery']] },
    { id: 'room', t: ['غرف النزلاء', 'Guest rooms'], d: ['المناشف والمفروشات والنعال وأطقم الضيافة، كل ما يجعل الغرفة جاهزة للضيف.', 'Towels, bedding, slippers and amenity kits: everything that makes a room ready.'], prods: [['towel', 'towelG'], ['pillow', 'white'], ['slipper', 'white'], ['kettle', 'stone']], items: [['المناشف', 'Towels'], ['المفروشات', 'Bedding'], ['النعال', 'Slippers'], ['أطقم الضيافة', 'Amenity kits'], ['تجهيزات الغرف', 'Room fittings']] },
    { id: 'bath', t: ['الحمامات', 'Bathrooms'], d: ['عبوات العناية الشخصية والموزعات، بهوية منشأتك أو بتصميم محايد.', "Personal care bottles and dispensers, in your facility's identity or a neutral design."], prods: [['pump', 'stoneG'], ['pump', 'sageG'], ['soap', 'whiteG'], ['tube', 'sageL']], items: [['الشامبو والبلسم', 'Shampoo & conditioner'], ['الصابون', 'Soap'], ['الموزعات', 'Dispensers'], ['أرواب الاستحمام', 'Bathrobes']] },
    { id: 'dining', t: ['المطعم والبوفيه', 'Restaurant & buffet'], d: ['أدوات المائدة والتقديم، وتغليف الطلبات الخارجية.', 'Tableware and serving equipment, plus takeaway packaging.'], prods: [['plate', 'white'], ['glass', 'film'], ['foodbox', 'kraft'], ['cup', 'paper']], items: [['الأطباق وأدوات المائدة', 'Plates & cutlery'], ['الأكواب الزجاجية', 'Glassware'], ['صواني التقديم', 'Serving trays'], ['تغليف الطلبات', 'Takeaway packaging']] },
    { id: 'office', t: ['المكاتب الإدارية', 'Administrative offices'], d: ['مستهلكات العمل اليومية وأدوات الضيافة للفريق والزوار.', 'Everyday work consumables and hospitality for the team and visitors.'], prods: [['note', 'green'], ['mug', 'greenG'], ['tissue', 'white']], items: [['القرطاسية', 'Stationery'], ['الأكواب', 'Cups & mugs'], ['المناديل', 'Tissues'], ['مستهلكات المطبخ', 'Pantry consumables']] },
    { id: 'ops', t: ['غرف التشغيل والنظافة', 'Operations & housekeeping'], d: ['معدات النظافة والمستهلكات التي تُبقي المنشأة تعمل كل يوم.', 'Cleaning equipment and consumables that keep the facility running every day.'], prods: [['bucket', 'green'], ['spray', 'sage'], ['roll', 'char']], items: [['عربات التنظيف', 'Cleaning trolleys'], ['أدوات التنظيف', 'Cleaning tools'], ['أكياس النفايات', 'Waste bags'], ['الموزعات', 'Dispensers']] }
  ];

  const P_ = (ar, en) => [ar, en];
  const SECT = [
    { t: ['الفنادق والمنتجعات', 'Hotels & resorts'], d: ['من غرفة الضيف إلى المطعم والتشغيل، توريد يغطي المنشأة كاملة.', 'From the guest room to dining and operations, supply that covers the whole property.'], pk: [P_('أكياس الهدايا', 'Gift bags'), P_('تغليف الطلبات', 'Takeaway packaging'), P_('صناديق أطقم الضيافة', 'Amenity kit boxes')], hs: [P_('مستلزمات الضيوف', 'Guest amenities'), P_('المنسوجات', 'Linen'), P_('تجهيزات الغرف', 'Room fittings'), P_('النظافة والتشغيل', 'Cleaning & operations')], v: [['towel', 'towelG'], ['pump', 'stoneG'], ['slipper', 'white']] },
    { t: ['الشقق الفندقية', 'Serviced apartments'], d: ['تجهيزات تجعل كل وحدة جاهزة للإقامة، وإعادة توريد تواكب نسب الإشغال.', 'Fit-out that makes each unit ready to stay, with restocking that follows occupancy.'], pk: [P_('صناديق الترحيب', 'Welcome boxes')], hs: [P_('أطقم الترحيب', 'Welcome kits'), P_('تجهيزات المطابخ', 'Kitchen fit-out'), P_('المفروشات', 'Furnishings'), P_('مستلزمات الحمامات', 'Bathroom supplies')], v: [['kettle', 'char'], ['towel', 'towel'], ['box', 'sageG']] },
    { t: ['الوحدات والمجمعات السكنية', 'Residential units & compounds'], d: ['مستلزمات الوحدات والمرافق المشتركة بكميات منظمة.', 'Supplies for units and shared facilities in organised quantities.'], pk: [], hs: [P_('تجهيزات الوحدات', 'Unit fit-out'), P_('مستلزمات المرافق', 'Facility supplies'), P_('النظافة والتشغيل', 'Cleaning & operations')], v: [['pillow', 'white'], ['spray', 'sage'], ['plate', 'white']] },
    { t: ['الشركات والمكاتب', 'Companies & offices'], d: ['مستهلكات العمل والضيافة والهدايا المؤسسية من جهة واحدة.', 'Work consumables, hospitality and corporate gifts from one contact.'], pk: [P_('تغليف الهدايا المؤسسية', 'Corporate gift packaging'), P_('أكياس بهوية الشركة', 'Branded bags')], hs: [P_('مستلزمات المكاتب', 'Office supplies'), P_('مستهلكات المطابخ', 'Pantry consumables'), P_('الهدايا المؤسسية', 'Corporate gifts')], v: [['mug', 'greenG'], ['note', 'green'], ['box', 'beigeG']] },
    { t: ['شركات إدارة العقارات', 'Property management companies'], d: ['توريد منظم لعدة مبانٍ ووحدات، مع إمكانية الطلبات الدورية.', 'Organised supply across several buildings and units, with recurring orders available.'], pk: [], hs: [P_('تجهيزات الوحدات', 'Unit fit-out'), P_('أطقم الترحيب', 'Welcome kits'), P_('مستلزمات المرافق', 'Facility supplies')], v: [['box', 'sageG'], ['towel', 'towel'], ['bucket', 'green']] },
    { t: ['شركات التشغيل وإدارة المرافق', 'Operations & facility management'], d: ['مستهلكات ومعدات النظافة والتشغيل بكميات تناسب العقود.', 'Cleaning and operations consumables and equipment in contract-sized quantities.'], pk: [P_('أكياس النفايات', 'Waste bags')], hs: [P_('عربات وأدوات التنظيف', 'Trolleys & cleaning tools'), P_('الموزعات', 'Dispensers'), P_('مستلزمات إدارة المرافق', 'Facility management supplies')], v: [['bucket', 'green'], ['spray', 'stone'], ['roll', 'char']] },
    { t: ['المطاعم والمقاهي', 'Restaurants & cafés'], d: ['تغليف الطلبات بهويتك، وأدوات التقديم التي يحتاجها التشغيل اليومي.', 'Branded takeaway packaging and the serving equipment daily service needs.'], pk: [P_('الأكواب الورقية', 'Paper cups'), P_('علب الطعام', 'Food boxes'), P_('أكياس المطاعم', 'Restaurant bags'), P_('حاويات الصلصات', 'Sauce containers')], hs: [P_('الأطباق وأدوات المائدة', 'Plates & cutlery'), P_('الأكواب الزجاجية', 'Glassware')], v: [['cup', 'paperG'], ['foodbox', 'kraft'], ['bag', 'kraftG']] },
    { t: ['المحامص', 'Roasteries'], d: ['أكياس البن بالصمامات والطباعة، وأكواب تحمل اسم المحمصة.', 'Printed valve bags for beans, and cups that carry the roastery name.'], pk: [P_('أكياس البن', 'Coffee bags'), P_('أكياس الصمامات', 'Valve bags'), P_('أكواب القهوة', 'Coffee cups'), P_('صناديق الشحن', 'Shipping boxes')], hs: [], v: [['pouch', 'greenG'], ['pouch', 'kraftG'], ['cup', 'char']] },
    { t: ['مصانع الأغذية', 'Food factories'], d: ['عبوات المنتج ومواد التعبئة لخطوط الإنتاج والمستودعات.', 'Product packaging and packing materials for production lines and warehouses.'], pk: [P_('عبوات الأغذية', 'Food packaging'), P_('صناديق الشحن', 'Shipping boxes'), P_('لفائف التغليف', 'Wrap rolls'), P_('الملصقات', 'Labels')], hs: [P_('مستلزمات النظافة', 'Cleaning supplies')], v: [['foodbox', 'kraft'], ['mailer', 'kraft'], ['roll', 'film']] },
    { t: ['شركات العطور والتجميل', 'Perfume & cosmetics companies'], d: ['زجاجات وعبوات وصناديق فاخرة تُطوَّر حول هوية المنتج.', 'Bottles, containers and luxury boxes developed around the product identity.'], pk: [P_('زجاجات العطور', 'Perfume bottles'), P_('عبوات التجميل', 'Cosmetic containers'), P_('الصناديق الفاخرة', 'Luxury boxes'), P_('أكياس التسوق', 'Shopping bags')], hs: [], v: [['perfume', 'amber'], ['jar', 'whiteG'], ['box', 'greenG']] },
    { t: ['المتاجر والعلامات التجارية', 'Retailers & brands'], d: ['أكياس وصناديق وتغليف يعكس العلامة في المتجر وخارجه.', 'Bags, boxes and packaging that carry the brand in store and beyond.'], pk: [P_('أكياس التسوق', 'Shopping bags'), P_('صناديق الهدايا', 'Gift boxes'), P_('الملصقات', 'Labels')], hs: [P_('الهدايا المؤسسية', 'Corporate gifts')], v: [['bag', 'charG'], ['box', 'beigeG'], ['bag', 'kraftG']] },
    { t: ['شركات التجارة الإلكترونية', 'E-commerce companies'], d: ['تغليف شحن يحمي الطلب ويصل إلى العميل بهوية واضحة.', 'Shipping packaging that protects the order and arrives with a clear identity.'], pk: [P_('صناديق الشحن', 'Shipping boxes'), P_('الأكياس البريدية', 'Mailer bags'), P_('ملصقات الباركود', 'Barcode labels'), P_('الأشرطة ومواد الحماية', 'Tapes & protection')], hs: [], v: [['mailer', 'kraft'], ['pouch', 'charG'], ['tape', 'kraft']] },
    { t: ['المستوردون والموزعون', 'Importers & distributors'], d: ['البحث عن مصانع ومقارنة المواصفات وتنسيق الطلبات بالجملة.', 'Sourcing factories, comparing specifications and coordinating bulk orders.'], pk: [P_('منتجات تغليف بالجملة', 'Bulk packaging products'), P_('تغليف بعلامتك الخاصة', 'Private-label packaging')], hs: [P_('منتجات ضيافة بالجملة', 'Bulk hospitality products')], v: [['mailer', 'kraft'], ['roll', 'film'], ['box', 'whiteG']] },
    { t: ['شركات تنظيم الفعاليات والضيافة', 'Events & hospitality companies'], d: ['مستلزمات الضيافة والتقديم والهدايا لكل فعالية بكمياتها.', 'Hospitality, serving and gift supplies sized to each event.'], pk: [P_('أكياس وصناديق الهدايا', 'Gift bags & boxes'), P_('الأكواب الورقية', 'Paper cups')], hs: [P_('صواني التقديم', 'Serving trays'), P_('الأكواب الزجاجية', 'Glassware'), P_('مستلزمات البوفيهات', 'Buffet equipment')], v: [['tray', 'char'], ['glass', 'film'], ['bag', 'greenG']] }
  ];

  const SVC = [
    [['البحث عن المصانع والموردين', 'Finding factories & suppliers'], ['نبحث عن جهات تصنيع وتوريد تناسب المنتج والكمية والجودة المطلوبة.', 'We look for manufacturers and suppliers that fit the product, quantity and quality you need.'], 'factory'],
    [['تطوير المنتجات والتصنيع المخصص', 'Product development & custom manufacturing'], ['ننقل فكرتك ومواصفاتك إلى المصنع ونتابع تحويلها إلى منتج.', 'We take your idea and specs to the factory and follow them into a product.'], 'sample'],
    [['مقارنة الأسعار والمواصفات', 'Comparing prices & specifications'], ['نضع الخيارات المتاحة جنبًا إلى جنب لتتخذ قرارك بوضوح.', 'We put the available options side by side so you can decide clearly.'], 'docs'],
    [['التفاوض التجاري', 'Commercial negotiation'], ['نتفاوض على الشروط والمواصفات والكميات بالنيابة عنك.', 'We negotiate terms, specifications and quantities on your behalf.'], 'docs'],
    [['تنسيق العينات', 'Sample coordination'], ['ننسق إرسال العينات ومراجعتها وتعديلها قبل الإنتاج.', 'We coordinate sending, reviewing and revising samples before production.'], 'sample'],
    [['تنسيق فحص الجودة', 'Quality inspection coordination'], ['ننسق فحص المنتجات وفق المواصفات المتفق عليها قبل الشحن.', 'We coordinate inspection against the agreed specifications before shipping.'], 'qc'],
    [['إدارة طلبات التصنيع', 'Managing production orders'], ['نتابع مراحل الطلب مع المصنع ونبقيك على اطلاع.', 'We follow each stage of the order with the factory and keep you informed.'], 'factory'],
    [['تنسيق الشحن والخدمات اللوجستية', 'Shipping & logistics coordination'], ['ننسق الشحن ووصول الطلب إلى وجهته.', 'We coordinate freight and the arrival of the order at its destination.'], 'ship'],
    [['التوريد بالجملة', 'Bulk supply'], ['كميات تجارية تناسب حجم عملك.', 'Commercial quantities that fit the size of your business.'], 'store'],
    [['التوريد الدوري للمنشآت', 'Recurring supply for facilities'], ['تخطيط طلبات متكررة حسب الاستهلاك.', 'Planning recurring orders around consumption.'], 'cycle']
  ];
  const SVC_ART = { factory: ['المصنع', 'Factory'], sample: ['العينة', 'Sample'], docs: ['المواصفات والعروض', 'Specs & offers'], qc: ['فحص الجودة', 'Quality check'], ship: ['الشحن', 'Shipping'], store: ['المستودع', 'Warehouse'], cycle: ['التوريد الدوري', 'Recurring supply'] };

  const GCC = [
    { id: 'sa', t: ['السعودية', 'Saudi Arabia'], x: 620, y: 219, lx: -3, ly: 6, a: 'end' },
    { id: 'kw', t: ['الكويت', 'Kuwait'], x: 634.5, y: 200.5, lx: -3, ly: -2, a: 'end' },
    { id: 'bh', t: ['البحرين', 'Bahrain'], x: 637.5, y: 210.6, lx: -3, ly: 0, a: 'end' },
    { id: 'qa', t: ['قطر', 'Qatar'], x: 639.3, y: 215.4, lx: -1, ly: 6, a: 'end' },
    { id: 'ae', t: ['الإمارات', 'UAE'], x: 651.5, y: 217.6, lx: 3, ly: -2.5, a: 'start' },
    { id: 'om', t: ['عُمان', 'Oman'], x: 659, y: 225, lx: 3, ly: 2, a: 'start' }
  ];

  const HOW = [
    [['شاركنا احتياجاتك', 'Share your needs'], ['نحدد المنتجات والكميات والمواصفات المطلوبة.', 'We define the products, quantities and specifications required.']],
    [['البحث والتقييم', 'Research & evaluation'], ['نبحث عن خيارات التصنيع والتوريد المناسبة.', 'We search for suitable manufacturing and supply options.']],
    [['عرض السعر', 'Quotation'], ['نقدم عرضًا يوضح المواصفات والتكاليف والشروط.', 'We present an offer setting out specifications, costs and terms.']],
    [['العينة والاعتماد', 'Sample & approval'], ['ننسق تطوير العينة ومراجعتها قبل الإنتاج.', 'We coordinate developing and reviewing the sample before production.']],
    [['التصنيع والفحص', 'Production & inspection'], ['نتابع تنفيذ الطلب وفق المواصفات المتفق عليها.', 'We follow the order through production to the agreed specifications.']],
    [['الشحن والتوريد', 'Shipping & delivery'], ['ننسق وصول الطلب وإمكانية إعادة التوريد.', 'We coordinate delivery and the option to reorder.']]
  ];

  const CYC = [
    [['توريد لمرة واحدة', 'One-time supply'], ['طلب محدد بكمياته ومواصفاته، من البداية حتى الوصول.', 'A defined order with its quantities and specs, from start to arrival.']],
    [['توريد دوري حسب الاستهلاك', 'Recurring supply by consumption'], ['خطة طلبات متكررة تتابع معدل استهلاك منشأتك.', "A recurring order plan that follows your facility's consumption."]],
    [['توريد مخصص للمشاريع والافتتاحات', 'Project & opening supply'], ['تجهيز منشأة جديدة أو مشروع قائم بقائمة متكاملة.', 'Fitting out a new facility or ongoing project from a complete list.']]
  ];

  const WHY = [
    [['حلول متعددة ضمن جهة تواصل واحدة', 'Many solutions, one point of contact'], ['التغليف والتوريد الفندقي والمؤسسي في محادثة واحدة.', 'Packaging, hospitality and corporate supply in one conversation.']],
    [['إمكانية تخصيص المنتجات', 'Customisable products'], ['الخامة والمقاس واللون والشعار والتشطيب حسب علامتك.', 'Material, size, colour, logo and finish to suit your brand.']],
    [['البحث عن خيارات تصنيع مناسبة', 'Finding suitable manufacturing'], ['نبحث عن الجهة الأنسب لكل منتج بدل الاكتفاء بخيار واحد.', 'We look for the best fit for each product rather than settling for one option.']],
    [['وضوح المواصفات والتكاليف', 'Clear specifications & costs'], ['عرض السعر يوضح ما ستحصل عليه وشروطه قبل أي التزام.', 'The quotation shows what you get and on what terms before any commitment.']],
    [['تنسيق العينات قبل الإنتاج', 'Samples before production'], ['ترى المنتج وتعتمده قبل بدء التصنيع.', 'You see and approve the product before manufacturing begins.']],
    [['دعم احتياجات التوريد المتكرر', 'Support for recurring supply'], ['تخطيط الطلبات القادمة بدل البدء من الصفر كل مرة.', 'Planning the next orders instead of starting from scratch each time.']],
    [['حلول مخصصة لطبيعة كل منشأة', 'Solutions shaped to each facility'], ['الفندق غير المكتب، والمحمصة غير المصنع، ونتعامل مع كل منها كما هو.', 'A hotel is not an office and a roastery is not a factory; we treat each as it is.']]
  ];

  const FAQ = [
    [['هل يمكن تصنيع المنتجات بشعار شركتي؟', 'Can products be made with my company logo?'], ['نعم، معظم المنتجات قابلة للتخصيص بالشعار والألوان، وتختلف طرق التخصيص المتاحة (طباعة، تطريز، نسج، بارز) حسب المنتج والخامة والمصنع.', 'Yes. Most products can carry your logo and colours. The available methods (printing, embroidery, weaving, embossing) depend on the product, material and factory.']],
    [['هل يمكن طلب عينات؟', 'Can I request samples?'], ['نعم، ننسق العينات قبل الإنتاج. تكلفة العينة ومدتها تعتمد على المنتج ونوع التخصيص، ونوضحها في عرض السعر.', 'Yes, we coordinate samples before production. Sample cost and timing depend on the product and customisation, and are set out in the quotation.']],
    [['ما الحد الأدنى للطلب؟', 'What is the minimum order?'], ['يختلف الحد الأدنى حسب المنتج والمصنع ونوع التخصيص. المنتجات المخصصة عادة تتطلب كميات أكبر من المنتجات الجاهزة، ونحدده لكل طلب.', 'It varies by product, factory and customisation. Custom products usually need larger quantities than stock items; we confirm it for each request.']],
    [['هل يمكن توريد منتجات غير معروضة؟', 'Can you supply products not shown here?'], ['نعم، أرسل لنا وصف المنتج أو صورته ومواصفاته، ونبحث عن خيارات تصنيع أو توريد مناسبة.', 'Yes. Send us a description or photo and specifications, and we will look for suitable manufacturing or supply options.']],
    [['هل توفرون تجهيزات افتتاح الفنادق؟', 'Do you supply hotel openings?'], ['نعم، يمكننا العمل على قائمة تجهيزات متكاملة لمشروع افتتاح، من مستلزمات الغرف إلى التشغيل، حسب نطاق المشروع.', 'Yes. We can work through a complete fit-out list for an opening, from room supplies to operations, according to the project scope.']],
    [['هل يمكن طلب توريد دوري؟', 'Can I arrange recurring supply?'], ['نعم، نساعدك في تخطيط طلبات متكررة حسب معدل الاستهلاك وحجم المنشأة.', 'Yes. We help plan recurring orders based on consumption and facility size.']],
    [['كم يستغرق التصنيع والشحن؟', 'How long do production and shipping take?'], ['تعتمد المدة على المنتج والكمية والتخصيص ومرحلة العينة وطريقة الشحن والوجهة، ونوضح الجدول المتوقع لكل طلب في عرض السعر.', 'It depends on the product, quantity, customisation, the sample stage, shipping method and destination. We set out the expected timeline for each request in the quotation.']],
    [['هل يمكن طلب أكثر من نوع منتج؟', 'Can I order several product types?'], ['نعم، يمكنك جمع منتجات من التغليف والتوريد والضيافة في طلب واحد، ونوضح لكل منتج مواصفاته وشروطه.', 'Yes. You can combine packaging and hospitality products in one request; each product gets its own specs and terms.']],
    [['ما الدول التي يمكن التوريد إليها؟', 'Which countries can you supply to?'], ['نستهدف دول الخليج: السعودية والإمارات وقطر والكويت والبحرين وعُمان. للوجهات الأخرى، شاركنا التفاصيل ونخبرك بما هو ممكن.', 'We target the Gulf states: Saudi Arabia, UAE, Qatar, Kuwait, Bahrain and Oman. For other destinations, share the details and we will tell you what is possible.']],
    [['كيف يتم تحديد الأسعار؟', 'How are prices set?'], ['السعر يعتمد على المنتج والخامة والكمية والتخصيص والمصنع وطريقة الشحن والوجهة، لذلك نقدم عرض سعر خاصًا بكل طلب بدل قائمة أسعار ثابتة.', 'Price depends on product, material, quantity, customisation, factory, shipping method and destination, so we quote each request individually rather than publishing a fixed price list.']]
  ];

  const FORM = {
    name: ['الاسم', 'Name'], company: ['اسم الشركة', 'Company name'], country: ['الدولة', 'Country'],
    email: ['البريد الإلكتروني', 'Email'], phone: ['رقم الهاتف', 'Phone number'], phoneHint: ['مع رمز الدولة، مثل ‎+966', 'With country code, e.g. +966'],
    facility: ['نوع المنشأة', 'Facility type'], choose: ['اختر', 'Select'],
    sector: ['القطاع المطلوب', 'Area of supply'], sPack: ['التغليف', 'Packaging'], sHosp: ['التوريد والضيافة', 'Hospitality supply'], sBoth: ['كلاهما', 'Both'],
    products: ['نوع المنتجات', 'Product types'], productsPh: ['مثال: أكواب ورقية، أكياس بن، مناشف…', 'e.g. paper cups, coffee bags, towels…'],
    qty: ['الكميات التقريبية', 'Approximate quantities'], qtyPh: ['مثال: 10,000 كوب شهريًا', 'e.g. 10,000 cups per month'],
    brand: ['هل تحتاج تخصيصًا بهويتك التجارية؟', 'Do you need branding on the products?'], yes: ['نعم', 'Yes'], no: ['لا', 'No'], unsure: ['لم أقرر بعد', 'Not sure yet'],
    desc: ['وصف الاحتياجات', 'Describe your needs'], descPh: ['المنتجات، المواصفات، المقاسات، موعد الحاجة، وأي تفاصيل تساعدنا.', 'Products, specifications, sizes, when you need them, and anything that helps.'],
    files: ['إرفاق صور أو ملفات المواصفات', 'Attach photos or specification files'], filesBtn: ['اختر الملفات', 'Choose files'],
    filesNote: ['نسجّل أسماء الملفات مع طلبك، ونطلبها منك مباشرة عند الرد لأن النموذج لا يرفع الملفات بعد.', 'We record the file names with your request and ask you for the files when we reply, as the form does not upload files yet.'],
    consent: ['أوافق على التواصل معي بخصوص هذا الطلب، وعلى سياسة الخصوصية.', 'I agree to be contacted about this request and to the privacy policy.'],
    submit: ['أرسل طلب التوريد', 'Send supply request'], sending: ['جارٍ الإرسال…', 'Sending…'],
    req: ['هذا الحقل مطلوب', 'This field is required'], badEmail: ['صيغة البريد الإلكتروني غير صحيحة', 'Please enter a valid email'], badPhone: ['أدخل رقمًا صحيحًا مع رمز الدولة', 'Enter a valid number with country code'], needConsent: ['نحتاج موافقتك للتواصل معك', 'We need your consent to contact you'],
    ok: ['وصل طلبك. سنراجعه ونتواصل معك على البريد الذي أدخلته.', 'Your request has arrived. We will review it and reply to the email you entered.'],
    bad: ['تعذّر إرسال الطلب. بياناتك ما زالت في النموذج، حاول مرة أخرى.', 'The request could not be sent. Your details are still in the form; please try again.'],
    off: ['النموذج غير مربوط بخدمة إرسال بعد، لذلك لم يُرسل شيء. بياناتك ما زالت في النموذج.', 'The form is not connected to a sending service yet, so nothing was sent. Your details are still in the form.'],
    other: ['أخرى', 'Other'], optional: ['اختياري', 'optional']
  };
  const COUNTRIES = [['السعودية', 'Saudi Arabia'], ['الإمارات', 'United Arab Emirates'], ['قطر', 'Qatar'], ['الكويت', 'Kuwait'], ['البحرين', 'Bahrain'], ['عُمان', 'Oman']];

  const PRIVACY = [
    [['ما الذي نجمعه', 'What we collect'], ['البيانات التي تكتبها في نموذج طلب عرض السعر فقط: الاسم، اسم الشركة، الدولة، البريد الإلكتروني، رقم الهاتف، تفاصيل الطلب، وأسماء الملفات التي تختارها. لا نستخدم ملفات تعريف ارتباط إعلانية في هذه الصفحة.', 'Only what you type into the quote form: name, company, country, email, phone, request details and the names of files you select. This page uses no advertising cookies.']],
    [['لماذا نجمعها', 'Why we collect it'], ['لدراسة طلبك وإعداد عرض السعر والتواصل معك بخصوصه.', 'To review your request, prepare a quotation and contact you about it.']],
    [['أين تُحفظ', 'Where it is kept'], ['تُرسل بيانات الطلب إلى بريدنا عبر خدمة إرسال نماذج، وقد تُحفظ في قاعدة بيانات محمية لا يصل إليها إلا فريقنا.', 'Request data is sent to our inbox through a form-delivery service and may be stored in a protected database that only our team can access.']],
    [['مشاركتها', 'Sharing'], ['لا نبيع بياناتك. قد نشارك مواصفات المنتج المطلوب مع المصانع والموردين لإعداد العرض، دون بيانات تواصلك إلا بموافقتك.', 'We do not sell your data. We may share the requested product specifications with factories and suppliers to prepare the offer, without your contact details unless you agree.']],
    [['حقوقك', 'Your rights'], ['يمكنك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها بالرد على أي رسالة منا.', 'You can ask to see, correct or delete your data by replying to any message from us.']]
  ];

  return { EN, UI, PACK, MAT, CUS, TRIO, HOSP, FAC, SECT, SVC, SVC_ART, GCC, HOW, CYC, WHY, FAQ, FORM, COUNTRIES, PRIVACY };
})();
