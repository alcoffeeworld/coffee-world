/* All texts of the hospitality landing page, Arabic first then English: [ar, en].
   Products and steps describe a proposed scope; align them with what the company actually supplies before publishing.
   No certifications, origins, ingredient claims, prices, lead times or payment percentages are stated anywhere. */
window.HD = (function () {
  'use strict';

  /* static texts referenced from index.html through data-t */
  const EN = {
    skip: 'Skip to content',
    'nav.home': 'Home', 'nav.spaces': 'Spaces', 'nav.details': 'Details', 'nav.scale': 'Supply', 'nav.how': 'How we work',
    'cta.share': 'Share your property’s needs', 'cta.explore': 'Explore our solutions', menu: 'Menu',
    'hero.t': 'Hospitality, made of details.',
    'hero.lead': 'From the first welcome to the last detail of the stay, we supply the hospitality and operating essentials that keep pace with your property, reflect its identity and raise the experience of its guests.',
    'hero.tag': 'Complete fit-out. Considered details. Continuous supply.',
    'sp.t': 'Every space has its details.',
    'sp.lead': 'From rooms and suites to hospitality and back-of-house areas, we supply what your property needs across all its spaces.',
    'dt.t': 'Details that carry your identity, an experience that carries your character.',
    'dt.lead': 'We develop hospitality options to suit your property’s identity and service level, from materials and components to colours, scents, finishes and custom details.',
    'sc.t': 'From one room to thousands of details.',
    'sc.lead': 'Your needs change with occupancy, seasons and growth. We work with you to set quantities and organise supply around the size and rhythm of your operation.',
    'hw.t': 'Clear needs, smoother dealings.',
    'hw.lead': 'We coordinate your property’s needs with you, from choosing items and quantities to approving samples, agreeing terms, production and delivery.',
    'q.t': 'Let’s prepare your next guests’ experience.',
    'q.lead': 'Whether you are getting ready to open a new property or improving your guests’ experience and organising your operating needs, we work with you on solutions that keep pace with your business and ambitions.',
    'f.about': 'Hospitality and operating supplies for hotels, serviced apartments and residential operators.',
    'f.links': 'Sections', 'f.contact': 'Contact us', 'f.rights': 'All rights reserved', 'f.privacy': 'Privacy policy', 'p.t': 'Privacy policy'
  };

  /* SECTION 02: six spaces inside one building. p = products: [full name, short label for the scene] */
  const SPACES = [
    { k: '01 — GUEST ROOMS', t: ['الغرف والأجنحة', 'Rooms & suites'],
      d: ['مستلزمات النزيل اليومية في الغرفة والجناح، من الاستقبال حتى المغادرة، بمواصفات تناسب مستوى منشأتك.', 'The guest’s daily essentials in the room and suite, from arrival to check-out, specified to suit your property’s level.'],
      p: [['النعال الفندقية', 'Hotel slippers', 'النعال', 'Slippers'], ['المناديل', 'Tissues', 'المناديل', 'Tissues'], ['أكياس الغسيل', 'Laundry bags', 'كيس الغسيل', 'Laundry bag'], ['أطقم الخياطة', 'Sewing kits', 'طقم الخياطة', 'Sewing kit'], ['أدوات تلميع الأحذية', 'Shoe-shine kits', 'تلميع الأحذية', 'Shoe shine'], ['الأقلام والدفاتر', 'Pens & notepads', 'القلم والدفتر', 'Pen & pad']] },
    { k: '02 — PERSONAL CARE', t: ['العناية الشخصية والحمامات', 'Personal care & bathrooms'],
      d: ['مستلزمات العناية الشخصية والحمامات بأحجام وعبوات وروائح تُختار لتناسب هوية منشأتك وطابع ضيوفها.', 'Personal care and bathroom amenities in sizes, formats and scents chosen to suit your property and its guests.'],
      p: [['الشامبو', 'Shampoo', 'شامبو', 'Shampoo'], ['البلسم', 'Conditioner', 'بلسم', 'Conditioner'], ['جل الاستحمام', 'Shower gel', 'جل الاستحمام', 'Shower gel'], ['كريم الجسم', 'Body lotion', 'كريم الجسم', 'Lotion'], ['الصابون', 'Soap', 'صابون', 'Soap'], ['أطقم الأسنان', 'Dental kits', 'طقم الأسنان', 'Dental kit'], ['أطقم الحلاقة', 'Shaving kits', 'طقم الحلاقة', 'Shaving kit'], ['أمشاط الشعر', 'Combs', 'مشط', 'Comb'], ['المناديل الصحية ومستلزمات النظافة', 'Sanitary and hygiene items', '', '']] },
    { k: '03 — HOSPITALITY ESSENTIALS', t: ['الضيافة والترحيب', 'Hospitality & welcome'],
      d: ['ركن الضيافة في الغرفة ومناطق الاستقبال: مشروبات ومستلزمات تقديم وأطقم ترحيب تمنح الضيف انطباعًا أول مدروسًا.', 'The in-room hospitality corner and welcome areas: beverages, serving essentials and welcome sets for a considered first impression.'],
      p: [['القهوة', 'Coffee', 'قهوة', 'Coffee'], ['الشاي', 'Tea', 'شاي', 'Tea'], ['الكبسولات', 'Capsules', 'كبسولات', 'Capsules'], ['السكر والمحليات', 'Sugar & sweeteners', 'سكر', 'Sugar'], ['مستلزمات المشروبات', 'Beverage accessories', 'أكواب', 'Cups'], ['أطقم الترحيب', 'Welcome kits', 'طقم ترحيب', 'Welcome kit'], ['مجموعات ضيافة كبار الشخصيات', 'VIP amenity sets', '', '']] },
    { k: '04 — TEXTILES & LINEN', t: ['المنسوجات والمفروشات', 'Textiles & linen'],
      d: ['المناشف والأرواب ومفارش الأسرّة بخامات وأوزان وتشطيبات تُحدَّد وفق احتياجات التشغيل ومستوى الخدمة.', 'Towels, robes and bed linen in fabrics, weights and finishes specified for your operation and service level.'],
      p: [['المناشف', 'Towels', 'المناشف', 'Towels'], ['أرواب الاستحمام', 'Bathrobes', 'الروب', 'Robe'], ['أغطية الأسرّة', 'Bed sheets & duvet covers', 'الأغطية', 'Covers'], ['الوسائد وأغطيتها', 'Pillows & cases', 'الوسائد', 'Pillows'], ['واقيات المراتب', 'Mattress protectors', 'واقي المرتبة', 'Protector'], ['مستلزمات التجديد والاستبدال', 'Replacement & renewal items', '', '']] },
    { k: '05 — SERVICED APARTMENTS', t: ['الشقق والوحدات العقارية', 'Apartments & residential units'],
      d: ['مستلزمات الشقق الفندقية والوحدات العقارية التي تتجدد بين الحجوزات والإقامات، من المطبخ إلى أطقم التجهيز.', 'Supplies for serviced apartments and residential units that are renewed between bookings and stays, from the kitchen to turnover kits.'],
      p: [['مستلزمات المطابخ', 'Kitchen supplies', 'المطبخ', 'Kitchen'], ['مستلزمات غسل الأطباق', 'Dishwashing supplies', 'غسل الأطباق', 'Dishwashing'], ['مستلزمات الغسيل', 'Laundry supplies', 'الغسيل', 'Laundry'], ['أدوات الاستخدام اليومي', 'Everyday items', 'أدوات يومية', 'Everyday'], ['أطقم تجهيز الوحدات بين الإقامات', 'Turnover kits between stays', 'طقم التجهيز', 'Turnover kit']] },
    { k: '06 — HOUSEKEEPING & OPERATIONS', t: ['النظافة والتشغيل', 'Housekeeping & operations'],
      d: ['مستهلكات التدبير الفندقي والنظافة والتشغيل اليومي، بكميات تُنظَّم وفق الإشغال ودورة العمل.', 'Housekeeping, cleaning and daily operating consumables, in quantities planned around occupancy and your operating cycle.'],
      p: [['المنظفات', 'Cleaning products', 'المنظفات', 'Cleaners'], ['المعقمات', 'Disinfectants', 'المعقمات', 'Disinfectant'], ['القفازات', 'Gloves', 'القفازات', 'Gloves'], ['أكياس النفايات', 'Waste bags', 'أكياس النفايات', 'Waste bags'], ['أقمشة التنظيف', 'Cleaning cloths', 'أقمشة التنظيف', 'Cloths'], ['معطرات الجو', 'Air fresheners', 'المعطرات', 'Freshener']] }
  ];
  const SPACE_UI = { all: ['كل المنتجات في هذه المساحة', 'Everything in this space'], ask: ['أضف هذه الفئة إلى طلبك', 'Add this category to your request'], view: ['المبنى كاملًا', 'Whole building'] };

  /* SECTION 03: four products, each with its own options. Values only describe choices; nothing is claimed about performance. */
  const DETAILS = [
    { id: 'slip', t: ['النعال الفندقية', 'Hotel slippers'], s: ['الخامة، السماكة، النعل، الخياطة، المقاس والهوية', 'Material, thickness, sole, stitching, size and identity'],
      parts: [
        ['الوجه العلوي', 'Upper', 'الجزء الذي يحيط بالقدم، بخامة ولون يتماشيان مع هوية الغرفة', 'The part over the foot, in a fabric and colour that suit the room'],
        ['البطانة الداخلية', 'Insole fabric', 'السطح الذي تستقر عليه القدم مباشرة', 'The surface the foot rests on'],
        ['طبقة الإسفنج', 'Foam layer', 'تحدد سماكة النعل وإحساسه عند المشي', 'Sets the slipper’s thickness and feel underfoot'],
        ['النعل الخارجي', 'Outsole', 'الطبقة السفلية، بنقش يُختار حسب الاستخدام', 'The bottom layer, with a tread chosen for its use'],
        ['الخياطة المحيطة', 'Edge stitching', 'خياطة تجمع الطبقات على طول الحافة', 'Stitching that joins the layers along the edge'],
        ['التطريز', 'Embroidery', 'شعار المنشأة على الوجه العلوي، تطريزًا أو طباعة', 'Your logo on the upper, embroidered or printed']],
      opts: [
        { k: 'mat', t: ['الخامة', 'Material'], v: [['terry', ['قطن مخملي', 'Terry']], ['waffle', ['وافل', 'Waffle']], ['velour', ['مخمل ناعم', 'Velour']], ['linen', ['كتان', 'Linen']]] },
        { k: 'col', t: ['اللون', 'Colour'], v: [['#f7f3ea', ['كريمي', 'Cream']], ['#ffffff', ['أبيض', 'White']], ['#d3e5e6', ['أزرق هادئ', 'Calm blue']], ['#3a454e', ['فحمي', 'Charcoal']]] },
        { k: 'thk', t: ['السماكة', 'Thickness'], v: [['1', ['رفيعة', 'Slim']], ['2', ['متوسطة', 'Medium']], ['3', ['سميكة', 'Thick']]] },
        { k: 'sole', t: ['النعل', 'Sole'], v: [['dots', ['نقاط مانعة للانزلاق', 'Grip dots']], ['wave', ['نقش موجي', 'Wave tread']], ['flat', ['نعل أملس', 'Smooth']]] },
        { k: 'id', t: ['الهوية', 'Identity'], v: [['emb', ['تطريز الشعار', 'Embroidered logo']], ['print', ['طباعة', 'Print']], ['none', ['بدون', 'None']]] }
      ] },
    { id: 'towel', t: ['المناشف والمنسوجات', 'Towels & textiles'], s: ['نوع النسيج، الكثافة، الملمس، الامتصاص والتطريز', 'Weave, density, hand feel, absorbency and embroidery'],
      parts: [
        ['منشفة الحمام', 'Bath towel', 'القطعة الأكبر في الطقم', 'The largest piece in the set'],
        ['منشفة اليد', 'Hand towel', 'مقاس متوسط للمغسلة', 'A mid size for the basin'],
        ['منشفة الوجه', 'Face towel', 'مقاس صغير للوجه', 'A small size for the face'],
        ['الحافة المنسوجة', 'Woven border', 'حافة سادة أو مخططة أو منسوجة بنقش', 'A plain, striped or patterned woven edge'],
        ['حلقات النسيج', 'Pile loops', 'حلقات القطن التي تحدد الملمس والوزن', 'The loops that set the hand feel and weight'],
        ['التطريز', 'Embroidery', 'شعار أو حرف أول على طرف المنشفة', 'A logo or monogram on the towel’s edge']],
      opts: [
        { k: 'mat', t: ['نوع النسيج', 'Weave'], v: [['terry', ['حلقات قطنية', 'Loop terry']], ['waffle', ['وافل', 'Waffle']], ['jacq', ['جاكار', 'Jacquard']]] },
        { k: 'den', t: ['الكثافة', 'Density'], v: [['1', ['خفيفة', 'Light']], ['2', ['متوسطة', 'Medium']], ['3', ['عالية', 'Heavy']]] },
        { k: 'col', t: ['اللون', 'Colour'], v: [['#ffffff', ['أبيض', 'White']], ['#f2ece0', ['كريمي', 'Cream']], ['#d3e5e6', ['أزرق هادئ', 'Calm blue']], ['#c9b8a0', ['رملي', 'Sand']]] },
        { k: 'bor', t: ['الحافة', 'Border'], v: [['plain', ['سادة', 'Plain']], ['stripe', ['مخططة', 'Striped']], ['dobby', ['منسوجة بنقش', 'Dobby']]] },
        { k: 'id', t: ['التطريز', 'Embroidery'], v: [['emb', ['الشعار', 'Logo']], ['mono', ['حرف أول', 'Monogram']], ['none', ['بدون', 'None']]] }
      ] },
    { id: 'care', t: ['مستحضرات العناية', 'Personal care'], s: ['التركيبة، الرائحة، الحجم، الاستخدام والهوية', 'Formula, scent, size, format and identity'],
      parts: [
        ['الغطاء', 'Cap', 'يُغلق العبوة ويكمل مظهرها من الأعلى', 'Closes the bottle and finishes its top'],
        ['المضخة أو الفوهة', 'Pump or nozzle', 'مضخة للموزّعات، أو فوهة للعبوات الفردية', 'A pump for dispensers, or a nozzle for single-use minis'],
        ['العبوة', 'Bottle', 'جسم العبوة بالحجم المختار', 'The bottle body, in the chosen size'],
        ['التركيبة', 'Formula', 'التركيبة وعائلة الرائحة، تُحدَّد مع كل طلب', 'The formula and scent family, specified with each order'],
        ['ملصق الهوية', 'Identity label', 'ملصق يحمل هوية المنشأة بلونها', 'A label carrying your identity and colour']],
      note: ['تُحدَّد التركيبات والمكونات وتُوثَّق مع كل طلب وفق المتطلبات المعتمدة', 'Formulas and ingredients are specified and documented with each order to the approved requirements'],
      opts: [
        { k: 'scent', t: ['عائلة الرائحة', 'Scent family'], v: [['citrus', ['حمضية', 'Citrus']], ['floral', ['زهرية', 'Floral']], ['wood', ['خشبية', 'Woody']], ['herb', ['عشبية', 'Herbal']]] },
        { k: 'size', t: ['الحجم', 'Size'], v: [['1', ['صغير', 'Small']], ['2', ['متوسط', 'Medium']], ['3', ['كبير', 'Large']]] },
        { k: 'fmt', t: ['طريقة الاستخدام', 'Format'], v: [['mini', ['عبوات فردية', 'Single-use minis']], ['pump', ['موزّع بمضخة', 'Pump dispenser']]] },
        { k: 'lab', t: ['الهوية', 'Identity'], v: [['#303941', ['فحمي', 'Charcoal']], ['#f5f1e7', ['كريمي', 'Cream']], ['#F45124', ['برتقالي', 'Orange']]] }
      ] },
    { id: 'kit', t: ['أطقم الضيافة', 'Welcome kits'], s: ['اختيار المكونات، تنسيق المنتجات، مستوى الخدمة والتخصيص', 'Components, arrangement, service level and customisation'],
      parts: [
        ['الصينية أو العلبة', 'Tray or box', 'طريقة التقديم: صينية خشبية أو رخام أو علبة هدية', 'The presentation: wooden tray, marble or gift box'],
        ['القهوة', 'Coffee', 'قهوة بالشكل الذي تختاره منشأتك', 'Coffee in the format your property chooses'],
        ['الشاي', 'Tea', 'تشكيلة شاي للغرفة', 'A tea selection for the room'],
        ['الحلويات', 'Sweets', 'حلويات الضيافة في مستوى كبار الشخصيات', 'Welcome sweets, at VIP level'],
        ['الأكواب', 'Cups', 'أكواب تكمل ركن الضيافة من مستوى الأعمال', 'Cups that complete the corner, from Business level'],
        ['بطاقة الترحيب', 'Welcome card', 'بطاقة ترحيب باسم المنشأة ولونها', 'A welcome card in your property’s name and colour']],
      opts: [
        { k: 'lvl', t: ['مستوى الخدمة', 'Service level'], v: [['1', ['أساسي', 'Essential']], ['2', ['أعمال', 'Business']], ['3', ['كبار الشخصيات', 'VIP']]] },
        { k: 'tray', t: ['التقديم', 'Presentation'], v: [['wood', ['صينية خشبية', 'Wooden tray']], ['marble', ['رخام', 'Marble']], ['box', ['علبة هدية', 'Gift box']]] },
        { k: 'type', t: ['نوع المنشأة', 'Property type'], v: [['hotel', ['فندق', 'Hotel']], ['apt', ['شقق فندقية', 'Serviced apartments']], ['resort', ['منتجع', 'Resort']]] }
      ] }
  ];
  const DETAIL_UI = { explode: ['فتح المنتج', 'Take apart'], assemble: ['تجميع', 'Assemble'], reset: ['إعادة الزاوية', 'Reset view'], parts: ['مكونات المنتج', 'What it is made of'], hint: ['مرّر الماوس فوق المنتج ليتفكك، واسحب لتدويره بأي زاوية', 'Hover the product to take it apart; drag to turn it any way'], hintT: ['المس المنتج واسحب لتدويره', 'Touch and drag the product to turn it'], macro: ['تقريب الخامة', 'Material close-up'], macroOff: ['إغلاق التقريب', 'Close close-up'], ask: ['أريد هذا التخصيص', 'I want this customisation'], scent: ['الرائحة', 'Scent'] };

  /* SECTION 04: simulation. Rates are editable starting points, not operating standards. */
  const SCALE = {
    inputs: [
      { k: 'rooms', t: ['عدد الغرف أو الوحدات', 'Rooms or units'], min: 1, max: 1200, step: 1, v: 100 },
      { k: 'occ', t: ['نسبة الإشغال المتوقعة', 'Expected occupancy'], min: 10, max: 100, step: 1, v: 75, u: '%' },
      { k: 'los', t: ['متوسط الإقامة بالليالي', 'Average stay (nights)'], min: 1, max: 30, step: .5, v: 3 },
      { k: 'days', t: ['مدة التوريد بالأيام', 'Supply period (days)'], min: 7, max: 180, step: 1, v: 30 },
      { k: 'gpr', t: ['متوسط النزلاء لكل غرفة', 'Guests per room'], min: 1, max: 6, step: .1, v: 1.6 }
    ],
    out: { rn: ['ليالي الغرف المشغولة', 'Occupied room nights'], to: ['مرات التجهيز بين الإقامات تقديريًا', 'Estimated turnovers between stays'], gn: ['ليالي النزلاء', 'Guest nights'] },
    /* basis: rn = per occupied room night, gn = per guest night, to = per turnover, gs = per guest stay */
    rates: [
      { k: 'care', t: ['مستحضرات العناية (طقم)', 'Personal care (set)'], b: 'gn', v: 1 },
      { k: 'slip', t: ['النعال الفندقية (زوج)', 'Slippers (pair)'], b: 'gs', v: 1 },
      { k: 'dental', t: ['أطقم الأسنان', 'Dental kits'], b: 'gs', v: 1 },
      { k: 'bev', t: ['القهوة والشاي (حصة)', 'Coffee & tea (serving)'], b: 'rn', v: 2 },
      { k: 'tissue', t: ['المناديل (علبة)', 'Tissues (box)'], b: 'to', v: 1 },
      { k: 'waste', t: ['أكياس النفايات', 'Waste bags'], b: 'rn', v: 2 }
    ],
    basis: { rn: ['لكل ليلة غرفة', 'per room night'], gn: ['لكل ليلة نزيل', 'per guest night'], to: ['لكل تجهيز', 'per turnover'], gs: ['لكل إقامة نزيل', 'per guest stay'] },
    models: [
      { k: 'opening', t: ['تجهيز الافتتاحات', 'Opening fit-outs'], d: ['الاحتياجات الأولية للمشاريع والمنشآت الجديدة', 'Initial needs for new projects and properties'] },
      { k: 'periodic', t: ['التوريد الدوري', 'Periodic supply'], d: ['تجديد المستهلكات والاحتياجات التشغيلية', 'Replenishing consumables and operating needs'] },
      { k: 'seasonal', t: ['الاحتياجات الموسمية', 'Seasonal needs'], d: ['الاستعداد للمواسم وارتفاع الإشغال', 'Getting ready for seasons and higher occupancy'] },
      { k: 'expansion', t: ['التوسع والفروع', 'Expansion & branches'], d: ['تجهيز المنشآت والوحدات والمواقع الجديدة', 'Fitting out new properties, units and sites'] }
    ],
    ui: { title: ['محاكاة توضيحية', 'Illustrative simulation'], rate: ['المعدل', 'Rate'], est: ['التقدير', 'Estimate'], product: ['المنتج', 'Product'], note: ['محاكاة توضيحية للمدة المحددة، والمعدلات قابلة للتعديل حسب منشأتك، وليست توصية نهائية بكميات الشراء', 'An illustrative simulation for the chosen period. Rates are editable for your property and are not a final purchasing recommendation'], add: ['أضف النتائج إلى طلب عرض السعر', 'Add results to the quote request'], added: ['أُضيفت النتائج إلى الطلب', 'Results added to the request'], rates: ['تعديل معدلات الاستهلاك', 'Edit consumption rates'], one: ['غرفة واحدة', 'One room'], floor: ['طابق', 'A floor'], hotel: ['فندق متكامل', 'A full hotel'], group: ['مجموعة منشآت', 'A portfolio'] }
  };

  /* SECTION 05: one connected scene, six stations. No percentages, prices or terms. */
  const STEPS = [
    { t: ['تحديد الاحتياجات', 'Defining needs'], d: ['نوع المنشأة، عدد الغرف والوحدات، مستوى الخدمة، المنتجات والمواصفات والكميات', 'Property type, number of rooms and units, service level, products, specifications and quantities'],
      x: [['نوع المنشأة ومستوى الخدمة', 'Property type and service level'], ['عدد الغرف والوحدات', 'Rooms and units'], ['المنتجات المطلوبة', 'Products needed'], ['المواصفات والكميات', 'Specifications and quantities']] },
    { t: ['الكميات وعرض السعر', 'Quantities & quotation'], d: ['الحد الأدنى للطلب، سعر الوحدة، شرائح الكميات، وتكاليف التخصيص والعينات والتوريد', 'Minimum order, unit price, quantity tiers, and customisation, sample and supply costs'],
      x: [['الحد الأدنى للطلب', 'Minimum order quantity'], ['سعر الوحدة', 'Unit price'], ['شرائح الكميات', 'Quantity tiers'], ['تكاليف التخصيص والعينات', 'Customisation and sample costs'], ['تكاليف التوريد', 'Supply costs']] },
    { t: ['العينات والتخصيص', 'Samples & customisation'], d: ['تجهيز العينات، ومراجعة الخامات والمقاسات والروائح والألوان والهوية، ثم اعتماد التفاصيل', 'Preparing samples, reviewing materials, sizes, scents, colours and identity, then approving the details'],
      x: [['تجهيز العينات', 'Preparing samples'], ['الخامات والمقاسات', 'Materials and sizes'], ['الروائح والألوان', 'Scents and colours'], ['الهوية', 'Identity'], ['اعتماد التفاصيل', 'Approving details']] },
    { t: ['الاتفاق والدفع', 'Agreement & payment'], d: ['تأكيد الطلب، إصدار الفواتير، وتحديد عملة التعامل ووسيلة الدفع والدفعات وشروط التنفيذ والتسليم', 'Confirming the order, issuing invoices, and agreeing currency, payment method, instalments, and production and delivery terms'],
      x: [['تأكيد الطلب', 'Order confirmation'], ['إصدار الفواتير', 'Invoicing'], ['عملة التعامل ووسيلة الدفع', 'Currency and payment method'], ['الدفعات وفق الاتفاق', 'Instalments as agreed'], ['شروط التنفيذ والتسليم', 'Production and delivery terms']] },
    { t: ['التجهيز والتنفيذ', 'Preparation & production'], d: ['متابعة الطلب، التصنيع أو التجهيز، الفحص، ومراجعة الكميات قبل التوريد', 'Order follow-up, manufacturing or preparation, inspection, and checking quantities before supply'],
      x: [['متابعة الطلب', 'Order follow-up'], ['التصنيع أو التجهيز', 'Manufacturing or preparation'], ['الفحص', 'Inspection'], ['مراجعة الكميات', 'Quantity check'], ['التجهيز للتسليم', 'Ready for delivery']] },
    { t: ['الاستلام وإعادة التوريد', 'Delivery & replenishment'], d: ['مراجعة الطلب، متابعة الملاحظات، تجديد المستهلكات وتخطيط الطلبات الدورية', 'Reviewing the delivery, following up on feedback, replenishing consumables and planning regular orders'],
      x: [['مراجعة الطلب بعد الاستلام', 'Reviewing the delivery'], ['متابعة الملاحظات', 'Following up on feedback'], ['تجديد المستهلكات', 'Replenishing consumables'], ['تحديث الكميات', 'Updating quantities'], ['الطلبات الدورية', 'Regular orders']] }
  ];

  /* SECTION 06: form */
  const FORM = {
    s1: ['المنشأة', 'Property'], s2: ['الاحتياجات', 'Needs'], s3: ['التواصل', 'Contact'],
    next: ['التالي', 'Next'], back: ['السابق', 'Back'],
    facility: ['اسم المنشأة', 'Property name'], ftype: ['نوع المنشأة', 'Property type'], country: ['الدولة', 'Country'], city: ['المدينة', 'City'], rooms: ['عدد الغرف أو الوحدات', 'Rooms or units'],
    types: [['فندق', 'Hotel'], ['منتجع', 'Resort'], ['شقق فندقية', 'Serviced apartments'], ['وحدات سياحية', 'Holiday units'], ['مجمع سكني', 'Residential compound'], ['شركة إدارة عقارات وتشغيل', 'Property management / operator'], ['أخرى', 'Other']],
    cats: ['فئات المنتجات المطلوبة', 'Product categories needed'], qty: ['الكميات التقديرية', 'Estimated quantities'], qtyPh: ['مثال: 2,000 طقم عناية شهريًا', 'e.g. 2,000 care sets a month'],
    supply: ['نوع التوريد', 'Supply type'], supplyV: [['افتتاح', 'Opening'], ['طلب مستقل', 'One-off order'], ['دوري', 'Periodic'], ['موسمي', 'Seasonal'], ['توسع', 'Expansion']],
    custom: ['متطلبات التخصيص', 'Customisation requirements'], customPh: ['الشعار، الألوان، الروائح، الخامات…', 'Logo, colours, scents, materials…'], date: ['الموعد المستهدف', 'Target date'],
    files: ['إرفاق قائمة المنتجات أو ملف الاحتياجات', 'Attach a product list or needs file'], filesHint: ['نستلم أسماء الملفات الآن، ونطلبها منك عند الرد', 'We record file names now and ask you for them when we reply'], pick: ['اختر ملفات', 'Choose files'],
    name: ['الاسم', 'Name'], email: ['البريد الإلكتروني', 'Email'], phone: ['رقم التواصل', 'Phone'], phoneHint: ['مع رمز الدولة', 'With country code'], notes: ['ملاحظات إضافية', 'Additional notes'],
    calc: ['نتائج المحاكاة المرفقة', 'Attached simulation results'], calcX: ['إزالة', 'Remove'],
    consent: ['أوافق على استخدام بياناتي للتواصل معي بخصوص هذا الطلب', 'I agree to my details being used to contact me about this request'],
    submit: ['أرسل الطلب', 'Send request'], sending: ['جارٍ الإرسال…', 'Sending…'],
    req: ['هذا الحقل مطلوب', 'This field is required'], badEmail: ['اكتب بريدًا صحيحًا', 'Enter a valid email'], badPhone: ['اكتب رقمًا صحيحًا مع رمز الدولة', 'Enter a valid number with country code'], needConsent: ['نحتاج موافقتك للتواصل معك', 'We need your consent to contact you'], needCat: ['اختر فئة واحدة على الأقل', 'Choose at least one category'],
    ok: ['وصل طلبك، وسنتواصل معك قريبًا لمراجعة احتياجات منشأتك', 'Your request has arrived. We will contact you soon to go through your property’s needs'],
    bad: ['تعذّر إرسال الطلب الآن. حاول مرة أخرى بعد قليل', 'The request could not be sent right now. Please try again shortly'],
    off: ['استقبال الطلبات غير مفعّل بعد في إعدادات الموقع', 'Request delivery is not configured yet in the site settings'],
    choose: ['اختر', 'Choose'], direct: ['أو تواصل مباشرة', 'Or reach us directly'], whatsapp: ['واتساب', 'WhatsApp'], emailBtn: ['البريد', 'Email']
  };

  const PRIVACY = [
    [['ما الذي نجمعه', 'What we collect'], ['البيانات التي تكتبها في نموذج الطلب فقط: اسم المنشأة ونوعها وموقعها، عدد الغرف، الاحتياجات والكميات، الاسم والبريد ورقم التواصل، وأسماء الملفات التي تختارها. لا نستخدم ملفات تعريف ارتباط إعلانية', 'Only what you type in the request form: property name, type and location, number of rooms, needs and quantities, your name, email and phone, and the names of files you choose. We use no advertising cookies']],
    [['لماذا نجمعها', 'Why we collect it'], ['لدراسة طلبك وإعداد عرض السعر والتواصل معك بخصوصه', 'To review your request, prepare a quotation and contact you about it']],
    [['أين تُحفظ', 'Where it is kept'], ['تُحفظ بيانات الطلب في قاعدة بيانات محمية لا يصل إليها إلا فريقنا، وقد تُرسل إلى بريدنا عبر خدمة إرسال نماذج', 'Request data is stored in a protected database that only our team can access, and may be sent to our inbox through a form-delivery service']],
    [['حقوقك', 'Your rights'], ['يمكنك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها بالرد على أي رسالة منا', 'You can ask to see, correct or delete your data by replying to any message from us']]
  ];

  return { EN, SPACES, SPACE_UI, DETAILS, DETAIL_UI, SCALE, STEPS, FORM, PRIVACY };
})();
