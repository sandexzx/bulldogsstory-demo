/* Demo data for the BullDogsStory mockups.
   Photos: from the client's Telegram channel export. Product names, prices and stock are illustrative. */

// Base size chart (cm): back length, chest girth, neck girth. 12 sizes, as in her Chinese suppliers' grids.
const GRID = [
  { s: 'XS', back: 20, chest: 32, neck: 22 },
  { s: 'S', back: 25, chest: 37, neck: 26 },
  { s: 'M', back: 30, chest: 42, neck: 30 },
  { s: 'L', back: 35, chest: 47, neck: 34 },
  { s: 'XL', back: 40, chest: 53, neck: 38 },
  { s: '2XL', back: 45, chest: 59, neck: 42 },
  { s: '3XL', back: 50, chest: 65, neck: 46 },
  { s: '4XL', back: 55, chest: 71, neck: 50 },
  { s: '5XL', back: 60, chest: 77, neck: 54 },
  { s: '6XL', back: 65, chest: 83, neck: 58 },
  { s: '7XL', back: 70, chest: 89, neck: 62 },
  { s: '8XL', back: 75, chest: 96, neck: 66 },
];

// sizes('S','3XL', {M:1, XL:0}) -> slice of GRID with stock (default 3; 0 = sold out; 1 = last one)
function sizes(from, to, stock = {}) {
  const a = GRID.findIndex(g => g.s === from), b = GRID.findIndex(g => g.s === to);
  return GRID.slice(a, b + 1).map(g => ({ ...g, stock: g.s in stock ? stock[g.s] : 3 }));
}

const IMG = 'img/';

