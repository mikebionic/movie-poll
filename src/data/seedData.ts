import { AppState, Category, Criterion, MediaType, Movie, MovieCollection, MovieRating, UserProfile } from '../types';

export const SEED_USERS: UserProfile[] = [
  { id: 'u-alex', name: 'Alex', initials: 'AL', color: '#0A84FF' },
  { id: 'u-maria', name: 'Maria', initials: 'MR', color: '#FF375F' },
  { id: 'u-dmitry', name: 'Dmitry', initials: 'DM', color: '#5AC8FA' },
  { id: 'u-elena', name: 'Elena', initials: 'EL', color: '#BF5AF2' },
  { id: 'u-murad', name: 'Murad', initials: 'MU', color: '#30D158' },
];

export const SEED_CRITERIA: Criterion[] = [
  { id: 'crit-plot', name: 'Story & Plot', weight: 35 },
  { id: 'crit-vibe', name: 'Atmosphere & Visuals', weight: 25 },
  { id: 'crit-acting', name: 'Acting & Cast', weight: 20 },
  { id: 'crit-emotion', name: 'Impact & Rewatch', weight: 20 },
];

export const SEED_CATEGORIES: Category[] = [
  { id: 'cat-scifi', name: 'Sci-Fi & Mind-Bending', color: '#5AC8FA' },
  { id: 'cat-carrey', name: 'Jim Carrey', color: '#FFD60A' },
  { id: 'cat-girls', name: 'Friends Picks', color: '#FF375F' },
  { id: 'cat-murad', name: "Murad's Picks", color: '#30D158' },
  { id: 'cat-kinopoisk', name: 'Top Rated', color: '#FF9F0A' },
  { id: 'cat-romance', name: 'Romance & Drama', color: '#FF6482' },
  { id: 'cat-nextlevel', name: 'Next Level', color: '#BF5AF2' },
  { id: 'cat-blackmirror', name: 'Black Mirror', color: '#8E8E93' },
  { id: 'cat-comedy', name: 'Comedy', color: '#FFD60A' },
  { id: 'cat-thriller', name: 'Thriller & Crime', color: '#FF453A' },
  { id: 'cat-classic', name: 'Classics', color: '#5E5CE6' },
  { id: 'cat-nostalgia', name: 'Nostalgia', color: '#64D2FF' },
];

interface RawSeedMovie {
  id: string;
  title: string;
  originalTitle?: string;
  year?: number;
  posterUrl?: string;
  description: string;
  externalUrl?: string;
  mediaType?: MediaType;
  note?: string;
  categoryIds: string[];
  checked?: boolean; // Marked with ✓ in user's starter list
  qualityTier?: 'masterpiece' | 'great' | 'good' | 'cult';
}

