import {
  Category,
  Criterion,
  Language,
  Movie,
  MovieCollection,
  MovieConnection,
  MovieRating,
} from '../types';
import { computeSingleRatingWeightedScore } from './smartScore';

export interface SimilarityReason {
  type: 'plot_motif' | 'wikidata' | 'manual' | 'director' | 'category' | 'collection' | 'genre' | 'club' | 'theme';
  labelEn: string;
  labelRu: string;
}

export interface SimilarMovieMatch {
  movie: Movie;
  score: number; // 0..100
  reasons: SimilarityReason[];
  fromDatabase?: boolean;
}

export interface GraphNode {
  id: string;
  movie: Movie;
  depth: 0 | 1 | 2;
  x: number;
  y: number;
  radius: number;
  color: string;
  similarityToCenter: number;
  parentId?: string;
  reasons?: SimilarityReason[];
  fromDatabase?: boolean;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  score: number;
  kind: 'primary' | 'nested' | 'cross';
  reasons: SimilarityReason[];
  fromDatabase?: boolean;
}

export interface NestedGraphData {
  centerId: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

interface PlotMotifRule {
  id: string;
  labelEn: string;
  labelRu: string;
  weight: number;
  /** Matched against title + synopsis + note + genres (NOT club category buckets) */
  patterns: RegExp[];
  /** Matched ONLY against movie title / originalTitle / titleRu (for short/ambiguous film titles like Her, Dark, Heat, Room) */
  titlePatterns?: RegExp[];
}

/**
 * Storyline, plot-archetype & narrative motif taxonomy (bilingual EN + RU).
 * Strictly calibrated to avoid false positives (no pronoun/substring collisions like "her", "dark", "cult", "вор").
 */
const PLOT_MOTIFS: PlotMotifRule[] = [
  {
    id: 'mafia_crime_syndicate',
    labelEn: 'Mafia & organized crime',
    labelRu: 'Мафия и криминальный мир',
    weight: 34,
    patterns: [
      /\b(mafia|mobster|gangster|cartel|crime syndicate|corleone|crime family|yakuza|triad|cosa nostra|underworld|kingpin|hitman|capo)\b/i,
      /(мафи|гангстер|картел|синдикат|криминальн\w*\s+семь|корлеоне|крестн\w*\s+от|подпольн\w*\s+импер|босс\w*\s+маф)/i,
    ],
    titlePatterns: [
      /^(the godfather|the godfather part|goodfellas|the sopranos|scarface|casino|the irishman|once upon a time in america|city of god|the departed|pulp fiction|ghost dog|the gentlemen|reservoir dogs|gomorrah)/i,
    ],
  },
  {
    id: 'plot_twist_unreliable',
    labelEn: 'Plot twist & unreliable mind',
    labelRu: 'Твист и ненадёжный рассказчик',
    weight: 36,
    patterns: [
      /\b(plot twist|unreliable narrator|alter ego|split personality|dissociative|hallucinat\w*|amnesia|memory loss|nothing is what it seems|twist ending|false memor\w*)\b/i,
      /(неожиданн\w*\s+(поворот|финал|развязк)|раздвоен\w*\s+личност|альтер\s*эго|амнез|потер\w*\s+памят|галлюцинац|ненадёжн\w*\s+рассказ)/i,
    ],
    titlePatterns: [
      /^(fight club|shutter island|memento|the sixth sense|the usual suspects|the prestige|oldboy|gone girl|mulholland drive|the machinist|mr\.?\s*robot|identity|predestination|the handmaiden|primal fear|fractured)/i,
    ],
  },
  {
    id: 'mind_bending_reality',
    labelEn: 'Simulated or fractured reality',
    labelRu: 'Иллюзия и слом реальности',
    weight: 34,
    patterns: [
      /\b(lucid dream|shared dream|subconscious|simulated reality|simulation|multiverse|alternate reality|parallel universe|fractured reality|dream world)\b/i,
      /(сновиден|подсознан|симуляц\w*\s+реальност|мультивселен|параллельн\w*\s+мир|слом\w*\s+реальност|разделен\w*\s+памят)/i,
    ],
    titlePatterns: [
      /^(inception|the matrix|paprika|dark city|severance|coherence|eternal sunshine|being john malkovich|everything everywhere|vanilla sky|solaris|the truman show|synecdoche|waking life|mr\.?\s*nobody)/i,
    ],
  },
  {
    id: 'time_travel_loop',
    labelEn: 'Time travel & paradox',
    labelRu: 'Время, петли и парадоксы',
    weight: 34,
    patterns: [
      /\b(time travel|time loop|temporal paradox|time-travel|wormhole|alternate timeline|time machine|reliving the same day|reverse entropy)\b/i,
      /(путешеств\w*\s+во\s+времен|временн\w*\s+(петл|парадокс|лини)|кротов\w*\s+нор|обратн\w*\s+ход\s+времен|день\s+сурка|машин\w*\s+времен)/i,
    ],
    titlePatterns: [
      /^(dark|tenet|primer|12 monkeys|donnie darko|about time|edge of tomorrow|looper|arrival|interstellar|back to the future|the butterfly effect|predestination|groundhog day|palm springs|run lola run)$/i,
    ],
  },
  {
    id: 'anti_capitalism_satire',
    labelEn: 'Social satire & class divide',
    labelRu: 'Социальная сатира и классовый разрыв',
    weight: 30,
    patterns: [
      /\b(consumerism|capitalism|class divide|class struggle|wealthy elite|billionaire|social satire|corporate greed|bourgeois|anti-capitalis|wealth inequality)\b/i,
      /(потребительств|капитализм|классов\w*\s+неравенств|социальн\w*\s+сатир|общество\s+потреблен|корпоративн\w*\s+жадност)/i,
    ],
    titlePatterns: [
      /^(parasite|fight club|american psycho|the wolf of wall street|triangle of sadness|squid game|succession|the menu|network|severance|the white lotus|joker|sorry to bother you|bugonia|mickey 17|the substance|snowpiercer|saltburn)/i,
    ],
  },
  {
    id: 'detective_investigation',
    labelEn: 'Detective & murder investigation',
    labelRu: 'Детектив и расследование',
    weight: 30,
    patterns: [
      /\b(detective|murder mystery|serial killer|homicide|forensic|whodunit|cold case|missing person|neo-noir|crime investigation|police investigat)\b/i,
      /(детектив|расследован\w*\s+убийств|серийн\w*\s+убийц|улик|подозреваем|исчезновен|нео-?нуар|сыщик)/i,
    ],
    titlePatterns: [
      /^(zodiac|se7en|seven|prisoners|memories of murder|knives out|true detective|mindhunter|the silence of the lambs|chinatown|l\.a\. confidential|fargo|the girl with the dragon tattoo|anatomy of a fall|longlegs|mystic river|wind river|twin peaks)/i,
    ],
  },
  {
    id: 'heist_con_game',
    labelEn: 'Heist & master con',
    labelRu: 'Ограбление и афера',
    weight: 32,
    patterns: [
      /\b(heist|bank robbery|con artist|con man|mastermind|elaborate scam|vault heist|cat burglar|jewel thief)\b/i,
      /(ограблен|афер|мошенник|(?:^|[^а-яё])вор(?:ов|ы|у|ом|ами)?(?=$|[^а-яё])|(?:^|[^а-яё])краж)/i,
    ],
    titlePatterns: [
      /^(ocean'?s|heat|inside man|catch me if you can|snatch|the italian job|baby driver|now you see me|money heist|lupin|the sting|lock, stock|dog day afternoon|rififi|uncut gems|good time)/i,
    ],
  },
  {
    id: 'revenge_vendetta',
    labelEn: 'Revenge & vendetta',
    labelRu: 'Месть и возмездие',
    weight: 30,
    patterns: [
      /\b(revenge|vengeance|vendetta|avenge|retaliat\w*|blood feud|quest for revenge)\b/i,
      /((?:^|[^а-яё])месть|мстит|отомст|возмезд|вендетт|кровав\w*\s+расплат)/i,
    ],
    titlePatterns: [
      /^(oldboy|kill bill|gladiator|django unchained|john wick|the count of monte cristo|inglourious basterds|the revenant|i saw the devil|sympathy for|lady vengeance|sicario|the northman|blue ruin|promising young woman)/i,
    ],
  },
  {
    id: 'psychological_obsession',
    labelEn: 'Obsession & descent into madness',
    labelRu: 'Одержимость и грань безумия',
    weight: 30,
    patterns: [
      /\b(obsessive|obsession|obsessed|madness|insanity|paranoia|perfectionism|perfectionist|psychopath|sociopath|mental breakdown|losing his mind|losing her mind)\b/i,
      /(одержим|безум|параной|перфекциониз|социопат|психопат|сходит\s+с\s+ума)/i,
    ],
    titlePatterns: [
      /^(black swan|whiplash|taxi driver|nightcrawler|requiem for a dream|the shining|american psycho|joker|perfect blue|there will be blood|birdman|t[áa]r|the lighthouse|the substance|eyes wide shut|vertigo)/i,
    ],
  },
  {
    id: 'dystopia_totalitarian',
    labelEn: 'Dystopia & authoritarian control',
    labelRu: 'Антиутопия и тоталитаризм',
    weight: 32,
    patterns: [
      /\b(dystopia|dystopian|totalitarian|surveillance state|authoritarian|oppressive regime|post-apocalyptic|wasteland|big brother|underground silo)\b/i,
      /(антиутоп|тоталитар|диктатур|постапокалип|тотальн\w*\s+контрол|авторитарн\w*\s+режим)/i,
    ],
    titlePatterns: [
      /^(1984|blade runner|children of men|v for vendetta|brazil|gattaca|equilibrium|a clockwork orange|mad max|snowpiercer|the handmaid|silo|andor|the lobster|akira|district 9)/i,
    ],
  },
  {
    id: 'ai_cyberpunk_tech',
    labelEn: 'AI, cyberpunk & consciousness',
    labelRu: 'ИИ, киберпанк и сознание',
    weight: 32,
    patterns: [
      /\b(artificial intelligence|android|cyborg|humanoid robot|sentient robot|cyberpunk|hacker|virtual reality|replicant|superintelligence|ai assistant)\b/i,
      /(искусственн\w*\s+интеллект|андроид|киборг|робот|киберпанк|хакер|виртуальн\w*\s+реальност|репликант)/i,
    ],
    titlePatterns: [
      /^(her|ex machina|blade runner|ghost in the shell|westworld|black mirror|akira|the terminator|terminator 2|wall[·\-\s]?e|the matrix|upgrade|a\.i\.|the wild robot|love, death|devs|mr\.?\s*robot|black museum)/i,
    ],
  },
  {
    id: 'space_cosmic_odyssey',
    labelEn: 'Space odyssey & alien contact',
    labelRu: 'Космос и контакт с неизвестным',
    weight: 32,
    patterns: [
      /\b(astronaut|spacecraft|spaceship|starship|exoplanet|galaxy|interstellar|extraterrestrial|alien invasion|alien contact|first contact|black hole|lunar base|mars colony)\b/i,
      /(космонавт|астронавт|космическ\w*\s+корабл|звездолёт|галактик|космос|инопланет|пришельц|чёрн\w*\s+дыр|далёк\w*\s+планет)/i,
    ],
    titlePatterns: [
      /^(interstellar|2001|arrival|solaris|dune|the martian|gravity|alien|aliens|moon|ad astra|annihilation|contact|district 9|the expanse|under the skin|mickey 17|star wars)/i,
    ],
  },
  {
    id: 'family_dynasty_power',
    labelEn: 'Family dynasty & power struggle',
    labelRu: 'Семейная династия и борьба за власть',
    weight: 28,
    patterns: [
      /\b(dynasty|patriarch|family empire|heir to|family business|bloodline|power struggle|inheritance battle|noble house)\b/i,
      /(династ|патриарх|семейн\w*\s+(бизнес|клан|импер)|борьб\w*\s+за\s+(власт|наследств)|наследник\w*\s+импер)/i,
    ],
    titlePatterns: [
      /^(succession|the godfather|knives out|the royal tenenbaums|ran|there will be blood|house of the dragon|citizen kane|dune|the favourite|conclave)/i,
    ],
  },
  {
    id: 'war_antiwar_humanity',
    labelEn: 'War & moral cost of combat',
    labelRu: 'Война и цена выживания',
    weight: 32,
    patterns: [
      /\b(soldier|battlefield|platoon|trench warfare|vietnam war|world war|wwii|wwi|holocaust|nazi|concentration camp|frontline|anti-war)\b/i,
      /(солдат|поле\s+боя|окоп|вьетнамск\w*\s+войн|миров\w*\s+войн|холокост|нацист|концлагер|фронт)/i,
    ],
    titlePatterns: [
      /^(apocalypse now|1917|saving private ryan|come and see|full metal jacket|schindler'?s list|dunkirk|all quiet on the western front|inglourious basterds|paths of glory|the thin red line|band of brothers|grave of the fireflies|the pianist|jojo rabbit|the zone of interest|chernobyl)/i,
    ],
  },
  {
    id: 'survival_isolation',
    labelEn: 'Survival & extreme isolation',
    labelRu: 'Выживание и изоляция',
    weight: 30,
    patterns: [
      /\b(stranded|shipwrecked|wilderness survival|extreme isolation|arctic outpost|desert island|fight for survival|trapped alone|catastrophic flood)\b/i,
      /(выживан|крайн\w*\s+изоляц|необитаем\w*\s+остров|дикой\s+природ|арктическ|потоп|заперт\w*\s+в)/i,
    ],
    titlePatterns: [
      /^(cast away|the revenant|127 hours|the lighthouse|the thing|the martian|life of pi|into the wild|room|buried|society of the snow|flow|the wild robot|a quiet place|gravity|moon)$/i,
    ],
  },
  {
    id: 'love_memory_longing',
    labelEn: 'Love, memory & longing',
    labelRu: 'Любовь, память и тоска',
    weight: 28,
    patterns: [
      /\b(heartbreak|star-crossed lovers|soulmate|unrequited love|bittersweet romance|lost love|first love|romantic longing|falling in love)\b/i,
      /(разбит\w*\s+сердц|влюблённ|любовн\w*\s+истор|неразделённ\w*\s+любов|перв\w*\s+любов|романтическ)/i,
    ],
    titlePatterns: [
      /^(eternal sunshine|in the mood for love|before sunrise|before sunset|before midnight|la la land|her|past lives|portrait of a lady on fire|call me by your name|chungking express|your name|am[ée]lie|500 days of summer|brokeback mountain|titanic|casablanca|normal people|love, rosie|the best of me|anora|ruby sparks|aftersun)$/i,
    ],
  },
  {
    id: 'coming_of_age_youth',
    labelEn: 'Coming of age & self-discovery',
    labelRu: 'Взросление и поиск себя',
    weight: 26,
    patterns: [
      /\b(coming of age|coming-of-age|boarding school|high school student|adolescence|growing up|teenage rebellion)\b/i,
      /(взрослен|подростков|школьн\w*\s+интернат|переходн\w*\s+возраст|поиск\w*\s+себя)/i,
    ],
    titlePatterns: [
      /^(boyhood|dead poets society|the perks of being|stand by me|lady bird|good will hunting|cinema paradiso|spirited away|moonlight|the breakfast club|superbad|aftersun|the holdovers|forrest gump|jojo rabbit)/i,
    ],
  },
  {
    id: 'dark_comedy_crime_absurd',
    labelEn: 'Dark comedy & absurd satire',
    labelRu: 'Чёрная комедия и абсурд',
    weight: 30,
    patterns: [
      /\b(dark comedy|black comedy|absurdist|surreal satire|deadpan|farce|darkly comic|darkly funny)\b/i,
      /(чёрн\w*\s+комед|абсурдн|эксцентричн\w*\s+комед|гротеск|фарс)/i,
    ],
    titlePatterns: [
      /^(pulp fiction|fargo|in bruges|the grand budapest hotel|snatch|lock, stock|the big lebowski|burn after reading|the banshees of inisherin|knives out|parasite|dr\.?\s*strangelove|kiss kiss bang bang|the nice guys|seven psychopaths|bugonia|poor things|the lobster|the favourite|the menu|triangle of sadness|sorry to bother you|mickey 17|anora)/i,
    ],
  },
  {
    id: 'mythic_epic_fantasy',
    labelEn: 'Mythic quest & epic world',
    labelRu: 'Эпическое фэнтези и миф',
    weight: 30,
    patterns: [
      /\b(ancient prophecy|magical kingdom|epic quest|sorcerer|wizard|medieval fantasy|mythological|mythic world|dragon)\b/i,
      /(королевств|древн\w*\s+пророчеств|магическ\w*\s+мир|дракон|средневеков\w*\s+фэнтез|волшебник|эпическ\w*\s+фэнтез)/i,
    ],
    titlePatterns: [
      /^(the lord of the rings|the hobbit|dune|princess mononoke|nausica[äa]|game of thrones|pan'?s labyrinth|gladiator|braveheart|avatar|the witcher|arcane|the green knight)/i,
    ],
  },
  {
    id: 'horror_occult_dread',
    labelEn: 'Psychological & folk horror',
    labelRu: 'Хоррор, фолк-ужас и мистика',
    weight: 32,
    patterns: [
      /\b(folk horror|body horror|psychological horror|occult|demonic|exorcism|supernatural terror|haunted house|vampire|witchcraft|pagan ritual|satanic|sinister cult|pagan cult)\b/i,
      /(фолк-?хоррор|боди-?хоррор|оккульт|демоническ|ведьм|сверхъестественн\w*\s+ужас|вампир|языческ\w*\s+ритуал|проклят\w*\s+дом|сект)/i,
    ],
    titlePatterns: [
      /^(hereditary|midsommar|get out|the witch|the conjuring|the exorcist|rosemary'?s baby|the shining|the thing|alien|sinister|it follows|the babadook|talk to me|nosferatu|suspiria|the wailing|longlegs|the lighthouse|the substance|barbarian|the killing of a sacred deer|a quiet place)/i,
    ],
  },
  {
    id: 'prison_captivity',
    labelEn: 'Prison, captivity & freedom',
    labelRu: 'Тюрьма, неволя и свобода',
    weight: 32,
    patterns: [
      /\b(prison break|prison inmate|prison warden|wrongfully imprisoned|cellblock|incarcerat\w*|held captive|escape from prison)\b/i,
      /(тюрьм|тюремн|заключённ|побег\s+из\s+тюрьм|невол|в\s+плену)/i,
    ],
    titlePatterns: [
      /^(the shawshank redemption|the green mile|papillon|cool hand luke|prison break|oldboy|the count of monte cristo|midnight express|one flew over the cuckoo|room|the platform)/i,
    ],
  },
  {
    id: 'music_art_ambition',
    labelEn: 'Art, music & creative ambition',
    labelRu: 'Музыка, искусство и амбиции',
    weight: 30,
    patterns: [
      /\b(jazz drummer|musician|symphony|composer|orchestra|ballet dancer|ballerina|painter|conductor|stage actor|cinema projectionist)\b/i,
      /(музыкант|джазов|барабанщ|композитор|оркестр|балерин|художник|дирижёр|театральн)/i,
    ],
    titlePatterns: [
      /^(whiplash|amadeus|black swan|la la land|soul|sound of metal|inside llewyn davis|tick, tick|birdman|cinema paradiso|babylon|t[áa]r|bohemian rhapsody|the pianist|the red shoes)/i,
    ],
  },
  {
    id: 'spy_undercover_espionage',
    labelEn: 'Espionage, moles & covert ops',
    labelRu: 'Шпионаж и двойные агенты',
    weight: 30,
    patterns: [
      /\b(espionage|undercover agent|double agent|cia agent|mi6|kgb|cold war spy|covert operation|secret agent|intelligence officer)\b/i,
      /(шпион|разведк|под\s+прикрыт|двойн\w*\s+агент|цру|кгб|холодн\w*\s+войн|спецагент)/i,
    ],
    titlePatterns: [
      /^(the departed|infernal affairs|tinker tailor|the bourne|casino royale|skyfall|mission:? impossible|sicario|the lives of others|bridge of spies|munich|slow horses|tenet|zero dark thirty|argo)/i,
    ],
  },
  {
    id: 'surreal_anime_fable',
    labelEn: 'Animation, anime & magical fable',
    labelRu: 'Анимация, аниме и сказочная притча',
    weight: 28,
    patterns: [
      /\b(studio ghibli|miyazaki|satoshi kon|makoto shinkai|anime film|magical realism|animated fable|spirit world)\b/i,
      /(гибли|миядзаки|аниме|мир\s+духов|магическ\w*\s+реализм|анимационн\w*\s+притч)/i,
    ],
    titlePatterns: [
      /^(spirited away|howl'?s moving castle|my neighbor totoro|princess mononoke|paprika|perfect blue|akira|grave of the fireflies|your name|spider-man: into the spider-verse|spider-man: across the spider-verse|fantastic mr\.?\s*fox|isle of dogs|coraline|klaus|wall[·\-\s]?e|flow|the wild robot|arcane|ratatouille|soul|coco|up|inside out)/i,
    ],
  },
];

// Club categories that are broad quality/popularity buckets rather than plot/storyline themes
const GENERIC_CATEGORY_RE =
  /(top|best|must\s*watch|masterpiece|classic|favorite|favourite|imdb|oscar|award|all[- ]time|essential|greatest|rare\s*&?\s*cult|топ|лучш|шедевр|классик|обязательн|избран|оскар|всех\s+времён)/i;

// Overly generic genres that appear on ~50%+ of movies
const GENERIC_GENRES = new Set(['drama', 'action', 'adventure', 'fiction', 'dramatic', 'драма']);

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'over', 'after',
  'when', 'where', 'while', 'about', 'their', 'there', 'which', 'would', 'could',
  'should', 'through', 'between', 'during', 'before', 'under', 'again', 'being',
  'have', 'has', 'had', 'were', 'was', 'are', 'but', 'not', 'you', 'your', 'his',
  'her', 'she', 'him', 'its', 'our', 'out', 'all', 'one', 'two', 'new', 'who',
  'what', 'why', 'how', 'man', 'woman', 'life', 'world', 'story', 'film', 'movie',
  'series', 'young', 'find', 'finds', 'must', 'takes', 'becomes', 'years', 'time',
  'family', 'love', 'against', 'own', 'only', 'more', 'most', 'than', 'true',
  'based', 'directed', 'follows', 'begins', 'tries', 'discovers', 'named', 'lives',
]);

function extractKeywords(movie: Movie): Set<string> {
  const text = `${movie.title} ${movie.description || ''} ${movie.note || ''}`
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ');
  const tokens = text.split(/\s+/).filter((w) => w.length >= 5 && !STOP_WORDS.has(w));
  return new Set(tokens);
}

function extractPlotMotifs(movie: Movie): PlotMotifRule[] {
  const titles = [movie.title, movie.originalTitle || '', movie.titleRu || '']
    .map((s) => s.trim())
    .filter(Boolean);

  // Only inspect actual movie content (NOT club category bucket names!)
  const haystack = [
    movie.title,
    movie.titleRu || '',
    movie.originalTitle || '',
    movie.description || '',
    movie.descriptionRu || '',
    movie.note || '',
    (movie.genres || []).join(' '),
  ].join(' ');

  return PLOT_MOTIFS.filter((rule) => {
    if (rule.titlePatterns && titles.some((t) => rule.titlePatterns!.some((re) => re.test(t)))) {
      return true;
    }
    return rule.patterns.some((re) => re.test(haystack));
  });
}

function normalizeDirector(director?: string): string[] {
  if (!director) return [];
  return director
    .toLowerCase()
    .split(/[,&/]| and /)
    .map((s) => s.trim())
    .filter((s) => s.length >= 3);
}

function buildClubLoversMap(
  ratings: MovieRating[],
  criteria: Criterion[]
): Record<string, Set<string>> {
  const map: Record<string, Set<string>> = {};
  for (const r of ratings) {
    const score = computeSingleRatingWeightedScore(r.scores, criteria);
    if (score !== null && score >= 4.2) {
      if (!map[r.movieId]) map[r.movieId] = new Set();
      map[r.movieId].add(r.userId);
    }
  }
  return map;
}

function buildCollectionsByMovie(collections: MovieCollection[]): Record<string, MovieCollection[]> {
  const map: Record<string, MovieCollection[]> = {};
  for (const col of collections) {
    for (const mid of col.movieIds) {
      if (!map[mid]) map[mid] = [];
      map[mid].push(col);
    }
  }
  return map;
}

function buildDbConnectionMap(connections: MovieConnection[]): Map<string, MovieConnection> {
  const map = new Map<string, MovieConnection>();
  for (const conn of connections) {
    const key =
      conn.sourceMovieId < conn.targetMovieId
        ? `${conn.sourceMovieId}::${conn.targetMovieId}`
        : `${conn.targetMovieId}::${conn.sourceMovieId}`;
    const existing = map.get(key);
    // Prioritize manual > wikidata > motif, or higher strength
    if (
      !existing ||
      conn.sourceKind === 'user' ||
      (existing.sourceKind !== 'user' && conn.strength > existing.strength)
    ) {
      map.set(key, conn);
    }
  }
  return map;
}

export function getPrimaryCategoryColor(movie: Movie, categories: Category[]): string {
  for (const cid of movie.categoryIds) {
    const cat = categories.find((c) => c.id === cid);
    if (cat?.color) return cat.color;
  }
  return '#5AC8FA';
}

export function formatSimilarityReason(reason: SimilarityReason, lang: Language): string {
  return lang === 'ru' ? reason.labelRu : reason.labelEn;
}

interface SimilarityContext {
  categoryById: Record<string, Category>;
  collectionsByMovie: Record<string, MovieCollection[]>;
  loversByMovie: Record<string, Set<string>>;
  keywordsByMovie: Record<string, Set<string>>;
  motifsByMovie: Record<string, PlotMotifRule[]>;
  directorsByMovie: Record<string, string[]>;
  dbConnections: Map<string, MovieConnection>;
}

function createSimilarityContext(
  movies: Movie[],
  collections: MovieCollection[],
  categories: Category[],
  ratings: MovieRating[],
  criteria: Criterion[],
  connections: MovieConnection[] = []
): SimilarityContext {
  const categoryById: Record<string, Category> = {};
  for (const c of categories) categoryById[c.id] = c;

  const keywordsByMovie: Record<string, Set<string>> = {};
  const motifsByMovie: Record<string, PlotMotifRule[]> = {};
  const directorsByMovie: Record<string, string[]> = {};
  for (const m of movies) {
    keywordsByMovie[m.id] = extractKeywords(m);
    motifsByMovie[m.id] = extractPlotMotifs(m);
    directorsByMovie[m.id] = normalizeDirector(m.director);
  }

  return {
    categoryById,
    collectionsByMovie: buildCollectionsByMovie(collections),
    loversByMovie: buildClubLoversMap(ratings, criteria),
    keywordsByMovie,
    motifsByMovie,
    directorsByMovie,
    dbConnections: buildDbConnectionMap(connections),
  };
}

function scorePair(
  a: Movie,
  b: Movie,
  ctx: SimilarityContext
): { score: number; reasons: SimilarityReason[]; fromDatabase: boolean } {
  let raw = 0;
  const reasons: SimilarityReason[] = [];
  let fromDatabase = false;

  // 0. Saved Database Connection (Wikidata/Wikipedia storyline discovery or user Obsidian link)
  const pairKey = a.id < b.id ? `${a.id}::${b.id}` : `${b.id}::${a.id}`;
  const dbConn = ctx.dbConnections.get(pairKey);
  if (dbConn) {
    fromDatabase = true;
    raw += dbConn.sourceKind === 'user' ? Math.max(82, dbConn.strength) : Math.round(dbConn.strength * 0.78);
    reasons.push({
      type: dbConn.sourceKind === 'user' ? 'manual' : 'wikidata',
      labelEn: dbConn.reason || 'Linked storyline',
      labelRu: dbConn.reasonRu || dbConn.reason || 'Связанный сюжет',
    });
  }

  // 1. Plot Motifs & Storyline Archetypes (PRIMARY semantic signal!)
  const motifsA = ctx.motifsByMovie[a.id] || [];
  const motifsB = ctx.motifsByMovie[b.id] || [];
  const sharedMotifs = motifsA.filter((ma) => motifsB.some((mb) => mb.id === ma.id));
  if (sharedMotifs.length > 0) {
    const motifBoost = sharedMotifs.reduce(
      (sum, m, idx) => sum + (idx === 0 ? m.weight : Math.round(m.weight * 0.55)),
      0
    );
    raw += Math.min(68, motifBoost);
    for (const m of sharedMotifs.slice(0, 2)) {
      reasons.push({
        type: 'plot_motif',
        labelEn: m.labelEn,
        labelRu: m.labelRu,
      });
    }
  }

  // 2. Same director / creator (strong auteur affinity)
  const dirA = ctx.directorsByMovie[a.id] || [];
  const dirB = ctx.directorsByMovie[b.id] || [];
  const sharedDirector = dirA.find((d) => dirB.includes(d));
  if (sharedDirector) {
    raw += 36;
    reasons.push({
      type: 'director',
      labelEn: `Same director (${a.director})`,
      labelRu: `Тот же режиссёр (${a.director})`,
    });
  }

  // 3. Specific non-generic genres (ignore overly broad "Drama" / "Action")
  const genresA = (a.genres || []).map((g) => g.toLowerCase()).filter((g) => !GENERIC_GENRES.has(g));
  const genresB = (b.genres || []).map((g) => g.toLowerCase()).filter((g) => !GENERIC_GENRES.has(g));
  const sharedSpecificGenres = genresA.filter((g) => genresB.includes(g));
  if (sharedSpecificGenres.length > 0) {
    raw += Math.min(24, sharedSpecificGenres.length * 10);
    const displayGenre = (a.genres || []).find(
      (g) => g.toLowerCase() === sharedSpecificGenres[0]
    );
    if (displayGenre && reasons.length < 3) {
      reasons.push({
        type: 'genre',
        labelEn: displayGenre,
        labelRu: displayGenre,
      });
    }
  }

  // 4. Thematic club categories (suppress generic quality buckets like "Top IMDb", "Rare & Cult", "Masterpieces")
  const sharedCats = a.categoryIds.filter((cid) => b.categoryIds.includes(cid));
  const thematicCats = sharedCats.filter((cid) => {
    const name = ctx.categoryById[cid]?.name || '';
    return name && !GENERIC_CATEGORY_RE.test(name);
  });
  if (thematicCats.length > 0) {
    raw += Math.min(22, thematicCats.length * 12);
    const catNames = thematicCats
      .slice(0, 2)
      .map((cid) => ctx.categoryById[cid]?.name)
      .filter(Boolean)
      .join(' · ');
    if (catNames && reasons.length < 3) {
      reasons.push({
        type: 'category',
        labelEn: catNames,
        labelRu: catNames,
      });
    }
  } else if (sharedCats.length > 0) {
    // Generic quality bucket gives only a tiny tie-breaker (+3)
    raw += 3;
  }

  // 5. Shared curated club collections (thematic collections like "Elevated Horror", "Absurd & Lanthimos")
  const colsA = ctx.collectionsByMovie[a.id] || [];
  const colsB = ctx.collectionsByMovie[b.id] || [];
  const sharedCol = colsA.find(
    (ca) => !GENERIC_CATEGORY_RE.test(ca.name) && colsB.some((cb) => cb.id === ca.id)
  );
  if (sharedCol) {
    raw += 18;
    if (reasons.length < 3) {
      reasons.push({
        type: 'collection',
        labelEn: `In "${sharedCol.name}"`,
        labelRu: `Подборка «${sharedCol.name}»`,
      });
    }
  }

  // 6. Synopsis / thematic keyword overlap (specific 5+ char words)
  const kwA = ctx.keywordsByMovie[a.id];
  const kwB = ctx.keywordsByMovie[b.id];
  if (kwA && kwB && kwA.size > 0 && kwB.size > 0) {
    let overlap = 0;
    kwA.forEach((w) => {
      if (kwB.has(w)) overlap += 1;
    });
    if (overlap >= 2) {
      raw += Math.min(22, overlap * 6);
      if (reasons.length < 2) {
        reasons.push({
          type: 'theme',
          labelEn: 'Shared story elements',
          labelRu: 'Общие элементы сюжета',
        });
      }
    }
  }

  // 7. Collaborative club signal (secondary booster, never overrides mismatched plots alone)
  const loversA = ctx.loversByMovie[a.id];
  const loversB = ctx.loversByMovie[b.id];
  if (loversA && loversB && raw >= 14) {
    let sharedLovers = 0;
    loversA.forEach((uid) => {
      if (loversB.has(uid)) sharedLovers += 1;
    });
    if (sharedLovers > 0) {
      raw += Math.min(12, 6 + sharedLovers * 3);
      if (reasons.length < 3) {
        reasons.push({
          type: 'club',
          labelEn: sharedLovers > 1 ? `Loved by ${sharedLovers} members` : 'Club taste match',
          labelRu: sharedLovers > 1 ? `Любят ${sharedLovers} участника` : 'Совпадение вкусов клуба',
        });
      }
    }
  }

  // Penalty if BOTH movies have strong detected plot motifs, NO motifs overlap, no DB link, and different directors
  if (
    !fromDatabase &&
    !sharedDirector &&
    motifsA.length > 0 &&
    motifsB.length > 0 &&
    sharedMotifs.length === 0
  ) {
    raw = Math.round(raw * 0.45);
  }

  // Minor tie-breakers only when there is already a real semantic connection
  if (raw >= 16) {
    if (a.mediaType === b.mediaType) raw += 3;
    if (a.year && b.year && Math.abs(a.year - b.year) <= 6) raw += 4;
  }

  const score = Math.max(0, Math.min(99, Math.round(raw)));
  return { score, reasons: reasons.slice(0, 3), fromDatabase };
}

export function getSimilarMovies(
  targetId: string,
  allMovies: Movie[],
  collections: MovieCollection[],
  categories: Category[],
  ratings: MovieRating[],
  criteria: Criterion[],
  limit = 8,
  connections: MovieConnection[] = []
): SimilarMovieMatch[] {
  const target = allMovies.find((m) => m.id === targetId);
  if (!target) return [];

  const ctx = createSimilarityContext(
    allMovies,
    collections,
    categories,
    ratings,
    criteria,
    connections
  );

  return allMovies
    .filter((m) => m.id !== targetId)
    .map((m) => {
      const { score, reasons, fromDatabase } = scorePair(target, m, ctx);
      return { movie: m, score, reasons, fromDatabase };
    })
    .filter((match) => match.score >= 14 || match.fromDatabase)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/**
 * Builds an Obsidian-style nested radial similarity graph around `centerId`.
 * Prioritizes storyline/plot motifs, director, and persisted Wikidata/manual DB connections.
 */
export function buildNestedSimilarityGraph(
  centerId: string,
  allMovies: Movie[],
  collections: MovieCollection[],
  categories: Category[],
  ratings: MovieRating[],
  criteria: Criterion[],
  options?: {
    depth?: 1 | 2;
    primaryCount?: number;
    nestedPerPrimary?: number;
    innerRadius?: number;
    outerRadius?: number;
    connections?: MovieConnection[];
  }
): NestedGraphData | null {
  const center = allMovies.find((m) => m.id === centerId);
  if (!center) return null;

  const depth = options?.depth ?? 2;
  const primaryCount = options?.primaryCount ?? 7;
  const nestedPerPrimary = options?.nestedPerPrimary ?? 2;
  const innerRadius = options?.innerRadius ?? 205;
  const outerRadius = options?.outerRadius ?? 385;

  const ctx = createSimilarityContext(
    allMovies,
    collections,
    categories,
    ratings,
    criteria,
    options?.connections || []
  );

  const rankedFor = (source: Movie, exclude: Set<string>, take: number, allowLooseFallback = false) => {
    const scored = allMovies
      .filter((m) => m.id !== source.id && !exclude.has(m.id))
      .map((m) => {
        const { score, reasons, fromDatabase } = scorePair(source, m, ctx);
        return { movie: m, score, reasons, fromDatabase };
      })
      .sort((a, b) => b.score - a.score);

    const strong = scored.filter((item) => item.score >= 16 || item.fromDatabase);
    if (strong.length >= Math.min(3, take) || !allowLooseFallback) {
      return strong.slice(0, take);
    }
    // Guarantee even an unusual movie still shows its closest club connections (score >= 8)
    return scored.filter((item) => item.score >= 8 || item.fromDatabase).slice(0, take);
  };

  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  const usedIds = new Set<string>([center.id]);
  const edgeKeys = new Set<string>();

  const addEdge = (
    a: string,
    b: string,
    score: number,
    kind: GraphEdge['kind'],
    reasons: SimilarityReason[],
    fromDatabase = false
  ) => {
    const key = a < b ? `${a}::${b}` : `${b}::${a}`;
    if (edgeKeys.has(key)) return;
    edgeKeys.add(key);
    edges.push({ id: key, source: a, target: b, score, kind, reasons, fromDatabase });
  };

  // Depth 0: Center node
  nodes.push({
    id: center.id,
    movie: center,
    depth: 0,
    x: 0,
    y: 0,
    radius: 40,
    color: getPrimaryCategoryColor(center, categories),
    similarityToCenter: 100,
  });

  // Depth 1: Direct storyline-similar movies
  const primaries = rankedFor(center, usedIds, primaryCount, true);
  const primaryAngleStep = primaries.length > 0 ? (Math.PI * 2) / primaries.length : 0;
  const startAngle = -Math.PI / 2;

  const primaryNodes: Array<{ node: GraphNode; angle: number }> = [];

  primaries.forEach((match, idx) => {
    usedIds.add(match.movie.id);
    const angle = startAngle + idx * primaryAngleStep;
    const distScale = 1.08 - (match.score / 100) * 0.2;
    const r = innerRadius * distScale;
    const node: GraphNode = {
      id: match.movie.id,
      movie: match.movie,
      depth: 1,
      x: Math.cos(angle) * r,
      y: Math.sin(angle) * r,
      radius: 28,
      color: getPrimaryCategoryColor(match.movie, categories),
      similarityToCenter: match.score,
      parentId: center.id,
      reasons: match.reasons,
      fromDatabase: match.fromDatabase,
    };
    nodes.push(node);
    primaryNodes.push({ node, angle });
    addEdge(center.id, match.movie.id, match.score, 'primary', match.reasons, match.fromDatabase);
  });

  // Depth 2: Nested suggestions branching off each primary suggestion
  if (depth === 2 && primaryNodes.length > 0) {
    const sectorSpread = Math.min(0.42, primaryAngleStep * 0.72);
    primaryNodes.forEach(({ node: pNode, angle: pAngle }) => {
      const nestedMatches = rankedFor(pNode.movie, usedIds, nestedPerPrimary, false);
      nestedMatches.forEach((nMatch, nIdx) => {
        usedIds.add(nMatch.movie.id);
        const offset =
          nestedMatches.length === 1
            ? 0
            : ((nIdx / (nestedMatches.length - 1)) - 0.5) * sectorSpread;
        const angle = pAngle + offset;
        const r = outerRadius + (nIdx % 2 === 0 ? -12 : 18);
        const centerRel = scorePair(center, nMatch.movie, ctx);

        nodes.push({
          id: nMatch.movie.id,
          movie: nMatch.movie,
          depth: 2,
          x: Math.cos(angle) * r,
          y: Math.sin(angle) * r,
          radius: 21,
          color: getPrimaryCategoryColor(nMatch.movie, categories),
          similarityToCenter: centerRel.score,
          parentId: pNode.id,
          reasons: nMatch.reasons,
          fromDatabase: nMatch.fromDatabase,
        });
        addEdge(
          pNode.id,
          nMatch.movie.id,
          nMatch.score,
          'nested',
          nMatch.reasons,
          nMatch.fromDatabase
        );
      });
    });
  }

  // Selective semantic cross-connections (capped so the graph stays clean and legible, never a 150-edge hairball)
  const crossCandidates: Array<{
    a: string;
    b: string;
    score: number;
    reasons: SimilarityReason[];
    fromDatabase: boolean;
  }> = [];

  for (let i = 1; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i];
      const b = nodes[j];
      const key = a.id < b.id ? `${a.id}::${b.id}` : `${b.id}::${a.id}`;
      if (edgeKeys.has(key)) continue;
      const { score, reasons, fromDatabase } = scorePair(a.movie, b.movie, ctx);
      if (fromDatabase || score >= 52) {
        crossCandidates.push({ a: a.id, b: b.id, score, reasons, fromDatabase });
      }
    }
  }

  crossCandidates.sort((x, y) => {
    if (x.fromDatabase !== y.fromDatabase) return x.fromDatabase ? -1 : 1;
    return y.score - x.score;
  });

  const crossCountByNode: Record<string, number> = {};
  let addedCross = 0;
  for (const cand of crossCandidates) {
    if (!cand.fromDatabase && addedCross >= 14) break;
    const ca = crossCountByNode[cand.a] || 0;
    const cb = crossCountByNode[cand.b] || 0;
    if (!cand.fromDatabase && (ca >= 3 || cb >= 3)) continue;
    addEdge(cand.a, cand.b, cand.score, 'cross', cand.reasons, cand.fromDatabase);
    crossCountByNode[cand.a] = ca + 1;
    crossCountByNode[cand.b] = cb + 1;
    addedCross += 1;
  }

  // Gentle collision relaxation so outer nodes never overlap
  for (let iter = 0; iter < 18; iter++) {
    for (let i = 1; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.01;
        const minDist = a.radius + b.radius + 42;
        if (dist < minDist) {
          const push = (minDist - dist) * 0.35;
          const ux = dx / dist;
          const uy = dy / dist;
          if (a.depth === 2) {
            a.x -= ux * push;
            a.y -= uy * push;
          }
          if (b.depth === 2) {
            b.x += ux * push;
            b.y += uy * push;
          }
        }
      }
    }
  }

  return { centerId: center.id, nodes, edges };
}