const PRODUCTS = [
  {
    id: 'flowers', name: 'Жилетка «Цветы»', kicker: 'Family look', cat: 'family', tags: ['new', 'family', 'vest'],
    price: 2300, variants: [
      { id: 'set', label: 'Комплект: жилетка + свитшот хозяину', price: 4900 },
      { id: 'vest', label: 'Только жилетка', price: 2300 },
    ],
    status: 'in', promo: false,
    sizes: sizes('XS', '3XL', { M: 1, '3XL': 0 }),
    imgs: [
      { src: 'p-flowers.webp', kind: 'ai', pos: '38% 55%' },
      { src: 'r-flowers-chi2.webp', kind: 'real', pos: '50% 60%' },
      { src: 'r-flowers-chi.webp', kind: 'client', pos: '50% 45%', cap: 'Покупатель — чихуахуа в размере XS' },
    ],
    material: 'Мягкий флис, кант из трикотажа',
    desc: 'Family look для вас и вашего любимца! В комплект входит уютная жилетка для малыша и свитшот для хозяина. Создавайте стильные образы вместе!',
  },
  {
    id: 'teddy', name: 'Жилетка «Мишки»', kicker: 'Family look', cat: 'family', tags: ['new', 'family', 'vest'],
    price: 2300, variants: [
      { id: 'set', label: 'Комплект: жилетка + свитшот хозяину', price: 4900 },
      { id: 'vest', label: 'Только жилетка', price: 2300 },
    ],
    status: 'in', promo: false, sizes: sizes('S', '4XL', { S: 0 }),
    imgs: [{ src: 'p-teddy.webp', kind: 'ai', pos: '35% 60%' }],
    material: 'Флис «тедди»',
    desc: 'Тёплая жилетка с мишками — и такой же свитшот для хозяина. На прогулке вас точно заметят.',
  },
  {
    id: 'zigzag', name: 'Кофта «Зигзаг»', kicker: 'Вязаная кофта', cat: 'sweater', tags: ['promo'],
    price: 2100, status: 'in', promo: true, sizes: sizes('XS', '2XL', { XL: 1 }),
    imgs: [{ src: 'p-zigzag.webp', kind: 'ai', pos: '30% 55%' }],
    material: 'Акриловая пряжа, мягкая резинка',
    desc: 'Яркая вязаная кофта для прохладных дней. Не колется, легко надевается через голову.',
  },
  {
    id: 'paw', name: 'Жилет-пуховик «Лапка»', kicker: 'Утеплённый жилет', cat: 'vest', tags: ['promo', 'vest'],
    price: 2900, status: 'in', promo: true, sizes: sizes('S', '5XL'),
    imgs: [{ src: 'p-paw.webp', kind: 'ai', pos: '50% 55%' }],
    material: 'Плащёвка с водоотталкивающей пропиткой, синтепон',
    desc: 'Лёгкий тёплый жилет на кнопках. Отверстие под поводок на спинке.',
  },
  {
    id: 'n68', name: 'Жилет «68»', kicker: 'Спортивный жилет', cat: 'vest', tags: ['promo', 'vest', 'big'],
    price: 2400, status: 'in', promo: true, sizes: sizes('M', '6XL', { '6XL': 1 }),
    imgs: [{ src: 'p-68.webp', kind: 'ai', pos: '50% 50%' }],
    material: 'Софтшелл, флисовая подкладка',
    desc: 'Яркий спортивный жилет с неоновым номером — хорошо заметен в сумерках.',
  },
  {
    id: 'corduroy', name: 'Комбинезон «Мишка»', kicker: 'Вельветовый комбинезон', cat: 'jacket', tags: ['new'],
    price: 3600, status: 'in', promo: false, sizes: sizes('XS', 'XL', { M: 1, XS: 0 }),
    imgs: [{ src: 'p-corduroy.webp', kind: 'ai', pos: '50% 60%' }],
    material: 'Вельвет, хлопковая подкладка',
    desc: 'Нежный вельветовый комбинезон с мишкой на спинке. Для прогулок и для дома.',
  },
  {
    id: 'fjord', name: 'Жилет со шлейкой «Фьорд»', kicker: 'Жилет + шлейка', cat: 'vest', tags: ['vest'],
    price: 3200, status: 'in', promo: false, sizes: sizes('S', '3XL'),
    imgs: [{ src: 'p-fjord.webp', kind: 'ai', pos: '50% 60%' }],
    material: 'Плащёвка, встроенная шлейка с D-кольцом',
    desc: 'Жилет со встроенной шлейкой: пристёгиваете поводок прямо к жилету, грудь не пережимается.',
  },
  {
    id: 'college', name: 'Бомбер «Колледж»', kicker: 'Бомбер', cat: 'jacket', tags: ['sale'],
    price: 3400, old: 4200, status: 'in', promo: false, sizes: sizes('S', '4XL', { L: 1 }),
    imgs: [
      { src: 'p-college.webp', kind: 'ai', pos: '35% 50%' },
      { src: 'c-7.webp', kind: 'client', pos: '50% 55%' },
    ],
    material: 'Трикотаж, стёганая подкладка',
    desc: 'Бомбер в студенческом стиле с нашивками и полосатыми манжетами.',
  },
  {
    id: 'sherpa', name: 'Дублёнка «Шерпа»', kicker: 'Зимняя куртка · до 8XL', cat: 'jacket', tags: ['big', 'new'],
    price: 5900, status: 'in', promo: false, sizes: sizes('2XL', '8XL', { '8XL': 1 }),
    imgs: [{ src: 'p-sherpa.webp', kind: 'ai', pos: '50% 55%' }],
    material: 'Искусственная замша, мех шерпа',
    desc: 'Тёплая дублёнка для крупных хвостиков — «слоняшек» до 8XL. Воротник из шерпы, застёжка на липучках вдоль живота.',
  },
  {
    id: 'sherpa-wine', name: 'Дублёнка «Шерпа» бордо', kicker: 'Предзаказ · до 8XL', cat: 'jacket', tags: ['big', 'pre'],
    price: 4700, retail: 5900, status: 'pre', eta: 'в январе', promo: false, sizes: sizes('2XL', '8XL'),
    imgs: [{ src: 'p-sherpa-wine.webp', kind: 'ai', pos: '50% 55%' }],
    material: 'Искусственная замша, мех шерпа',
    desc: 'Бордовая версия нашей дублёнки. Собираем предзаказ на совместную закупку: цена ниже розницы, предоплата не нужна.',
  },
  {
    id: 'emerald', name: 'Куртка «Изумруд»', kicker: 'Куртка с капюшоном', cat: 'jacket', tags: [],
    price: 3900, status: 'in', promo: false, sizes: sizes('XS', '3XL'),
    imgs: [{ src: 'p-emerald.webp', kind: 'ai', pos: '45% 75%' }],
    material: 'Плащёвка, флисовая подкладка',
    desc: 'Куртка насыщенного изумрудного цвета со съёмным капюшоном.',
  },
  {
    id: 'snow', name: 'Куртка «Снежок»', kicker: 'Зимняя куртка', cat: 'jacket', tags: ['promo'],
    price: 3700, status: 'in', promo: true, sizes: sizes('S', '3XL', { '3XL': 0 }),
    imgs: [{ src: 'p-snow.webp', kind: 'ai', pos: '50% 60%' }],
    material: 'Плащёвка, утеплитель',
    desc: 'Тёплая куртка для снежных прогулок — с высоким воротом и светоотражающей полосой.',
  },
  {
    id: 'marshmallow', name: 'Пуховик «Зефир»', kicker: 'Пуховик', cat: 'jacket', tags: ['last'],
    price: 4200, status: 'in', promo: false, sizes: sizes('S', '2XL', { S: 0, M: 0, L: 0, XL: 1, '2XL': 0 }),
    imgs: [{ src: 'p-marshmallow.webp', kind: 'ai', pos: '50% 60%' }],
    material: 'Плащёвка, синтепух',
    desc: 'Нежно-розовый пуховик с мягким воротником. Остался последний — размер XL.',
  },
  // Toys (her own photos from the showroom)
  { id: 'octopus', name: 'Осьминог с пищалкой', kicker: 'Игрушка', cat: 'toy', tags: ['toy'], price: 550, status: 'in', promo: false,
    imgs: [{ src: 't-octopus.webp', kind: 'photo', pos: '50% 55%' }], desc: 'Шуршащие лапки и пищалка внутри. Прочный плюш с прострочкой.' },
  { id: 'dino', name: 'Динозавр плюшевый', kicker: 'Игрушка', cat: 'toy', tags: ['toy'], price: 650, status: 'in', promo: false,
    imgs: [{ src: 't-dino.webp', kind: 'photo', pos: '50% 50%' }], desc: 'Большой мягкий динозавр — для обнимашек и перетягиваний.' },
  { id: 'ball', name: 'Мяч-сота для лакомств', kicker: 'Игрушка', cat: 'toy', tags: ['toy'], price: 450, status: 'in', promo: false,
    imgs: [{ src: 't-ball.webp', kind: 'photo', pos: '50% 60%' }], desc: 'Резиновый мяч с отверстиями: спрячьте лакомство — и хвостик занят надолго.' },
  { id: 'monster', name: 'Монстрик', kicker: 'Игрушка', cat: 'toy', tags: ['toy'], price: 480, status: 'in', promo: false,
    imgs: [{ src: 't-monster.webp', kind: 'photo', pos: '50% 50%' }], desc: 'Весёлый плюшевый монстрик с пищалкой.' },
  { id: 'cow', name: 'Бурёнка с кольцом', kicker: 'Игрушка', cat: 'toy', tags: ['toy'], price: 520, status: 'in', promo: false,
    imgs: [{ src: 't-cow.webp', kind: 'photo', pos: '50% 45%' }], desc: 'Вельветовая бурёнка с резиновым кольцом для жевания.' },
  {
    id: 'box', name: 'Секрет-бокс', kicker: 'Набор игрушек', cat: 'box', tags: ['toy', 'box'], price: 1590, status: 'in', promo: false,
    variants: [
      { id: '5', label: '5 игрушек', price: 1590, worth: 2610 },
      { id: '7', label: '7 игрушек', price: 1990, worth: 2870 },
    ],
    imgs: [{ src: 'box-toys.webp', kind: 'photo', pos: '50% 50%' }],
    desc: 'Вы не выбираете игрушки по одной — просто выбираете размер бокса, а мы собираем его за вас. Какие именно попадутся — узнаете только после открытия!',
  },
];

