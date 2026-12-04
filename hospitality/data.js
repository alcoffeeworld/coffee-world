/* All texts of the hospitality landing page, Arabic first then English: [ar, en].
   Products and steps describe a proposed scope; align them with what the company actually supplies before publishing.
   No certifications, origins, ingredient claims, prices, lead times or payment percentages are stated anywhere. */
window.HD = (function () {
  'use strict';

  /* static texts referenced from index.html through data-t */
  const EN = {
    skip: 'Skip to content',
    'nav.home': 'Home', 'nav.spaces': 'Spaces', 'nav.details': 'Details', 'nav.scale': 'Supply', 'nav.how': 'How we work', 'nav.beyond': 'Beyond supply',
    'cta.share': 'Share your property’s needs', 'cta.explore': 'Explore our solutions', menu: 'Menu',
    'hero.t': 'Hospitality raised by its details, businesses grown by their potential.',
    'hero.lead': 'From the finest details of hospitality to the widest operating needs, we create integrated solutions that bring together product quality, operational efficiency and supply flexibility, to keep pace with your business’s ambitions and give every hospitality experience the character it deserves.',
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

  /* SECTION 03: the product set of each of the six spaces, in the same order as SPACES. Product names come from SPACES[i].p;
     here each gets one line on what it is for. Options describe choices only; nothing is claimed about performance. */
  const IDC = { k: 'idc', t: ['لون الهوية', 'Identity colour'], v: [['#303941', ['فحمي', 'Charcoal']], ['#F45124', ['برتقالي', 'Orange']], ['#76abae', ['أزرق مخضر', 'Teal']], ['#b08a5c', ['رملي', 'Sand']]] };
  const LOGO = { k: 'logo', t: ['الشعار', 'Logo'], v: [['print', ['طباعة', 'Printed']], ['emb', ['تطريز أو نقش', 'Embroidered or embossed']], ['none', ['بدون', 'None']]] };
  const PACK = { k: 'pack', t: ['لون التغليف', 'Packaging colour'], v: [['#fbf8f2', ['أبيض', 'White']], ['#e9dfcc', ['كريمي', 'Cream']], ['#c9a27a', ['كرافت', 'Kraft']], ['#3a454e', ['فحمي', 'Charcoal']]] };
  const DETAILS = [
    { k: 'rooms', items: [
        ['نعال للنزيل بخامة ولون يناسبان الغرفة', 'Guest slippers in a fabric and colour that suit the room'],
        ['علبة مناديل بتصميم يحمل هوية المنشأة', 'A tissue box carrying your identity'],
        ['كيس لجمع ملابس الغسيل من الغرفة', 'A bag for collecting laundry from the room'],
        ['طقم صغير للإصلاحات السريعة', 'A small kit for quick repairs'],
        ['أدوات بسيطة لتلميع الأحذية', 'Simple tools for shining shoes'],
        ['قلم ودفتر بشعار المنشأة على المكتب', 'A pen and pad with your logo on the desk']],
      opts: [{ k: 'fab', t: ['لون المنسوجات', 'Textile colour'], v: [['#f7f3ea', ['كريمي', 'Cream']], ['#ffffff', ['أبيض', 'White']], ['#d3e5e6', ['أزرق فاتح', 'Light blue']], ['#3a454e', ['فحمي', 'Charcoal']]] }, PACK, IDC, LOGO] },
    { k: 'care', items: [
        ['شامبو بالحجم والرائحة المختارين', 'Shampoo in the chosen size and scent'],
        ['بلسم من المجموعة نفسها', 'Conditioner from the same line'],
        ['جل استحمام بعائلة الرائحة نفسها', 'Shower gel in the same scent family'],
        ['كريم للجسم يكمل المجموعة', 'Body lotion that completes the line'],
        ['صابون مغلف بهوية المنشأة', 'Soap wrapped in your identity'],
        ['فرشاة ومعجون في علبة فردية', 'Brush and paste in a single pack'],
        ['أدوات حلاقة في علبة فردية', 'A shaving set in a single pack'],
        ['مشط للشعر', 'A hair comb'],
        ['مستلزمات نظافة شخصية في أكياس فردية', 'Hygiene items in single sachets']],
      opts: [{ k: 'scent', t: ['عائلة الرائحة', 'Scent family'], v: [['citrus', ['حمضية', 'Citrus']], ['floral', ['زهرية', 'Floral']], ['wood', ['خشبية', 'Woody']], ['herb', ['عشبية', 'Herbal']]] },
        { k: 'fmt', t: ['طريقة الاستخدام', 'Format'], v: [['mini', ['عبوات فردية', 'Single-use minis']], ['pump', ['موزّعات بمضخة', 'Pump dispensers']]] }, PACK, IDC, LOGO],
      note: ['تُحدَّد التركيبات والمكونات وتُوثَّق مع كل طلب وفق المتطلبات المعتمدة', 'Formulas and ingredients are specified and documented with each order to the approved requirements'] },
    { k: 'welcome', items: [
        ['قهوة بالشكل الذي تختاره منشأتك', 'Coffee in the format your property chooses'],
        ['تشكيلة شاي للغرفة', 'A tea selection for the room'],
        ['كبسولات لآلات القهوة في الغرف', 'Capsules for in-room machines'],
        ['سكر ومحليات في أعواد فردية', 'Sugar and sweeteners in single sticks'],
        ['أكواب ومستلزمات تقديم المشروبات', 'Cups and serving accessories'],
        ['طقم ترحيب في علبة باسم المنشأة', 'A welcome kit in a box with your name'],
        ['مجموعة مختارة لضيوف كبار الشخصيات', 'A curated set for VIP guests']],
      opts: [{ k: 'lvl', t: ['مستوى الخدمة', 'Service level'], v: [['1', ['أساسي', 'Essential']], ['2', ['أعمال', 'Business']], ['3', ['كبار الشخصيات', 'VIP']]] },
        { k: 'tray', t: ['التقديم', 'Presentation'], v: [['wood', ['صينية خشبية', 'Wooden tray']], ['marble', ['رخام', 'Marble']], ['box', ['علبة هدية', 'Gift box']]] }, IDC, LOGO] },
    { k: 'linen', items: [
        ['طقم مناشف الحمام واليد والوجه', 'Bath, hand and face towels'],
        ['روب استحمام مطوي', 'A folded bathrobe'],
        ['شراشف وأغطية لحاف', 'Sheets and duvet covers'],
        ['وسائد وأغطيتها', 'Pillows and their cases'],
        ['واقٍ يغطي المرتبة', 'A cover for the mattress'],
        ['دفعات استبدال دورية للمنسوجات', 'Periodic replacement batches']],
      opts: [{ k: 'lin', t: ['اللون', 'Colour'], v: [['#ffffff', ['أبيض', 'White']], ['#f2ece0', ['عاجي', 'Ivory']], ['#d3e5e6', ['أزرق فاتح', 'Light blue']], ['#c9b8a0', ['رملي', 'Sand']]] },
        { k: 'bor', t: ['الحافة', 'Border'], v: [['plain', ['سادة', 'Plain']], ['stripe', ['مخططة', 'Striped']], ['dobby', ['منسوجة بنقش', 'Dobby']]] }, IDC, LOGO] },
    { k: 'apt', items: [
        ['أدوات المطبخ الأساسية للوحدة', 'Core kitchen items for the unit'],
        ['سائل وإسفنج غسل الأطباق', 'Dish liquid and sponges'],
        ['منظف الغسيل لاستخدام النزيل', 'Laundry detergent for guest use'],
        ['مناديل مطبخ وأدوات يومية', 'Kitchen rolls and everyday items'],
        ['طقم يجهّز الوحدة بين إقامة وأخرى', 'A kit that resets the unit between stays']],
      opts: [PACK, IDC, LOGO] },
    { k: 'ops', items: [
        ['منظفات للأسطح والأرضيات', 'Cleaners for surfaces and floors'],
        ['معقمات للاستخدام اليومي', 'Disinfectants for daily use'],
        ['قفازات لفريق التدبير', 'Gloves for the housekeeping team'],
        ['أكياس نفايات بمقاسات مختلفة', 'Waste bags in several sizes'],
        ['أقمشة تنظيف بألوان تميّز الاستخدام', 'Cleaning cloths, colour-coded by use'],
        ['معطرات جو للغرف والممرات', 'Air fresheners for rooms and corridors']],
      opts: [PACK, IDC],
      note: ['تُحدَّد مواصفات المنتجات ووثائقها مع كل طلب وفق المتطلبات المعتمدة', 'Product specifications and documents are set with each order to the approved requirements'] }
  ];
  const DETAIL_UI = { explode: ['فرد المجموعة', 'Spread the set'], assemble: ['تجميع', 'Gather'], reset: ['إعادة الزاوية', 'Reset view'], parts: ['منتجات هذه المساحة', 'What this space includes'], count: ['العديد من المنتجات بهوية منشأتك', 'Many products, carrying your identity'], hint: ['مرّر الماوس فوق المجموعة لتتوزع منتجاتها، واسحب لتدويرها بأي زاوية', 'Hover the set to spread its products; drag to turn it any way'], hintT: ['المس المجموعة واسحب لتدويرها', 'Touch and drag the set to turn it'] };

  /* SECTION 04: simulation. Rates are editable starting points, not operating standards. */
  /* BEYOND SUPPLY: how working with us develops the client's business. Wording describes what we look at and organise;
     it promises no financial result, saving or guarantee, and names no supplier or factory. */
  const BEYOND = {
    k: ['ما بعد التوريد', 'Beyond supply'],
    t: ['نرتقي بتفاصيل أعمالك، لنوسّع إمكاناتها.', 'We raise the details of your business, to widen what it can do.'],
    lead: ['ننظر إلى احتياجاتك من منظور أوسع؛ نبحث عن خيارات أفضل، ونطوّر المنتجات، وننظّم التوريد، ونبتكر حلولًا تواكب متطلبات التشغيل والنمو، لنمنح أعمالك قيمة تتجاوز حدود المنتج.', 'We look at your needs from a wider angle: we search for better options, develop products, organise supply and shape solutions that keep pace with operations and growth, so your business gains value beyond the product itself.'],
    intro: { k: ['نقطة البداية', 'Where we start'], s: ['الإمكانات غير المكتملة', 'Raw potential'], t: ['العناصر موجودة، لكنها غير مترابطة.', 'Everything is there, but nothing is connected.'], d: ['منتجات متفرقة، وعينات خامات، ومستندات شراء، ومنشأة تنتظر أن تعمل كل هذه التفاصيل معًا.', 'Scattered products, material samples, purchase documents, and a property waiting for all of it to work together.'] },
    steps: [
      { k: ['تميّز المنتج', 'Product excellence'], s: ['تطوير المنتجات', 'Product evolution'], t: ['من منتج مناسب، إلى منتج أفضل.', 'From a suitable product, to a better one.'], d: ['دراسة المنتجات الحالية، وتحسين المواصفات والخامات، واستكشاف البدائل والابتكارات التي تمنح أعمالك قيمة أكبر.', 'We study your current products, refine specifications and materials, and explore alternatives and innovations that give your business more value.'] },
      { k: ['القيمة التجارية', 'Commercial value'], s: ['التوازن بين الجودة والميزانية', 'Quality and budget in balance'], t: ['من تكلفة الشراء، إلى قيمة الاستثمار.', 'From purchase cost, to investment value.'], d: ['دراسة الكميات والتكاليف والمواصفات ومعدلات الاستخدام، للوصول إلى خيارات تحقق توازنًا أفضل بين الجودة والميزانية.', 'We study quantities, costs, specifications and usage rates to reach options with a better balance between quality and budget.'] },
      { k: ['بساطة التشغيل', 'Operational simplicity'], s: ['تنظيم المشتريات', 'Organised purchasing'], t: ['من احتياجات متفرقة، إلى تشغيل متكامل.', 'From scattered needs, to integrated operations.'], d: ['تنظيم المشتريات، وتوحيد المواصفات، وتجميع الاحتياجات، وتنسيق الطلبات بما يخفف التعقيدات التشغيلية.', 'We organise purchasing, unify specifications, group needs and coordinate orders to ease operational complexity.'] },
      { k: ['ابتكار المنتج', 'Product innovation'], s: ['من فكرة إلى منتج', 'From idea to product'], t: ['من فكرة في ذهنك، إلى منتج يحمل رؤيتك.', 'From an idea in your mind, to a product that carries your vision.'], d: ['تطوير المنتجات المخصصة، واستكشاف الخامات والتقنيات الجديدة، وتحويل متطلباتك إلى مواصفات قابلة للتنفيذ.', 'We develop custom products, explore new materials and techniques, and turn your requirements into specifications that can be made.'] },
      { k: ['مرونة التوريد', 'Supply resilience'], s: ['دورة التشغيل', 'The operating cycle'], t: ['من تلبية احتياجات اليوم، إلى الاستعداد للغد.', 'From meeting today’s needs, to being ready for tomorrow.'], d: ['التخطيط للاحتياجات المتجددة، ودراسة البدائل، وتنظيم التوريد بما يتناسب مع تغير الطلب والمواسم.', 'We plan recurring needs, study alternatives and organise supply around changing demand and seasons.'] },
      { k: ['تمكين الأعمال', 'Business enablement'], s: ['تطوير الفرص', 'New opportunities'], t: ['من إمكاناتك الحالية، إلى فرصك القادمة.', 'From your current potential, to your next opportunities.'], d: ['مواكبة توسع المنشآت والعلامات التجارية، وتطوير احتياجات المشاريع الجديدة، واستكشاف فرص المنتجات والأسواق.', 'We keep pace with expanding properties and brands, develop the needs of new projects, and explore product and market opportunities.'] }
    ],
    final: { s: ['اكتمال المنظومة', 'The complete system'], t: ['لأن تطوير أعمالك يبدأ من تطوير تفاصيلها.', 'Because developing your business starts with developing its details.'] },
    goal: {
      k: ['خطوتك القادمة', 'Your next move'], t: ['ما الخطوة القادمة لأعمالك؟', 'What is your business’s next move?'],
      hint: ['اختر هدفًا، وسنريك كيف نعمل عليه.', 'Pick a goal and we’ll show you how we work on it.'],
      cta: ['لنعمل على تطويرها معًا', 'Let’s develop it together'],
      items: [
        [['تحسين جودة منتجاتي', 'Improve my product quality'], ['دراسة المنتجات الحالية والمواصفات والخامات والبدائل المناسبة.', 'A study of current products, specifications, materials and suitable alternatives.'], 0, 'star'],
        [['تحسين كفاءة مشترياتي', 'Make my purchasing more efficient'], ['دراسة الكميات والتكاليف ومعدلات الاستخدام، للوصول إلى توازن أفضل بين الجودة والميزانية.', 'A study of quantities, costs and usage rates for a better balance between quality and budget.'], 1, 'calc'],
        [['تبسيط عمليات التوريد', 'Simplify my supply'], ['تجميع الاحتياجات وتوحيد المواصفات وتنسيق الطلبات في مسار واحد أوضح.', 'Grouping needs, unifying specifications and coordinating orders in one clearer path.'], 2, 'layers'],
        [['تطوير منتجات جديدة', 'Develop new products'], ['تحويل فكرتك إلى مواصفات قابلة للتنفيذ، مع استكشاف الخامات والتقنيات المناسبة.', 'Turning your idea into specifications that can be made, exploring suitable materials and techniques.'], 3, 'box'],
        [['تنظيم احتياجات التشغيل', 'Organise my operating needs'], ['التخطيط للاحتياجات المتجددة والموسمية، وتنظيم التوريد بما يناسب دورة التشغيل.', 'Planning recurring and seasonal needs, and organising supply around your operating cycle.'], 4, 'repeat'],
        [['التوسع في أعمالي', 'Expand my business'], ['مواكبة افتتاح منشآت أو فروع جديدة، وتطوير احتياجات المشاريع القادمة.', 'Keeping pace with new properties or branches, and developing the needs of upcoming projects.'], 5, 'expand']
      ]
    }
  };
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

  return { EN, SPACES, SPACE_UI, DETAILS, DETAIL_UI, BEYOND, SCALE, STEPS, FORM, PRIVACY };
})();