const RAW_MOVIES: RawSeedMovie[] = [
  // Featured movies with real posters from user's attached list + main list
  {
    id: 'm-inception',
    title: 'Начало',
    originalTitle: 'Inception',
    year: 2010,
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_QL75_UX380_CR0,0,380,562_.jpg',
    externalUrl: 'https://www.imdb.com/title/tt1375666',
    description: 'Кобб — талантливый вор, лучший в опасном искусстве извлечения секретов из глубин подсознания во время сна. Новое задание требует обратного: внедрить идею.',
    categoryIds: ['cat-scifi', 'cat-kinopoisk'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-interstellar',
    title: 'Интерстеллар',
    originalTitle: 'Interstellar',
    year: 2014,
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BYzdjMDAxZGItMjI2My00ODA1LTlkNzItOWFjMDU5ZDJlYWY3XkEyXkFqcGc@._V1_QL75_UX380_CR0,0,380,562_.jpg',
    externalUrl: 'https://www.imdb.com/title/tt0816692',
    description: 'Когда засуха приводит человечество к продовольственному кризису, группа исследователей отправляется сквозь червоточину на поиски нового дома среди звёзд.',
    categoryIds: ['cat-scifi', 'cat-girls', 'cat-kinopoisk'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-dark-knight',
    title: 'Тёмный рыцарь',
    originalTitle: 'The Dark Knight',
    year: 2008,
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_QL75_UX380_CR0,0,380,562_.jpg',
    externalUrl: 'https://www.imdb.com/title/tt0468569',
    description: 'Бэтмен поднимает ставки в войне с криминалом Готэма, но город погружает в хаос гениальный анархист по прозвищу Джокер.',
    categoryIds: ['cat-kinopoisk', 'cat-thriller'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-arrival',
    title: 'Прибытие',
    originalTitle: 'Arrival',
    year: 2016,
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BMTExMzU0ODcxNDheQTJeQWpwZ15BbWU4MDE1OTI4MzAy._V1_QL75_UX380_CR0,16,380,562_.jpg',
    externalUrl: 'https://www.imdb.com/title/tt2543164',
    description: 'После появления двенадцати инопланетных кораблей лингвист Луиза Бэнкс пытается расшифровать их язык — и открывает иное восприятие времени.',
    categoryIds: ['cat-scifi', 'cat-nextlevel'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-blade-runner-2049',
    title: 'Бегущий по лезвию 2049',
    originalTitle: 'Blade Runner 2049',
    year: 2017,
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BNzA1Njg4NzYxOV5BMl5BanBnXkFtZTgwODk5NjU3MzI@._V1_QL75_UX380_CR0,0,380,562_.jpg',
    externalUrl: 'https://www.imdb.com/title/tt1856101',
    description: 'Офицер полиции Кей раскрывает давно похороненную тайну, способную разрушить остатки общества, и отправляется на поиски Рика Декарда.',
    categoryIds: ['cat-scifi', 'cat-kinopoisk', 'cat-nextlevel'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-matrix',
    title: 'Матрица (первые три части)',
    originalTitle: 'The Matrix Trilogy',
    year: 1999,
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BN2NmN2VhMTQtMDNiOS00NDlhLTliMjgtODE2ZTY0ODQyNDRhXkEyXkFqcGc@._V1_QL75_UX380_CR0,4,380,562_.jpg',
    externalUrl: 'https://www.imdb.com/title/tt0133093',
    description: 'Хакер Нео узнаёт, что привычный мир — компьютерная симуляция, созданная машинами, и присоединяется к сопротивлению.',
    categoryIds: ['cat-scifi', 'cat-kinopoisk', 'cat-nostalgia'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-eyes-wide-shut',
    title: 'С широко закрытыми глазами',
    originalTitle: 'Eyes Wide Shut',
    year: 1999,
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BZTQ0MmM5MDAtYmYyZS00MzlmLTlhZTAtZDJlZWY5ZTZkZjZmXkEyXkFqcGc@._V1_QL75_UY562_CR0,0,380,562_.jpg',
    externalUrl: 'https://www.imdb.com/title/tt0120663',
    description: 'Последний фильм Стэнли Кубрика: гипнотическая ночная одиссея врача по Нью-Йорку после неожиданного признания жены.',
    categoryIds: ['cat-nextlevel', 'cat-thriller'],
    checked: true,
    qualityTier: 'cult',
  },
  {
    id: 'm-kill-bill',
    title: 'Убить Билла',
    originalTitle: 'Kill Bill: Vol. 1',
    year: 2003,
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BZmMyYzJlZmYtY2I3NC00NjAyLTkyZWItZjdjZDI1YTYyYTEwXkEyXkFqcGc@._V1_QL75_UX380_CR0,4,380,562_.jpg',
    externalUrl: 'https://www.imdb.com/title/tt0266697',
    description: 'Придя в себя после четырёхлетней комы, бывшая наёмница по прозвищу Невеста составляет список мести отряду «Смертоносные гадюки».',
    categoryIds: ['cat-murad', 'cat-thriller'],
    qualityTier: 'great',
  },
  {
    id: 'm-tenet',
    title: 'Довод (Тенет)',
    originalTitle: 'Tenet',
    year: 2020,
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BNTIzNDIxMzktMzlkMi00MmUyLWFmMjQtZDgwMjBmOGJmNTI3XkEyXkFqcGc@._V1_QL75_UX380_CR0,0,380,562_.jpg',
    externalUrl: 'https://www.imdb.com/title/tt6723592',
    description: 'Секретный агент осваивает технологию инверсии времени, чтобы предотвратить катастрофу, угрожающую всему человечеству.',
    categoryIds: ['cat-scifi', 'cat-thriller'],
    qualityTier: 'great',
  },
  {
    id: 'm-prestige',
    title: 'Престиж',
    originalTitle: 'The Prestige',
    year: 2006,
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BM2Y0YmM5MWYtZTYzNi00ZjU5LTlmOGYtZDQ4ODQyMjAzNjQ2XkEyXkFqcGc@._V1_QL75_UX380_CR0,2,380,562_.jpg',
    externalUrl: 'https://www.imdb.com/title/tt0482571',
    description: 'Два иллюзиониста в Лондоне конца XIX века вступают в одержимое соперничество ради создания идеального фокуса.',
    categoryIds: ['cat-thriller', 'cat-classic'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-dune',
    title: 'Дюна',
    originalTitle: 'Dune',
    year: 2021,
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BNWIyNmU5MGYtZDZmNi00ZjAwLWJlYjgtZTc0ZGIxMDE4ZGYwXkEyXkFqcGc@._V1_QL75_UY562_CR1,0,380,562_.jpg',
    externalUrl: 'https://www.imdb.com/title/tt1160419',
    description: 'Наследник благородного дома Атрейдесов отправляется на самую опасную пустынную планету Вселенной — Арракис.',
    categoryIds: ['cat-scifi', 'cat-kinopoisk'],
    qualityTier: 'great',
  },
  {
    id: 'm-children-of-men',
    title: 'Дитя человеческое',
    originalTitle: 'Children of Men',
    year: 2006,
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BMDNkNmNiYzYtYWY0YS00NWEwLTgwMWUtYjM0M2E4Nzk3MzhmXkEyXkFqcGc@._V1_QL75_UY562_CR0,0,380,562_.jpg',
    externalUrl: 'https://www.imdb.com/title/tt0206634',
    description: '2027 год. Человечество поразило глобальное бесплодие, но бывший активист должен тайно вывезти к морю единственную беременную девушку.',
    categoryIds: ['cat-scifi', 'cat-nextlevel'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-fifth-element',
    title: 'Пятый элемент',
    originalTitle: 'The Fifth Element',
    year: 1997,
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BODU4ZTE5MWYtNmY2MC00NDkyLTk0NDgtNTk5YjgzMzc4NmQwXkEyXkFqcGc@._V1_QL75_UY562_CR6,0,380,562_.jpg',
    externalUrl: 'https://www.imdb.com/title/tt0119116',
    description: 'В XXIII веке нью-йоркский таксист Корбен Даллас случайно становится спасителем загадочной девушки, от которой зависит судьба Вселенной.',
    categoryIds: ['cat-scifi', 'cat-nostalgia'],
    qualityTier: 'great',
  },
  {
    id: 'm-clockwork-orange',
    title: 'Заводной апельсин',
    originalTitle: 'A Clockwork Orange',
    year: 1971,
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BMTY3MjM1Mzc4N15BMl5BanBnXkFtZTgwODM0NzAxMDE@._V1_QL75_UX380_CR0,0,380,562_.jpg',
    externalUrl: 'https://www.imdb.com/title/tt0066921',
    description: 'Культовая антиутопия Кубрика о свободе воли, насилии и экспериментальном государственном перевоспитании.',
    categoryIds: ['cat-nextlevel', 'cat-classic'],
    qualityTier: 'cult',
  },
  {
    id: 'm-minority-report',
    title: 'Особое мнение',
    originalTitle: 'Minority Report',
    year: 2002,
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BYTdmNzM3YzItZTRkYS00MTY5LTg4ZmItNjFmNTk2N2Q2NmNlXkEyXkFqcGc@._V1_QL75_UX380_CR0,4,380,562_.jpg',
    externalUrl: 'https://www.imdb.com/title/tt0181689',
    description: 'Отдел профилактики преступлений арестовывает убийц ещё до совершения злодеяния — пока система не предсказывает преступление самого шефа отдела.',
    categoryIds: ['cat-scifi', 'cat-thriller'],
    qualityTier: 'great',
  },
  {
    id: 'm-ghost-in-the-shell',
    title: 'Призрак в доспехах',
    originalTitle: 'Ghost in the Shell',
    year: 2017,
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BNzBkNjdjZTctNjdhOS00NmIyLTlkNjQtY2EwNGMwYmZjNTIxXkEyXkFqcGc@._V1_QL75_UX380_CR0,0,380,562_.jpg',
    externalUrl: 'https://www.imdb.com/title/tt1219827',
    description: 'Киборг-оперативник Майор возглавляет элитный 9-й отдел в борьбе с кибертерроризмом и пытается узнать правду о своём прошлом.',
    categoryIds: ['cat-scifi'],
    qualityTier: 'good',
  },
  {
    id: 'm-spiderman-bnd',
    title: 'Человек-паук: Новый день',
    originalTitle: 'Spider-Man: Brand New Day',
    year: 2026,
    posterUrl: 'https://image.tmdb.org/t/p/w342/bjiS5ipwxb9JFy3XRRN4OAilSeX.jpg',
    externalUrl: 'https://www.imdb.com/title/tt22084616',
    description: 'Новая глава истории Питера Паркера в мире, где никто больше не помнит, кто скрывается под маской Человека-паука.',
    categoryIds: ['cat-scifi', 'cat-kinopoisk'],
    qualityTier: 'good',
  },
  {
    id: 'm-dune-3',
    title: 'Дюна: Часть третья',
    originalTitle: 'Dune: Part Three',
    year: 2026,
    posterUrl: 'https://image.tmdb.org/t/p/w342/d43fvHQsIMa4kpyhKXw0haEJIvI.jpg',
    externalUrl: 'https://www.imdb.com/title/tt31378509',
    description: 'Завершение трилогии Дени Вильнёва по роману «Мессия Дюны» о цене власти и пророчества Пола Атрейдеса.',
    categoryIds: ['cat-scifi'],
    qualityTier: 'great',
  },
  {
    id: 'm-avengers-doomsday',
    title: 'Мстители: Судный день',
    originalTitle: 'Avengers: Doomsday',
    year: 2026,
    posterUrl: 'https://image.tmdb.org/t/p/w342/jzPwsojjFStf5lR5Nm07w2hH56G.jpg',
    externalUrl: 'https://www.imdb.com/title/tt21357150',
    description: 'Кроссовер киновселенной Marvel, в котором героям предстоит столкнуться с Доктором Думом.',
    categoryIds: ['cat-scifi'],
    qualityTier: 'good',
  },

  // Main starter list from prompt
  {
    id: 'm-dark',
    title: 'Тьма',
    originalTitle: 'Dark',
    year: 2017,
    mediaType: 'series',
    description: 'Исчезновение двух детей в маленьком немецком городке Винден вскрывает запутанные тайны четырёх семей и временные петли на протяжении поколений.',
    categoryIds: ['cat-scifi', 'cat-nextlevel', 'cat-thriller'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-polar-express',
    title: 'Полярный экспресс',
    originalTitle: 'The Polar Express',
    year: 2004,
    description: 'В канун Рождества мальчик, начавший сомневаться в чудесах, садится на волшебный поезд, идущий прямо на Северный полюс.',
    categoryIds: ['cat-nostalgia'],
    qualityTier: 'good',
  },
  {
    id: 'm-spider-man',
    title: 'Человек-паук',
    originalTitle: 'Spider-Man',
    year: 2002,
    description: 'Скромный школьник Питер Паркер после укуса генетически изменённого паука обретает сверхспособности и учится великой ответственности.',
    categoryIds: ['cat-nostalgia', 'cat-kinopoisk'],
    qualityTier: 'great',
  },
  {
    id: 'm-incendies',
    title: 'Пожары',
    originalTitle: 'Incendies',
    year: 2010,
    description: 'После смерти матери близнецы Жанна и Симон отправляются на Ближний Восток, чтобы вручить два письма и раскрыть ошеломляющую семейную тайну.',
    categoryIds: ['cat-classic', 'cat-nextlevel', 'cat-thriller'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-django',
    title: 'Джанго освобождённый',
    originalTitle: 'Django Unchained',
    year: 2012,
    description: 'Охотник за головами освобождает раба Джанго и помогает ему выследить жестокого плантатора, чтобы спасти жену.',
    categoryIds: ['cat-girls', 'cat-thriller', 'cat-kinopoisk'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-departed',
    title: 'Отступники',
    originalTitle: 'The Departed',
    year: 2006,
    description: 'Два выпускника полицейской академии оказываются по разные стороны баррикад: один — крот мафии в полиции, другой — агент под прикрытием у мафии.',
    note: 'Мартин Скорсезе',
    categoryIds: ['cat-thriller', 'cat-classic'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-goodfellas',
    title: 'Славные парни',
    originalTitle: 'Goodfellas',
    year: 1990,
    description: 'Эталонная гангстерская сага Мартина Скорсезе о взлёте и падении Генри Хилла в мире нью-йоркской мафии.',
    note: 'Мартин Скорсезе',
    categoryIds: ['cat-thriller', 'cat-classic'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-godfather',
    title: 'Крёстный отец (все части)',
    originalTitle: 'The Godfather',
    year: 1972,
    description: 'Эпическая история могущественной сицилийской семьи Корлеоне и превращения Майкла в безжалостного дона мафии.',
    categoryIds: ['cat-classic', 'cat-girls', 'cat-thriller'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-devils-advocate',
    title: 'Адвокат дьявола',
    originalTitle: "The Devil's Advocate",
    year: 1997,
    description: 'Блестящий молодой адвокат переезжает в Нью-Йорк по приглашению харизматичного главы крупной юридической фирмы, чьи амбиции выходят далеко за пределы закона.',
    categoryIds: ['cat-thriller', 'cat-classic'],
    qualityTier: 'great',
  },
  {
    id: 'm-scent-of-woman',
    title: 'Запах женщины',
    originalTitle: 'Scent of a Woman',
    year: 1992,
    description: 'Студент соглашается присмотреть на выходные за слепым отставным полковником Фрэнком Слэйдом — и поездка в Нью-Йорк меняет обоих.',
    categoryIds: ['cat-classic'],
    qualityTier: 'great',
  },
  {
    id: 'm-wild-robot',
    title: 'Дикий робот',
    originalTitle: 'The Wild Robot',
    year: 2024,
    description: 'Робот Роз попадает на необитаемый остров, учится выживать среди диких зверей и становится приёмной матерью маленькому гусёнку.',
    categoryIds: ['cat-scifi', 'cat-nostalgia'],
    qualityTier: 'great',
  },
  {
    id: 'm-flow-black-cat',
    title: 'Поток (про чёрного кота)',
    originalTitle: 'Flow',
    year: 2024,
    description: 'Оскароносный медитативный мультфильм без единого слова о чёрном коте, спасающемся от великого наводнения в одной лодке с другими животными.',
    note: 'Из заметки «Про черного кота??»',
    categoryIds: ['cat-nextlevel', 'cat-nostalgia'],
    qualityTier: 'great',
  },
  {
    id: 'm-dont-look-up',
    title: 'Не смотрите наверх',
    originalTitle: "Don't Look Up",
    year: 2021,
    description: 'Двое астрономов обнаруживают гигантскую комету, летящую к Земле, но медиа и политики предпочитают превратить апокалипсис в шоу.',
    categoryIds: ['cat-comedy', 'cat-scifi'],
    qualityTier: 'good',
  },
  {
    id: 'm-silence-lambs',
    title: 'Молчание ягнят',
    originalTitle: 'The Silence of the Lambs',
    year: 1991,
    description: 'Молодая курсантка ФБР Кларисса Старлинг обращается за помощью к блестящему психиатру-каннибалу Ганнибалу Лектеру, чтобы поймать серийного убийцу.',
    categoryIds: ['cat-thriller', 'cat-classic'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-oldboy',
    title: 'Олдбой (азиатский оригинал)',
    originalTitle: 'Oldboy',
    year: 2003,
    description: 'Мужчину без объяснений держат в частной тюрьме пятнадцать лет, а затем внезапно отпускают, давая пять дней на разгадку причины.',
    note: 'Культовый оригинал Пак Чхан Ука (по мотивам японской манги)',
    categoryIds: ['cat-thriller', 'cat-nextlevel'],
    qualityTier: 'masterpiece',
  },

  // С Джимом Керри
  {
    id: 'm-yes-man',
    title: 'Всегда говори «Да»',
    originalTitle: 'Yes Man',
    year: 2008,
    description: 'Замкнутый банковский служащий Карл решает в рамках тренинга отвечать «да» на любое предложение — и его жизнь переворачивается.',
    categoryIds: ['cat-carrey', 'cat-comedy'],
    qualityTier: 'good',
  },
  {
    id: 'm-bruce-almighty',
    title: 'Брюс Всемогущий',
    originalTitle: 'Bruce Almighty',
    year: 2003,
    description: 'Невезучий телерепортёр получает от Бога всемогущество на одну неделю, но быстро понимает, что управлять миром сложнее, чем кажется.',
    categoryIds: ['cat-carrey', 'cat-comedy', 'cat-nostalgia'],
    qualityTier: 'good',
  },
  {
    id: 'm-truman-show',
    title: 'Шоу Трумана',
    originalTitle: 'The Truman Show',
    year: 1998,
    description: 'Труман Бёрбанк даже не подозревает, что вся его жизнь с рождения транслируется в прямом эфире на весь мир внутри гигантской декорации.',
    categoryIds: ['cat-carrey', 'cat-classic', 'cat-scifi'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-eternal-sunshine',
    title: 'Вечное сияние чистого разума',
    originalTitle: 'Eternal Sunshine of the Spotless Mind',
    year: 2004,
    description: 'После болезненного расставания Джоэл решает стереть воспоминания о Клементине, но прямо во время процедуры осознаёт, как сильно её любит.',
    categoryIds: ['cat-carrey', 'cat-romance', 'cat-nextlevel'],
    checked: true,
    qualityTier: 'masterpiece',
  },

  // Сай-Фай, наука + Одержимость
  {
    id: 'm-jojo-rabbit',
    title: 'Кролик Джоджо',
    originalTitle: 'Jojo Rabbit',
    year: 2019,
    description: 'Тонкая сатирическая трагикомедия Тайки Вайтити о десятилетнем мальчике, чьё мировоззрение рушится, когда он узнаёт тайну своей матери.',
    categoryIds: ['cat-scifi', 'cat-comedy', 'cat-classic'],
    qualityTier: 'great',
  },
  {
    id: 'm-gladiator',
    title: 'Гладиатор',
    originalTitle: 'Gladiator',
    year: 2000,
    description: 'Преданный римский полководец Максимус становится рабом и выходит на арену Колизея, чтобы отомстить императору за гибель семьи.',
    note: 'Жестокость, испытание',
    categoryIds: ['cat-scifi', 'cat-classic', 'cat-kinopoisk'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-mr-nobody',
    title: 'Господин Никто',
    originalTitle: 'Mr. Nobody',
    year: 2009,
    description: 'Последний смертный на Земле вспоминает сразу несколько альтернативных версий своей жизни, развившихся из одного детского выбора на вокзале.',
    note: '4 реальности в одном',
    categoryIds: ['cat-scifi', 'cat-nextlevel'],
    qualityTier: 'great',
  },
  {
    id: 'm-whiplash',
    title: 'Одержимость',
    originalTitle: 'Whiplash',
    year: 2014,
    externalUrl: 'https://youtu.be/xGzJGgQeSDE?si=_A123VH9UFdSxiH5',
    description: 'Амбициозный джазовый барабанщик попадает в оркестр гениального, но беспощадного дирижёра Флетчера. Цена величия — кровь и нервы.',
    note: 'Музыкальная драма',
    categoryIds: ['cat-classic', 'cat-nextlevel'],
    qualityTier: 'masterpiece',
  },

  // Other from girls
  {
    id: 'm-gone-girl',
    title: 'Исчезнувшая',
    originalTitle: 'Gone Girl',
    year: 2014,
    description: 'В день пятой годовщины свадьбы бесследно исчезает жена Ника Данна, и все улики подозрительно точно указывают на него самого.',
    categoryIds: ['cat-girls', 'cat-thriller'],
    checked: true,
    qualityTier: 'great',
  },
  {
    id: 'm-taming-shrew',
    title: 'Укрощение строптивого',
    originalTitle: 'Il bisbetico domato',
    year: 1980,
    description: 'Харизматичный фермер-мизантроп Элия избегает женщин, пока в дождливую ночь на пороге его дома не появляется очаровательная Лиза.',
    categoryIds: ['cat-girls', 'cat-comedy', 'cat-nostalgia'],
    qualityTier: 'great',
  },
  {
    id: 'm-green-mile',
    title: 'Зелёная миля',
    originalTitle: 'The Green Mile',
    year: 1999,
    description: 'Надзиратель тюремного блока смертников сталкивается с необыкновенным заключённым Джоном Коффи, обладающим даром исцеления.',
    categoryIds: ['cat-girls', 'cat-classic', 'cat-kinopoisk'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-green-book',
    title: 'Зелёная книга',
    originalTitle: 'Green Book',
    year: 2018,
    description: 'Вышибала из Бронкса нанимается водителем к утончённому пианисту Дону Ширли в гастрольном туре по американскому Югу 1960-х.',
    categoryIds: ['cat-girls', 'cat-classic', 'cat-kinopoisk'],
    qualityTier: 'great',
  },
  {
    id: 'm-striped-pyjamas',
    title: 'Мальчик в полосатой пижаме',
    originalTitle: 'The Boy in the Striped Pyjamas',
    year: 2008,
    description: 'Трогательная и трагическая история дружбы двух восьмилетних мальчиков по разные стороны колючей проволоки во время Второй мировой.',
    categoryIds: ['cat-girls', 'cat-classic'],
    qualityTier: 'great',
  },
  {
    id: 'm-shawshank',
    title: 'Побег из Шоушенка',
    originalTitle: 'The Shawshank Redemption',
    year: 1994,
    description: 'Несправедливо осуждённый банкир Энди Дюфрейн за десятилетия в тюрьме сохраняет человечность, находит настоящего друга и готовит идеальный побег.',
    categoryIds: ['cat-girls', 'cat-classic', 'cat-kinopoisk'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-ghost-90',
    title: 'Привидение',
    originalTitle: 'Ghost',
    year: 1990,
    description: 'После трагической гибели Сэм остаётся на земле призраком, чтобы предупредить возлюбленную Молли о смертельной опасности.',
    note: 'Классика 90-х',
    categoryIds: ['cat-girls', 'cat-romance', 'cat-nostalgia'],
    qualityTier: 'great',
  },
  {
    id: 'm-shutter-island',
    title: 'Остров проклятых',
    originalTitle: 'Shutter Island',
    year: 2010,
    description: 'Двое судебных приставов прибывают на изолированный остров в клинику для душевнобольных преступников расследовать загадочное исчезновение пациентки.',
    categoryIds: ['cat-girls', 'cat-kinopoisk', 'cat-thriller'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-cure-wellness',
    title: 'Лекарство от здоровья',
    originalTitle: 'A Cure for Wellness',
    year: 2016,
    description: 'Молодой финансист едет в уединённый швейцарский спа-центр за директором компании и обнаруживает, что гости курорта никогда не уезжают.',
    categoryIds: ['cat-girls', 'cat-thriller'],
    qualityTier: 'good',
  },
  {
    id: 'm-interstate-60',
    title: 'Трасса 60',
    originalTitle: 'Interstate 60',
    year: 2002,
    description: 'Нил Оливер отправляется в путешествие по несуществующему на картах шоссе, встречая загадочных попутчиков и исполнителя желаний.',
    note: 'От Muhammed',
    categoryIds: ['cat-girls', 'cat-nextlevel', 'cat-nostalgia'],
    qualityTier: 'cult',
  },
  {
    id: 'm-sleepy-hollow',
    title: 'Сонная Лощина',
    originalTitle: 'Sleepy Hollow',
    year: 1999,
    description: 'Констебль Икабод Крейн расследует серию мистических убийств в туманном городке, где, по легендам, орудует Всадник без головы.',
    categoryIds: ['cat-girls', 'cat-thriller', 'cat-nostalgia'],
    qualityTier: 'great',
  },
  {
    id: 'm-life-is-beautiful',
    title: 'Жизнь прекрасна',
    originalTitle: 'La vita è bella',
    year: 1997,
    description: 'Неунывающий отец превращает пребывание в концлагере в придуманную игру, чтобы защитить маленького сына от ужасов реальности.',
    categoryIds: ['cat-girls', 'cat-classic'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-love-rosie',
    title: 'С любовью, Рози',
    originalTitle: 'Love, Rosie',
    year: 2014,
    description: 'Рози и Алекс дружат с детства, но обстоятельства, расстояния и несказанные слова годами испытывают их чувства.',
    categoryIds: ['cat-girls', 'cat-romance'],
    qualityTier: 'good',
  },
  {
    id: 'm-best-of-me',
    title: 'Лучшее во мне',
    originalTitle: 'The Best of Me',
    year: 2014,
    description: 'Два бывших возлюбленных встречаются спустя двадцать лет в родном городе на похоронах общего наставника.',
    categoryIds: ['cat-girls', 'cat-romance'],
    qualityTier: 'good',
  },
  {
    id: 'm-atonement',
    title: 'Искупление',
    originalTitle: 'Atonement',
    year: 2007,
    description: 'Одна детская ложь в жаркий летний день 1935 года навсегда разрушает судьбы влюблённых и требует искупления длиною в жизнь.',
    categoryIds: ['cat-girls', 'cat-romance', 'cat-classic'],
    qualityTier: 'great',
  },
  {
    id: 'm-day-owes-night',
    title: 'Это как день посреди ночи',
    originalTitle: 'Ce que le jour doit à la nuit',
    year: 2012,
    description: 'Эпическая история взросления и запретной любви на фоне Алжира 1930–1960-х годов.',
    categoryIds: ['cat-girls', 'cat-romance'],
    qualityTier: 'good',
  },
  {
    id: 'm-secret-scripture',
    title: 'Скрижали судьбы',
    originalTitle: 'The Secret Scripture',
    year: 2016,
    description: 'Пожилая пациентка ирландской лечебницы десятилетиями записывала дневник о трагической любви на полях Библии.',
    categoryIds: ['cat-girls', 'cat-romance'],
    qualityTier: 'good',
  },
  {
    id: 'm-500-days-summer',
    title: '500 дней лета',
    originalTitle: '(500) Days of Summer',
    year: 2009,
    description: 'Нелинейная история любви безнадёжного романтика Тома и девушки по имени Саммер, которая не верит в настоящую любовь.',
    categoryIds: ['cat-girls', 'cat-romance', 'cat-comedy'],
    qualityTier: 'great',
  },
  {
    id: 'm-story-of-us',
    title: 'История о нас',
    originalTitle: 'The Story of Us',
    year: 1999,
    description: 'Бен и Кэти прожили в браке пятнадцать лет и пытаются понять, можно ли вернуть прежнюю искру, пока дети отдыхают в лагере.',
    categoryIds: ['cat-girls', 'cat-romance'],
    qualityTier: 'good',
  },

  // Выбор Мурада
  {
    id: 'm-hacksaw-ridge',
    title: 'По соображениям совести',
    originalTitle: 'Hacksaw Ridge',
    year: 2016,
    description: 'Реальная история армейского медика Десмонда Досса, который отказался брать в руки оружие и спас 75 раненых солдат на Окинаве.',
    categoryIds: ['cat-murad', 'cat-classic'],
    checked: true,
    qualityTier: 'great',
  },
  {
    id: 'm-back-to-future',
    title: 'Назад в будущее',
    originalTitle: 'Back to the Future',
    year: 1985,
    description: 'Подросток Марти Макфлай на машине времени DeLorean попадает в 1955 год и должен сделать так, чтобы его родители влюбились друг в друга.',
    categoryIds: ['cat-murad', 'cat-scifi', 'cat-nostalgia'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-illusionist',
    title: 'Иллюзионист',
    originalTitle: 'The Illusionist',
    year: 2006,
    description: 'В Вене начала XX века таинственный фокусник Эйзенхайм использует своё искусство, чтобы вернуть возлюбленную, обручённую с кронпринцем.',
    categoryIds: ['cat-murad', 'cat-thriller'],
    qualityTier: 'great',
  },
  {
    id: 'm-american-psycho',
    title: 'Американский психопат',
    originalTitle: 'American Psycho',
    year: 2000,
    description: 'Днём Патрик Бэйтман — образцовый инвестбанкир с Уолл-стрит, одержимый визитками и уходом за собой, а ночью — пугающая сатира на общество потребления.',
    categoryIds: ['cat-murad', 'cat-thriller', 'cat-nextlevel'],
    qualityTier: 'cult',
  },
  {
    id: 'm-mib',
    title: 'Люди в чёрном',
    originalTitle: 'Men in Black',
    year: 1997,
    description: 'Тайное агентство контролирует инопланетян, живущих на Земле инкогнито. Ветеран Кей берёт в напарники дерзкого новичка Джея.',
    categoryIds: ['cat-murad', 'cat-scifi', 'cat-nostalgia'],
    qualityTier: 'great',
  },
  {
    id: 'm-mad-max',
    title: 'Безумный Макс: Дорога ярости',
    originalTitle: 'Mad Max: Fury Road',
    year: 2015,
    description: 'Безостановочная постапокалиптическая погоня через выжженную пустыню, где Макс и Фуриоса бросают вызов тирану Несмертному Джо.',
    categoryIds: ['cat-murad', 'cat-scifi'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-maleficent',
    title: 'Малефисента',
    originalTitle: 'Maleficent',
    year: 2014,
    description: 'Переосмысление классической диснеевской сказки глазами могущественной феи, предавшейся мести после жестокого предательства.',
    note: 'Дисней сказки',
    categoryIds: ['cat-murad', 'cat-nostalgia'],
    qualityTier: 'good',
  },
  {
    id: 'm-gentlemen',
    title: 'Джентльмены',
    originalTitle: 'The Gentlemen',
    year: 2019,
    description: 'Криминальная комедия Гая Ричи о том, как попытка продать прибыльную лондонскую империю запускает цепь хитроумных интриг.',
    categoryIds: ['cat-murad', 'cat-thriller', 'cat-comedy'],
    qualityTier: 'great',
  },
  {
    id: 'm-spy-kids',
    title: 'Дети шпионов',
    originalTitle: 'Spy Kids',
    year: 2001,
    description: 'Кармен и Джуни узнают, что их родители — легендарные суперагенты, и отправляются спасать их с помощью шпионских гаджетов.',
    categoryIds: ['cat-murad', 'cat-nostalgia'],
    qualityTier: 'good',
  },
  {
    id: 'm-ghostbusters',
    title: 'Охотники за привидениями (старые)',
    originalTitle: 'Ghostbusters',
    year: 1984,
    description: 'Четверо учёных-парапсихологов открывают в Нью-Йорке фирму по отлову призраков как раз перед пришествием древнего божества.',
    categoryIds: ['cat-murad', 'cat-comedy', 'cat-nostalgia'],
    qualityTier: 'great',
  },
  {
    id: 'm-sully',
    title: 'Чудо на Гудзоне',
    originalTitle: 'Sully',
    year: 2016,
    description: 'История капитана Чесли Салленбергера, посадившего аварийный лайнер со 155 пассажирами на ледяные воды реки Гудзон.',
    note: 'Рекомендую для полётов',
    categoryIds: ['cat-murad', 'cat-classic'],
    qualityTier: 'great',
  },

  // Из Кинопоиска
  {
    id: 'm-intouchables',
    title: '1+1',
    originalTitle: 'Intouchables',
    year: 2011,
    description: 'Тёплая французская трагикомедия о неожиданной дружбе парализованного аристократа Филиппа и его жизнерадостного помощника Дрисса.',
    categoryIds: ['cat-kinopoisk', 'cat-comedy', 'cat-classic'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-lotr-rotk',
    title: 'Властелин колец: Возвращение короля',
    originalTitle: 'The Lord of the Rings: The Return of the King',
    year: 2003,
    description: 'Финальная битва за Средиземье: пока Арагорн ведёт войска к Чёрным вратам, Фродо и Сэм приближаются к Роковой горе.',
    categoryIds: ['cat-kinopoisk', 'cat-classic'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-lotr-fotr',
    title: 'Властелин колец: Братство Кольца',
    originalTitle: 'The Lord of the Rings: The Fellowship of the Ring',
    year: 2001,
    description: 'Хоббит Фродо Бэггинс и восемь спутников отправляются в опасное путешествие, чтобы уничтожить Кольцо Всевластия.',
    categoryIds: ['cat-kinopoisk', 'cat-classic', 'cat-nostalgia'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-wolf-wall-street',
    title: 'Волк с Уолл-стрит',
    originalTitle: 'The Wolf of Wall Street',
    year: 2013,
    description: 'Безумная история головокружительного богатства, афер и падения нью-йоркского брокера Джордана Белфорта.',
    categoryIds: ['cat-kinopoisk', 'cat-comedy', 'cat-thriller'],
    qualityTier: 'great',
  },
  {
    id: 'm-pirates',
    title: 'Пираты Карибского моря',
    originalTitle: 'Pirates of the Caribbean',
    year: 2003,
    description: 'Эксцентричный капитан Джек Воробей и кузнец Уилл Тёрнер пускаются в погоню за проклятым кораблём «Чёрная жемчужина».',
    categoryIds: ['cat-kinopoisk', 'cat-nostalgia'],
    qualityTier: 'great',
  },
  {
    id: 'm-avatar',
    title: 'Аватар',
    originalTitle: 'Avatar',
    year: 2009,
    description: 'Бывший морпех Джейк Салли участвует в программе «Аватар» на далёкой планете Пандора и оказывается перед сложнейшим выбором.',
    categoryIds: ['cat-kinopoisk', 'cat-scifi'],
    qualityTier: 'great',
  },
  {
    id: 'm-deadpool',
    title: 'Дэдпул',
    originalTitle: 'Deadpool',
    year: 2016,
    description: 'Болтливый наёмник Уэйд Уилсон обретает невероятную регенерацию и ломает четвёртую стену в поисках человека, искалечившего его жизнь.',
    categoryIds: ['cat-kinopoisk', 'cat-comedy'],
    qualityTier: 'great',
  },
  {
    id: 'm-batman-2022',
    title: 'Бэтмен',
    originalTitle: 'The Batman',
    year: 2022,
    description: 'Нуарный детектив о втором годе борьбы Брюса Уэйна с коррупцией Готэма и зловещими загадками Риддлера.',
    categoryIds: ['cat-kinopoisk', 'cat-thriller'],
    qualityTier: 'great',
  },
  {
    id: 'm-transformers',
    title: 'Трансформеры',
    originalTitle: 'Transformers',
    year: 2007,
    description: 'Обычный подросток покупает первую машину и внезапно оказывается в центре межгалактической войны Автоботов и Десептиконов.',
    categoryIds: ['cat-kinopoisk', 'cat-scifi', 'cat-nostalgia'],
    qualityTier: 'good',
  },

  // Мелодрама
  {
    id: 'm-50-first-dates',
    title: '50 первых поцелуев',
    originalTitle: '50 First Dates',
    year: 2004,
    description: 'Генри влюбляется в Люси, но каждое утро девушка теряет память о прошедшем дне — и ему приходится влюблять её в себя заново.',
    categoryIds: ['cat-romance', 'cat-comedy', 'cat-nostalgia'],
    checked: true,
    qualityTier: 'great',
  },
  {
    id: 'm-groundhog-day',
    title: 'День сурка',
    originalTitle: 'Groundhog Day',
    year: 1993,
    description: 'Циничный телеведущий застревает во временной петле 2 февраля в маленьком городке, пока не научится жить по-настоящему.',
    categoryIds: ['cat-romance', 'cat-comedy', 'cat-classic'],
    checked: true,
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-about-time',
    title: 'Бойфренд из будущего',
    originalTitle: 'About Time',
    year: 2013,
    description: 'В 21 год Тим узнаёт, что мужчины в его семье умеют путешествовать в собственное прошлое — и решает использовать дар ради любви и семьи.',
    categoryIds: ['cat-romance', 'cat-scifi'],
    checked: true,
    qualityTier: 'great',
  },
  {
    id: 'm-ruby-sparks',
    title: 'Руби Спаркс',
    originalTitle: 'Ruby Sparks',
    year: 2012,
    description: 'Молодой писатель в творческом кризисе придумывает идеальную девушку — и однажды утром она буквально оживает у него на кухне.',
    categoryIds: ['cat-romance', 'cat-nextlevel'],
    checked: true,
    qualityTier: 'great',
  },
  {
    id: 'm-begin-again',
    title: 'Хоть раз в жизни',
    originalTitle: 'Begin Again',
    year: 2013,
    description: 'Бывший музыкальный продюсер и талантливая певица случайно встречаются в баре и решают записать альбом прямо на улицах Нью-Йорка.',
    categoryIds: ['cat-romance'],
    checked: true,
    qualityTier: 'great',
  },
  {
    id: 'm-past-lives',
    title: 'Прошлые жизни',
    originalTitle: 'Past Lives',
    year: 2023,
    description: 'Тонкая, пронзительная драма Селин Сон о двух друзьях детства из Сеула, чьи пути вновь пересекаются в Нью-Йорке спустя двадцать лет.',
    categoryIds: ['cat-romance', 'cat-nextlevel'],
    checked: true,
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-love-noe',
    title: 'Любовь (Гаспар Ноэ)',
    originalTitle: 'Love',
    year: 2015,
    description: 'Откровенный и визуально гипнотический фильм Гаспара Ноэ о страсти, ревности и воспоминаниях о потерянной любви в Париже.',
    categoryIds: ['cat-romance', 'cat-nextlevel'],
    qualityTier: 'cult',
  },
  {
    id: 'm-i-origins',
    title: 'Я — начало',
    originalTitle: 'I Origins',
    year: 2014,
    description: 'Молекулярный биолог, изучающий эволюцию человеческого глаза, совершает открытие, ставящее под сомнение грань между наукой и верой.',
    categoryIds: ['cat-romance', 'cat-scifi', 'cat-nextlevel'],
    checked: true,
    qualityTier: 'great',
  },
  {
    id: 'm-forrest-gump',
    title: 'Форрест Гамп',
    originalTitle: 'Forrest Gump',
    year: 1994,
    description: 'Добродушный Форрест с открытым сердцем проходит сквозь ключевые события истории XX века, не теряя верности своей главной любви.',
    categoryIds: ['cat-romance', 'cat-classic', 'cat-kinopoisk'],
    checked: true,
    qualityTier: 'masterpiece',
  },

  // Next level
  {
    id: 'm-only-lovers',
    title: 'Выживут только любовники',
    originalTitle: 'Only Lovers Left Alive',
    year: 2013,
    description: 'Атмосферная ночная элегия Джима Джармуша о паре утончённых вампиров-интеллектуалов, живущих между Детройтом и Танжером.',
    categoryIds: ['cat-nextlevel', 'cat-romance'],
    checked: true,
    qualityTier: 'cult',
  },

  // Black Mirror episodes
  {
    id: 'm-bm-be-right-back',
    title: 'Чёрное зеркало: Скоро вернусь',
    originalTitle: 'Black Mirror: Be Right Back',
    year: 2013,
    mediaType: 'episode',
    description: 'После гибели партнёра Марта подключает сервис, воссоздающий его личность и голос на основе переписок и соцсетей.',
    categoryIds: ['cat-blackmirror', 'cat-scifi'],
    checked: true,
    qualityTier: 'great',
  },
  {
    id: 'm-bm-hotel-reverie',
    title: 'Чёрное зеркало: Отель «Ревери»',
    originalTitle: 'Black Mirror: Hotel Reverie',
    year: 2025,
    mediaType: 'episode',
    description: 'Голливудская актриса с помощью ИИ-ремейка буквально переносится внутрь классического чёрно-белого фильма 1940-х.',
    categoryIds: ['cat-blackmirror', 'cat-scifi'],
    checked: true,
    qualityTier: 'great',
  },
  {
    id: 'm-bm-white-christmas',
    title: 'Чёрное зеркало: Белое Рождество',
    originalTitle: 'Black Mirror: White Christmas',
    year: 2014,
    mediaType: 'episode',
    description: 'Двое мужчин в заснеженной хижине рассказывают друг другу три переплетающиеся истории о цифровых копиях сознания и «блокировке» в реальной жизни.',
    categoryIds: ['cat-blackmirror', 'cat-scifi', 'cat-thriller'],
    checked: true,
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-bm-15m-merits',
    title: 'Чёрное зеркало: 15 миллионов заслуг',
    originalTitle: 'Black Mirror: Fifteen Million Merits',
    year: 2011,
    mediaType: 'episode',
    description: 'В мире, где люди крутят велотренажёры ради виртуальной валюты и смотрят бесконечную рекламу, единственный шанс вырваться — шоу талантов.',
    categoryIds: ['cat-blackmirror', 'cat-scifi'],
    checked: true,
    qualityTier: 'great',
  },
  {
    id: 'm-bm-hang-dj',
    title: 'Чёрное зеркало: Повесь диджея',
    originalTitle: 'Black Mirror: Hang the DJ',
    year: 2017,
    mediaType: 'episode',
    description: 'Алгоритм знакомств заранее определяет срок каждых отношений, но Фрэнк и Эми решают взбунтоваться против системы.',
    categoryIds: ['cat-blackmirror', 'cat-romance', 'cat-scifi'],
    checked: true,
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-bm-entire-history',
    title: 'Чёрное зеркало: Всё о тебе',
    originalTitle: 'Black Mirror: The Entire History of You',
    year: 2011,
    mediaType: 'episode',
    description: 'У каждого человека вживлён чип, записывающий всё увиденное и услышанное — идеальный инструмент для одержимой ревности.',
    categoryIds: ['cat-blackmirror', 'cat-thriller'],
    checked: true,
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-bm-common-people',
    title: 'Чёрное зеркало: Обычные люди',
    originalTitle: 'Black Mirror: Common People',
    year: 2025,
    mediaType: 'episode',
    description: 'Спасительная медицинская подписка на облачный нейроинтерфейс постепенно превращает жизнь обычной пары в кошмар с тарифами и рекламой.',
    categoryIds: ['cat-blackmirror', 'cat-scifi'],
    checked: true,
    qualityTier: 'great',
  },
  {
    id: 'm-bm-eulogy',
    title: 'Чёрное зеркало: Скорбь (Eulogy)',
    originalTitle: 'Black Mirror: Eulogy',
    year: 2025,
    mediaType: 'episode',
    description: 'Технология позволяет одинокому мужчине буквально шагнуть внутрь старых фотографий, чтобы восстановить память о прошлой любви.',
    categoryIds: ['cat-blackmirror', 'cat-romance'],
    checked: true,
    qualityTier: 'great',
  },
  {
    id: 'm-bm-beyond-sea',
    title: 'Чёрное зеркало: За морем',
    originalTitle: 'Black Mirror: Beyond the Sea',
    year: 2023,
    mediaType: 'episode',
    description: 'В альтернативном 1969 году два астронавта на орбите переносят сознание в механические копии на Земле, пока трагедия не меняет их договор.',
    categoryIds: ['cat-blackmirror', 'cat-scifi', 'cat-thriller'],
    checked: true,
    qualityTier: 'great',
  },
  {
    id: 'm-bm-nosedive',
    title: 'Чёрное зеркало: Нырок',
    originalTitle: 'Black Mirror: Nosedive',
    year: 2016,
    mediaType: 'episode',
    description: 'В обществе, где всё зависит от пятизвёздочного социального рейтинга, одна неудачная поездка на свадьбу запускает стремительное падение.',
    categoryIds: ['cat-blackmirror', 'cat-comedy'],
    checked: true,
    qualityTier: 'great',
  },
  {
    id: 'm-bm-black-museum',
    title: 'Чёрное зеркало: Чёрный музей',
    originalTitle: 'Black Mirror: Black Museum',
    year: 2017,
    mediaType: 'episode',
    description: 'Девушка заходит в придорожный музей мрачных технологических артефактов, владелец которого делится жуткими историями их создания.',
    categoryIds: ['cat-blackmirror', 'cat-thriller'],
    checked: true,
    qualityTier: 'great',
  },

  // Хихи-хаха
  {
    id: 'm-se7en',
    title: 'Семь',
    originalTitle: 'Se7en',
    year: 1995,
    description: 'Два детектива — опытный ветеран и импульсивный новичок — идут по следу расчётливого убийцы, вдохновляющегося семью смертными грехами.',
    categoryIds: ['cat-comedy', 'cat-thriller', 'cat-classic'],
    qualityTier: 'masterpiece',
  },
  {
    id: 'm-clerks',
    title: 'Клерки',
    originalTitle: 'Clerks',
    year: 1994,
    description: 'Один абсурдный день из жизни продавца мини-маркета Данте и его циничного друга Рэндала из соседнего видеопроката.',
    categoryIds: ['cat-comedy', 'cat-nostalgia'],
    qualityTier: 'cult',
  },
  {
    id: 'm-jay-silent-bob',
    title: 'Джей и Молчаливый Боб наносят ответный удар',
    originalTitle: 'Jay and Silent Bob Strike Back',
    year: 2001,
    description: 'Узнав, что в Голливуде снимают фильм про их альтер-эго без их согласия, двое бездельников отправляются сорвать съёмки.',
    categoryIds: ['cat-comedy', 'cat-nostalgia'],
    qualityTier: 'good',
  },
  {
    id: 'm-catch-me',
    title: 'Поймай меня, если сможешь',
    originalTitle: 'Catch Me If You Can',
    year: 2002,
    description: 'Остроумная погоня агента ФБР за юным гением афер Фрэнком Абигнейлом, успевшим побыть пилотом, врачом и адвокатом до 21 года.',
    categoryIds: ['cat-comedy', 'cat-classic', 'cat-kinopoisk'],
    qualityTier: 'great',
  },
];

const SAMPLE_COMMENTS: Record<string, string[]> = {
  masterpiece: [
    'Абсолютный шедевр — финал до сих пор не выходит из головы.',
    'Пересматривал уже трижды, и каждый раз замечаешь новые детали.',
    'Музыка, монтаж и актёрская игра работают как единый механизм.',
    'Эталон своего жанра. Обязательно смотреть на большом экране с хорошим звуком.',
    'После титров хочется посидеть в тишине и всё осмыслить.',
  ],
  great: [
    'Очень крепкое кино, держит темп от первой до последней минуты.',
    'Шикарная атмосфера и запоминающиеся диалоги.',
    'Отличный выбор на вечер — эмоции на максимуме.',
    'Пара спорных моментов в середине, но развязка полностью окупает всё.',
    'Стильно снято, актёры выложились на все сто.',
  ],
  cult: [
    'Не для всех, но после просмотра долго споришь с друзьями.',
    'Гипнотическая эстетика — ни на что не похоже.',
    'Настоящее авторское кино со своим уникальным ритмом.',
    'Смелый и нестандартный опыт, который точно стоит обсудить в клубе.',
  ],
  good: [
    'Лёгкий и душевный фильм, отлично заходит на выходных.',
    'Приятная ностальгия, смотрится на одном дыхании.',
    'Не без клише, но харизма героев всё вытягивает.',
    'Хорошее развлекательное кино для компании.',
  ],
};

function seededRandom(seed: number): () => number {
  let x = seed >>> 0;
  return () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 4294967296;
  };
}

function buildSeedState(): AppState {
  const rand = seededRandom(20261225);
  const movies: Movie[] = [];
  const ratings: MovieRating[] = [];

  RAW_MOVIES.forEach((raw, idx) => {
    const tier = raw.qualityTier || 'great';
    const allUserIds = SEED_USERS.map((u) => u.id);

    // Determine who watched it (2-4 users, more if marked with ✓ in starter list)
    const watchedBy: string[] = [];
    if (raw.checked) {
      watchedBy.push('u-alex', 'u-maria', 'u-murad');
      if (rand() > 0.4) watchedBy.push('u-elena');
      if (rand() > 0.55) watchedBy.push('u-dmitry');
    } else if (idx % 9 === 8) {
      // Keep ~10% completely unwatched so "Не смотрел никто" filter has great examples!
    } else {
      const targetWatchCount = 1 + Math.floor(rand() * 4); // 1 to 4 users
      const shuffled = [...allUserIds].sort(() => rand() - 0.5);
      for (let i = 0; i < targetWatchCount; i++) {
        watchedBy.push(shuffled[i]);
      }
    }

    // Generate 2-4 realistic ratings for watched movies (or 0 for upcoming 2026 / unwatched)
    const isUpcoming = (raw.year ?? 2000) >= 2026;
    const ratersPool = watchedBy.length >= 2 ? watchedBy : isUpcoming ? [] : allUserIds.slice(0, 2);
    const numVotes = isUpcoming
      ? 0
      : watchedBy.length === 0
      ? 0
      : Math.min(ratersPool.length, 2 + Math.floor(rand() * 3)); // 2 to 4 votes

    const baseScore =
      tier === 'masterpiece'
        ? 4.6
        : tier === 'great'
        ? 4.15
        : tier === 'cult'
        ? 4.25
        : 3.65;

    const clampScore = (v: number) => Math.max(1, Math.min(5, Math.round(v)));

    for (let rIdx = 0; rIdx < numVotes; rIdx++) {
      const userId = ratersPool[rIdx];
      const userBias = (rand() - 0.45) * 0.9;
      const plot = clampScore(baseScore + userBias + (rand() - 0.5) * 0.8);
      const vibe = clampScore(baseScore + userBias + (rand() - 0.45) * 0.9);
      const acting = clampScore(baseScore + userBias + (rand() - 0.5) * 0.8);
      const emotion = clampScore(baseScore + userBias + (rand() - 0.5) * 1.0);

      const commentPool = SAMPLE_COMMENTS[tier];
      const comment =
        rIdx === 0 || rand() > 0.45
          ? commentPool[(idx + rIdx) % commentPool.length]
          : '';

      const daysAgo = 2 + ((idx * 3 + rIdx * 7) % 90);
      const date = new Date(Date.now() - daysAgo * 86400000).toISOString();

      ratings.push({
        id: `rat-${raw.id}-${userId}`,
        movieId: raw.id,
        userId,
        scores: {
          'crit-plot': plot,
          'crit-vibe': vibe,
          'crit-acting': acting,
          'crit-emotion': emotion,
        },
        comment,
        updatedAt: date,
      });
    }

    const FEATURED_EN_META: Record<
      string,
      {
        director?: string;
        runtimeMinutes?: number;
        externalRating?: string;
        externalRatingSource?: string;
        descriptionEn?: string;
      }
    > = {
      'm-inception': {
        director: 'Christopher Nolan',
        runtimeMinutes: 148,
        externalRating: '8.8/10',
        externalRatingSource: 'IMDb',
        descriptionEn:
          'A skilled thief who steals corporate secrets through dream-sharing technology is offered a chance to erase his criminal history by planting an idea into a target’s subconscious.',
      },
      'm-interstellar': {
        director: 'Christopher Nolan',
        runtimeMinutes: 169,
        externalRating: '8.7/10',
        externalRatingSource: 'IMDb',
        descriptionEn:
          'When Earth becomes uninhabitable in the future, a former NASA pilot leads a team through a wormhole near Saturn in search of a new home for humanity.',
      },
      'm-dark-knight': {
        director: 'Christopher Nolan',
        runtimeMinutes: 152,
        externalRating: '9.0/10',
        externalRatingSource: 'IMDb',
        descriptionEn:
          'Batman raises the stakes in his war on crime as the enigmatic anarchist known as the Joker wreaks havoc and chaos on the people of Gotham.',
      },
      'm-arrival': {
        director: 'Denis Villeneuve',
        runtimeMinutes: 116,
        externalRating: '7.9/10',
        externalRatingSource: 'IMDb',
        descriptionEn:
          'A linguist works with the military to communicate with alien lifeforms after twelve mysterious spacecraft touch down across the globe.',
      },
      'm-blade-runner-2049': {
        director: 'Denis Villeneuve',
        runtimeMinutes: 164,
        externalRating: '8.0/10',
        externalRatingSource: 'IMDb',
        descriptionEn:
          'Young Blade Runner K’s discovery of a long-buried secret leads him to track down former Blade Runner Rick Deckard, who has been missing for thirty years.',
      },
      'm-matrix': {
        director: 'Lana & Lilly Wachowski',
        runtimeMinutes: 136,
        externalRating: '8.7/10',
        externalRatingSource: 'IMDb',
        descriptionEn:
          'A computer hacker learns the true nature of reality as a simulated world created by machines and joins a rebellion to free humanity.',
      },
      'm-eyes-wide-shut': {
        director: 'Stanley Kubrick',
        runtimeMinutes: 159,
        externalRating: '7.5/10',
        externalRatingSource: 'IMDb',
        descriptionEn:
          'A Manhattan doctor embarks on a surreal, nocturnal odyssey through New York City after a startling confession from his wife.',
      },
      'm-kill-bill': {
        director: 'Quentin Tarantino',
        runtimeMinutes: 111,
        externalRating: '8.2/10',
        externalRatingSource: 'IMDb',
        descriptionEn:
          'After awakening from a four-year coma, a former assassin sets out on a relentless quest for vengeance against the squad who betrayed her.',
      },
      'm-tenet': {
        director: 'Christopher Nolan',
        runtimeMinutes: 150,
        externalRating: '7.3/10',
        externalRatingSource: 'IMDb',
        descriptionEn:
          'Armed with only one word and fighting for the survival of the world, a secret agent journeys through international espionage involving time inversion.',
      },
      'm-prestige': {
        director: 'Christopher Nolan',
        runtimeMinutes: 130,
        externalRating: '8.5/10',
        externalRatingSource: 'IMDb',
        descriptionEn:
          'In 1890s London, two rival stage magicians engage in an obsessive battle to create the ultimate illusion while sacrificing everything they have.',
      },
      'm-dune': {
        director: 'Denis Villeneuve',
        runtimeMinutes: 155,
        externalRating: '8.0/10',
        externalRatingSource: 'IMDb',
        descriptionEn:
          'Paul Atreides, a gifted young man born into a great destiny, must travel to the most dangerous desert planet in the universe to protect his family.',
      },
      'm-children-of-men': {
        director: 'Alfonso Cuarón',
        runtimeMinutes: 109,
        externalRating: '7.9/10',
        externalRatingSource: 'IMDb',
        descriptionEn:
          'In 2027, in a chaotic world where humans can no longer procreate, a former activist agrees to escort a miraculously pregnant woman to safety at sea.',
      },
      'm-fifth-element': {
        director: 'Luc Besson',
        runtimeMinutes: 126,
        externalRating: '7.6/10',
        externalRatingSource: 'IMDb',
        descriptionEn:
          'In the 23rd century, a New York cab driver unwittingly becomes the central figure in the search for a cosmic weapon to stop an approaching evil.',
      },
      'm-clockwork-orange': {
        director: 'Stanley Kubrick',
        runtimeMinutes: 136,
        externalRating: '8.2/10',
        externalRatingSource: 'IMDb',
        descriptionEn:
          'In a dystopian Britain, a charismatic delinquent volunteers for an experimental psychological conditioning program in exchange for early release.',
      },
      'm-minority-report': {
        director: 'Steven Spielberg',
        runtimeMinutes: 145,
        externalRating: '7.6/10',
        externalRatingSource: 'IMDb',
        descriptionEn:
          'In a future where a specialized police unit arrests killers before they commit crimes, its chief becomes the prime suspect in a future murder.',
      },
      'm-whiplash': {
        director: 'Damien Chazelle',
        runtimeMinutes: 106,
        externalRating: '8.5/10',
        externalRatingSource: 'IMDb',
        descriptionEn:
          'A promising young drummer enrolls at a cut-throat music conservatory where his dreams of greatness are mentored by an obsessive instructor.',
      },
      'm-truman-show': {
        director: 'Peter Weir',
        runtimeMinutes: 103,
        externalRating: '8.2/10',
        externalRatingSource: 'IMDb',
        descriptionEn:
          'An insurance salesman gradually discovers his entire life is actually a round-the-clock reality television show broadcast to the world.',
      },
      'm-eternal-sunshine': {
        director: 'Michel Gondry',
        runtimeMinutes: 108,
        externalRating: '8.3/10',
        externalRatingSource: 'IMDb',
        descriptionEn:
          'When their relationship turns sour, a couple undergoes a medical procedure to erase each other from their memories—only to rediscover what they had.',
      },
      'm-shawshank': {
        director: 'Frank Darabont',
        runtimeMinutes: 142,
        externalRating: '9.3/10',
        externalRatingSource: 'IMDb',
        descriptionEn:
          'Over the course of several decades, two imprisoned men form an enduring bond, finding solace and eventual redemption through acts of quiet decency.',
      },
    };

    const meta = FEATURED_EN_META[raw.id];
    const enTitle = raw.originalTitle || raw.title;
    const ruTitle = raw.title !== enTitle ? raw.title : undefined;

    movies.push({
      id: raw.id,
      title: enTitle,
      titleRu: ruTitle,
      originalTitle: raw.originalTitle,
      year: raw.year,
      runtimeMinutes: meta?.runtimeMinutes,
      director: meta?.director,
      externalRating: meta?.externalRating,
      externalRatingSource: meta?.externalRatingSource,
      posterUrl: raw.posterUrl,
      description: meta?.descriptionEn || raw.description,
      descriptionRu: raw.description,
      externalUrl: raw.externalUrl,
      mediaType: raw.mediaType || 'movie',
      note: raw.note,
      categoryIds: raw.categoryIds,
      watchedBy,
      manualOrder: idx,
      createdAt: new Date(Date.now() - (RAW_MOVIES.length - idx) * 3600000 * 6).toISOString(),
    });
  });

  const collections: MovieCollection[] = [
    {
      id: 'col-weekend',
      name: 'Weekend Watchlist',
      description: 'Crowd-pleasing picks for Friday and Saturday movie nights',
      movieIds: [
        'm-inception',
        'm-interstellar',
        'm-prestige',
        'm-gentlemen',
        'm-whiplash',
        'm-catch-me',
        'm-intouchables',
        'm-back-to-future',
      ],
    },
    {
      id: 'col-autumn',
      name: 'Autumn Atmosphere',
      description: 'Moody, layered films with rich cinematography',
      movieIds: [
        'm-arrival',
        'm-blade-runner-2049',
        'm-past-lives',
        'm-eternal-sunshine',
        'm-only-lovers',
        'm-shutter-island',
        'm-sleepy-hollow',
        'm-dark',
      ],
    },
    {
      id: 'col-nolan',
      name: 'Christopher Nolan Club',
      description: 'Time, dreams, and memory across Nolan’s filmography',
      movieIds: ['m-inception', 'm-interstellar', 'm-dark-knight', 'm-prestige', 'm-tenet'],
    },
    {
      id: 'col-black-mirror',
      name: 'Black Mirror Marathon',
      description: 'Essential standalone episodes for late-night debates',
      movieIds: [
        'm-bm-white-christmas',
        'm-bm-hang-dj',
        'm-bm-entire-history',
        'm-bm-be-right-back',
        'm-bm-15m-merits',
        'm-bm-nosedive',
        'm-bm-black-museum',
        'm-bm-beyond-sea',
        'm-bm-hotel-reverie',
        'm-bm-common-people',
        'm-bm-eulogy',
      ],
    },
  ];

  return {
    users: SEED_USERS,
    categories: SEED_CATEGORIES,
    criteria: SEED_CRITERIA,
    movies,
    ratings,
    collections,
  };
}

export const INITIAL_SEED_STATE: AppState = buildSeedState();