const CATS = [
  { id: 'all', name: 'Все' },
  { id: 'family', name: 'Family look', img: 'p-teddy.webp', pos: '35% 60%' },
  { id: 'big', name: 'До 8XL', img: 'p-sherpa.webp', pos: '50% 55%' },
  { id: 'vest', name: 'Жилеты', img: 'p-fjord.webp', pos: '50% 60%' },
  { id: 'jacket', name: 'Куртки', img: 'p-emerald.webp', pos: '50% 70%' },
  { id: 'sweater', name: 'Кофты', img: 'p-zigzag.webp', pos: '30% 55%' },
  { id: 'toy', name: 'Игрушки', img: 't-octopus.webp', pos: '50% 55%' },
  { id: 'promo', name: 'Акция 1·2·4' },
  { id: 'pre', name: 'Предзаказ' },
];

// Captions are her own words from the channel posts with these photos.
const REVIEWS = [
  { img: 'r-flowers-chi.webp', text: 'Посмотрите на этого счастливого кроху!', pos: '50% 40%' },
  { img: 'c-2.webp', text: 'Идеальное сочетание цветов', pos: '50% 35%' },
  { img: 'c-3.webp', text: 'Довольный клиент! Милота!', pos: '50% 50%' },
  { img: 'c-4.webp', text: 'Большой мальчик тоже. Уже отправляем следующий заказ', pos: '50% 40%' },
  { img: 'c-6.webp', text: 'Официальное заявление: найдена вторая любимая булочка!', pos: '50% 40%' },
  { img: 'c-7.webp', text: 'В собаках может быть больше стиля, чем в людях…', pos: '50% 40%' },
  { img: 'c-8.webp', text: 'Малыши в восторге!', pos: '50% 40%' },
  { img: 'c-9.webp', text: 'Довольный клиент', pos: '50% 45%' },
];

const SHOP = {
  name: 'BullDogsStory',
  ru: 'История бульдогов',
  address: 'Белгород, ул. 5 Августа, 20',
  mapUrl: 'https://yandex.ru/maps/?text=' + encodeURIComponent('Белгород, улица 5 Августа, 20'),
  tg: 'https://t.me/NemtsevaAS',
  channel: 'https://t.me/BullDogsStoryCatalog',
  vk: 'https://vk.ru/bulldogsstory',
};

const DELIVERY = [
  { id: 'cdek', name: 'СДЭК, пункт выдачи', note: 'по всей России · 2–5 дней', price: 390 },
  { id: 'yandex', name: 'Яндекс Доставка', note: 'курьер до двери · 1–3 дня', price: 490 },
  { id: 'pickup', name: 'Самовывоз из шоурума', note: 'Белгород, ул. 5 Августа, 20 · можно примерить', price: 0 },
];

// Neutral demo labels: the real version shows the CDEK map for the city entered.
const PVZ = [
  'ПВЗ СДЭК № 1, центр — пн–вс 9:00–21:00',
  'ПВЗ СДЭК № 2 — пн–вс 10:00–22:00',
  'ПВЗ СДЭК № 3 — пн–сб 9:00–20:00',
];

const PROMO_CODES = { BULLDOGS10: 10 };
