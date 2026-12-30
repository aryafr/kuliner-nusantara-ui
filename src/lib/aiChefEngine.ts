import {
  ADDONS,
  ALL_ADDONS,
  DISHES,
  DRINK_ADDONS,
  SNACK_ADDONS,
  formatRupiah,
} from '../data/menu';
import type {
  AddonItem,
  CategoryId,
  ChatMessage,
  ChatRecommendation,
  DishItem,
  RegionStampKey,
  SpiceLevel,
} from '../types/food';

export interface DishKnowledge {
  aliases: string[];
  cityTags: string[];
  proteins: ('ayam' | 'sapi' | 'ikan' | 'telur' | 'sayur')[];
  ingredients: string[];
  attributes: (
    | 'berkuah'
    | 'kering'
    | 'hangat'
    | 'dingin'
    | 'manis'
    | 'gurih'
    | 'segar'
    | 'smoky'
    | 'herbal'
    | 'vegetarian'
    | 'santan'
    | 'susu'
    | 'kafein'
    | 'sarapan'
    | 'makan-siang'
    | 'sore'
    | 'makan-malam'
    | 'hujan'
    | 'panas'
    | 'anak'
  )[];
  recommendedAddonId?: string;
}

/**
 * Kamus pengetahuan lengkap untuk seluruh 34 hidangan LokaRasa.
 * Mencakup sinonim/typo populer, kota asal, protein, bahan utama, sifat rasa/suhu,
 * hingga add-on pendamping yang 100% sesuai kategori hidangannya.
 */
const DISH_KNOWLEDGE: Record<string, DishKnowledge> = {
  // === NUSANTARA ===
  'rendang-padang': {
    aliases: ['rendang', 'randang', 'daging padang', 'masakan padang', 'nasi padang'],
    cityTags: ['padang', 'minang', 'sumatera', 'sumatra', 'sumbar', 'bukittinggi'],
    proteins: ['sapi'],
    ingredients: ['sapi', 'daging', 'santan', 'sambal ijo', 'daun singkong', 'nasi', 'rempah'],
    attributes: ['kering', 'hangat', 'gurih', 'santan', 'makan-siang', 'makan-malam'],
    recommendedAddonId: 'sambal-ijo',
  },
  'nasi-goreng-kampung': {
    aliases: ['nasi goreng', 'nasgor', 'nasgor kampung', 'nasi goreng kampung'],
    cityTags: ['jakarta', 'betawi', 'jawa'],
    proteins: ['ayam', 'telur'],
    ingredients: ['nasi', 'telur', 'sate', 'ayam', 'kemangi', 'tomat', 'timun'],
    attributes: ['kering', 'hangat', 'gurih', 'sarapan', 'makan-siang', 'makan-malam'],
    recommendedAddonId: 'kerupuk-udang',
  },
  'soto-betawi': {
    aliases: ['soto', 'soto betawi', 'soto daging', 'soto santan'],
    cityTags: ['jakarta', 'betawi', 'jawa'],
    proteins: ['sapi'],
    ingredients: ['sapi', 'daging', 'santan', 'kentang', 'emping', 'kapulaga', 'serai', 'kuah'],
    attributes: ['berkuah', 'hangat', 'gurih', 'santan', 'makan-siang', 'makan-malam', 'hujan', 'anak'],
    recommendedAddonId: 'nasi-uduk',
  },
  'rawon-surabaya': {
    aliases: ['rawon', 'rawon surabaya', 'sup hitam', 'kuah hitam', 'kluwek'],
    cityTags: ['surabaya', 'jatim', 'jawa timur', 'jawa'],
    proteins: ['sapi', 'telur'],
    ingredients: ['sapi', 'daging', 'kluwek', 'telur asin', 'tauge', 'jeruk nipis', 'kuah'],
    attributes: ['berkuah', 'hangat', 'gurih', 'makan-siang', 'makan-malam', 'hujan', 'anak'],
    recommendedAddonId: 'kerupuk-udang',
  },
  'gado-gado-jakarta': {
    aliases: ['gado gado', 'gado-gado', 'gadogado', 'salad indonesia', 'lotek', 'pecel'],
    cityTags: ['jakarta', 'betawi', 'jawa'],
    proteins: ['sayur', 'telur'],
    ingredients: ['sayur', 'bayam', 'tauge', 'buncis', 'tahu', 'tempe', 'telur', 'kacang', 'kerupuk'],
    attributes: ['kering', 'segar', 'gurih', 'vegetarian', 'makan-siang', 'anak'],
    recommendedAddonId: 'kerupuk-udang',
  },
  'nasi-uduk-betawi': {
    aliases: ['nasi uduk', 'uduk', 'nasi uduk betawi', 'ayam goreng'],
    cityTags: ['jakarta', 'betawi', 'jawa'],
    proteins: ['ayam', 'telur'],
    ingredients: ['nasi', 'santan', 'pandan', 'ayam', 'tempe', 'orek', 'telur', 'kacang'],
    attributes: ['kering', 'hangat', 'gurih', 'santan', 'sarapan', 'makan-siang', 'makan-malam'],
    recommendedAddonId: 'sambal-terasi',
  },
  'bakso-malang': {
    aliases: ['bakso', 'baso', 'bakso malang', 'baso malang', 'bakwan malang', 'mie bakso'],
    cityTags: ['malang', 'jatim', 'jawa timur', 'jawa'],
    proteins: ['sapi'],
    ingredients: ['bakso', 'sapi', 'pangsit', 'tahu', 'mi', 'mie', 'pokcoy', 'kaldu', 'kuah'],
    attributes: ['berkuah', 'hangat', 'gurih', 'makan-siang', 'sore', 'makan-malam', 'hujan', 'anak'],
    recommendedAddonId: 'kerupuk-udang',
  },
  'sate-ayam-madura': {
    aliases: ['sate madura', 'sate ayam', 'sate ayam madura', 'sate kacang'],
    cityTags: ['madura', 'jatim', 'jawa timur', 'jawa'],
    proteins: ['ayam'],
    ingredients: ['ayam', 'sate', 'kacang', 'kecap', 'bawang goreng'],
    attributes: ['kering', 'hangat', 'gurih', 'manis', 'smoky', 'makan-siang', 'makan-malam', 'anak'],
    recommendedAddonId: 'nasi-uduk',
  },
  'ayam-bakar-taliwang': {
    aliases: ['ayam taliwang', 'taliwang', 'ayam bakar lombok', 'ayam lombok'],
    cityTags: ['lombok', 'ntb', 'mataram', 'sasak', 'nusa tenggara'],
    proteins: ['ayam'],
    ingredients: ['ayam', 'bayam', 'selada', 'tomat', 'lalapan', 'rempah'],
    attributes: ['kering', 'hangat', 'gurih', 'smoky', 'makan-siang', 'makan-malam'],
    recommendedAddonId: 'sambal-terasi',
  },
  'kari-telur-nusantara': {
    aliases: ['kari telur', 'kare telur', 'kari', 'kare', 'telur balado', 'tempe bacem'],
    cityTags: ['yogyakarta', 'jogja', 'yogya', 'diy', 'jawa'],
    proteins: ['telur', 'sayur'],
    ingredients: ['telur', 'tempe', 'bacem', 'tomat', 'timun', 'kemangi', 'lalapan', 'kari'],
    attributes: ['berkuah', 'hangat', 'gurih', 'vegetarian', 'makan-siang', 'makan-malam'],
    recommendedAddonId: 'kerupuk-udang',
  },

  // === BAKARAN ===
  'sate-lilit-bali': {
    aliases: ['sate lilit', 'lilit', 'sate bali', 'base genep', 'sambal matah'],
    cityTags: ['bali', 'denpasar', 'ubud', 'dewata', 'jimbaran'],
    proteins: ['ikan'],
    ingredients: ['ikan', 'serai', 'sambal matah', 'jeruk limau', 'rempah', 'sate'],
    attributes: ['kering', 'hangat', 'gurih', 'segar', 'smoky', 'makan-siang', 'makan-malam'],
    recommendedAddonId: 'sambal-matah',
  },
  'ayam-panggang-madu': {
    aliases: ['ayam madu', 'ayam bakar madu', 'ayam panggang', 'ayam panggang madu'],
    cityTags: ['bandung', 'sunda', 'jabar', 'jawa barat', 'jawa'],
    proteins: ['ayam'],
    ingredients: ['ayam', 'madu', 'ketumbar', 'selada', 'timun', 'kecap'],
    attributes: ['kering', 'hangat', 'manis', 'gurih', 'smoky', 'makan-siang', 'makan-malam', 'anak'],
    recommendedAddonId: 'nasi-uduk',
  },
  'sate-taichan-pedas': {
    aliases: ['sate taichan', 'taichan', 'sate putih', 'sate rawit'],
    cityTags: ['jakarta', 'betawi', 'jawa'],
    proteins: ['ayam'],
    ingredients: ['ayam', 'sate', 'bawang putih', 'jeruk nipis', 'cabai rawit', 'rawit'],
    attributes: ['kering', 'hangat', 'gurih', 'smoky', 'makan-siang', 'makan-malam'],
    recommendedAddonId: 'sambal-matah',
  },
  'iga-bakar-madu': {
    aliases: ['iga bakar', 'iga', 'iga madu', 'iga sapi', 'ribs'],
    cityTags: ['surabaya', 'jatim', 'jawa timur', 'jawa'],
    proteins: ['sapi'],
    ingredients: ['iga', 'sapi', 'daging', 'madu', 'kecap', 'selada', 'jeruk nipis'],
    attributes: ['kering', 'hangat', 'manis', 'gurih', 'smoky', 'makan-siang', 'makan-malam'],
    recommendedAddonId: 'nasi-uduk',
  },
  'sate-maranggi': {
    aliases: ['sate maranggi', 'maranggi', 'sate sapi', 'sate purwakarta'],
    cityTags: ['purwakarta', 'bandung', 'sunda', 'jabar', 'jawa barat', 'jawa'],
    proteins: ['sapi'],
    ingredients: ['sapi', 'daging', 'sate', 'ketumbar', 'kecap', 'tomat', 'bawang merah'],
    attributes: ['kering', 'hangat', 'manis', 'gurih', 'smoky', 'makan-siang', 'makan-malam'],
    recommendedAddonId: 'nasi-uduk',
  },
  'gurame-bakar-kecap': {
    aliases: ['gurame bakar', 'gurame', 'gurami', 'ikan bakar', 'ikan manado', 'masakan manado'],
    cityTags: ['manado', 'sulawesi', 'sulut', 'sulawesi utara', 'minahasa'],
    proteins: ['ikan'],
    ingredients: ['ikan', 'gurame', 'kecap', 'kemangi', 'limau', 'rempah'],
    attributes: ['kering', 'hangat', 'manis', 'gurih', 'smoky', 'makan-siang', 'makan-malam'],
    recommendedAddonId: 'sambal-matah',
  },

  // === JAJANAN ===
  'klepon-pandan': {
    aliases: ['klepon', 'kelepon', 'klepon pandan', 'kue klepon', 'onde onde'],
    cityTags: ['solo', 'surakarta', 'jateng', 'jawa tengah', 'jawa'],
    proteins: [],
    ingredients: ['ketan', 'pandan', 'gula aren', 'aren', 'kelapa'],
    attributes: ['kering', 'manis', 'vegetarian', 'sarapan', 'sore', 'anak'],
    recommendedAddonId: 'kelapa-parut',
  },
  'pisang-goreng-keju': {
    aliases: ['pisang goreng', 'pisgor', 'pisang keju', 'pisang kipas', 'pisang epe', 'sanggar'],
    cityTags: ['makassar', 'makasar', 'sulawesi', 'sulsel', 'sulawesi selatan', 'bugis'],
    proteins: [],
    ingredients: ['pisang', 'keju', 'gula aren', 'aren'],
    attributes: ['kering', 'hangat', 'manis', 'vegetarian', 'sarapan', 'sore', 'hujan', 'anak'],
    recommendedAddonId: 'keju-parut',
  },
  'martabak-pandan': {
    aliases: ['martabak', 'martabak manis', 'terang bulan', 'hoklopan', 'martabak pandan'],
    cityTags: ['bandung', 'sunda', 'jabar', 'jawa barat', 'jawa'],
    proteins: [],
    ingredients: ['pandan', 'keju', 'cokelat', 'coklat', 'kacang', 'susu'],
    attributes: ['kering', 'hangat', 'manis', 'susu', 'vegetarian', 'sore', 'makan-malam', 'anak'],
    recommendedAddonId: 'keju-parut',
  },
  'dadar-gulung-pandan': {
    aliases: ['dadar gulung', 'kue dadar', 'dadar pandan'],
    cityTags: ['yogyakarta', 'jogja', 'yogya', 'diy', 'jawa'],
    proteins: [],
    ingredients: ['pandan', 'kelapa', 'unti', 'gula merah', 'aren'],
    attributes: ['kering', 'manis', 'vegetarian', 'sarapan', 'sore', 'anak'],
    recommendedAddonId: 'kelapa-parut',
  },
  'serabi-solo': {
    aliases: ['serabi', 'surabi', 'srabi', 'serabi solo', 'notosuman'],
    cityTags: ['solo', 'surakarta', 'jateng', 'jawa tengah', 'jawa'],
    proteins: [],
    ingredients: ['santan', 'pandan', 'pisang', 'cokelat', 'coklat'],
    attributes: ['kering', 'hangat', 'manis', 'santan', 'vegetarian', 'sarapan', 'sore', 'anak'],
    recommendedAddonId: 'cokelat-meses',
  },
  'kue-lupis': {
    aliases: ['kue lupis', 'lupis', 'lopis', 'ketan lupis'],
    cityTags: ['yogyakarta', 'jogja', 'yogya', 'diy', 'jawa'],
    proteins: [],
    ingredients: ['ketan', 'kelapa', 'gula aren', 'aren', 'kinca', 'pandan'],
    attributes: ['kering', 'manis', 'vegetarian', 'sarapan', 'sore', 'anak'],
    recommendedAddonId: 'ekstra-aren',
  },
  'bika-ambon': {
    aliases: ['bika ambon', 'bika', 'kue medan', 'kue bersarang'],
    cityTags: ['padang', 'medan', 'sumatera', 'sumatra', 'sumut', 'sumbar'],
    proteins: [],
    ingredients: ['pandan', 'daun jeruk', 'serai', 'santan'],
    attributes: ['kering', 'hangat', 'manis', 'santan', 'vegetarian', 'sarapan', 'sore', 'anak'],
    recommendedAddonId: 'ekstra-aren',
  },

  // === MINUMAN ===
  'es-kopi-gula-aren': {
    aliases: ['kopi aren', 'es kopi', 'kopi susu', 'kopi gula aren', 'kopi', 'coffee', 'ngopi'],
    cityTags: ['jakarta', 'betawi', 'jawa'],
    proteins: [],
    ingredients: ['kopi', 'espresso', 'susu', 'gula aren', 'aren'],
    attributes: ['dingin', 'manis', 'susu', 'kafein', 'vegetarian', 'sarapan', 'makan-siang', 'sore', 'panas'],
    recommendedAddonId: 'ekstra-aren',
  },
  'wedang-jahe-rempah': {
    aliases: ['wedang jahe', 'jahe hangat', 'jahe', 'minuman jahe', 'teh jahe'],
    cityTags: ['yogyakarta', 'jogja', 'yogya', 'diy', 'jawa'],
    proteins: [],
    ingredients: ['jahe', 'serai', 'kayu manis', 'bunga lawang', 'jeruk nipis', 'rempah'],
    attributes: ['hangat', 'herbal', 'segar', 'vegetarian', 'makan-malam', 'hujan'],
  },
  'es-cendol-dawet': {
    aliases: ['es cendol', 'cendol', 'es dawet', 'dawet', 'dawet ayu'],
    cityTags: ['bandung', 'sunda', 'jabar', 'jawa barat', 'jawa'],
    proteins: [],
    ingredients: ['cendol', 'pandan', 'santan', 'nangka', 'gula aren', 'aren'],
    attributes: ['dingin', 'manis', 'segar', 'santan', 'vegetarian', 'makan-siang', 'sore', 'panas', 'anak'],
    recommendedAddonId: 'topping-nangka',
  },
  'es-teh-tarik': {
    aliases: ['es teh tarik', 'teh tarik', 'teh susu', 'es teh', 'milk tea'],
    cityTags: ['padang', 'aceh', 'sumatera', 'sumatra', 'melayu'],
    proteins: [],
    ingredients: ['teh', 'susu', 'rempah'],
    attributes: ['dingin', 'manis', 'susu', 'kafein', 'vegetarian', 'makan-siang', 'sore', 'panas', 'anak'],
    recommendedAddonId: 'biji-selasih',
  },
  'es-kuwut-bali': {
    aliases: ['es kuwut', 'kuwut', 'es kuwut bali', 'es melon', 'es kelapa melon'],
    cityTags: ['bali', 'denpasar', 'ubud', 'dewata'],
    proteins: [],
    ingredients: ['kelapa', 'kelapa muda', 'melon', 'selasih', 'jeruk nipis'],
    attributes: ['dingin', 'segar', 'manis', 'vegetarian', 'makan-siang', 'sore', 'panas', 'anak'],
    recommendedAddonId: 'biji-selasih',
  },
  'es-campur-nusantara': {
    aliases: ['es campur', 'es teler', 'es serut', 'es buah', 'es alpukat'],
    cityTags: ['jakarta', 'betawi', 'jawa'],
    proteins: [],
    ingredients: ['alpukat', 'nangka', 'cincau', 'kolang kaling', 'kelapa', 'cocopandan', 'santan'],
    attributes: ['dingin', 'manis', 'segar', 'santan', 'vegetarian', 'makan-siang', 'sore', 'panas', 'anak'],
    recommendedAddonId: 'topping-nangka',
  },
  'es-cincau-aren': {
    aliases: ['es cincau', 'cincau', 'cincau susu', 'cincau aren'],
    cityTags: ['bandung', 'sunda', 'jabar', 'jawa barat', 'jawa'],
    proteins: [],
    ingredients: ['cincau', 'susu', 'gula aren', 'aren', 'herbal'],
    attributes: ['dingin', 'manis', 'segar', 'herbal', 'susu', 'vegetarian', 'makan-siang', 'sore', 'panas', 'anak'],
    recommendedAddonId: 'ekstra-aren',
  },
  'es-jeruk-kelapa': {
    aliases: ['jeruk kelapa', 'es jeruk', 'es kelapa', 'es degan', 'kelapa muda', 'jus jeruk'],
    cityTags: ['lombok', 'ntb', 'mataram', 'nusa tenggara'],
    proteins: [],
    ingredients: ['jeruk', 'kelapa', 'kelapa muda', 'vitamin c'],
    attributes: ['dingin', 'segar', 'manis', 'vegetarian', 'makan-siang', 'sore', 'panas', 'anak'],
    recommendedAddonId: 'biji-selasih',
  },
  'wedang-uwuh': {
    aliases: ['wedang uwuh', 'uwuh', 'secang', 'minuman keraton', 'wedang rempah'],
    cityTags: ['yogyakarta', 'jogja', 'yogya', 'diy', 'jawa'],
    proteins: [],
    ingredients: ['secang', 'jahe', 'cengkeh', 'kayu manis', 'kapulaga', 'gula batu', 'rempah'],
    attributes: ['hangat', 'herbal', 'vegetarian', 'makan-malam', 'hujan'],
  },
  'pandan-latte': {
    aliases: ['pandan latte', 'latte', 'oat latte', 'pandan oat', 'minuman modern'],
    cityTags: ['bali', 'ubud', 'denpasar', 'dewata'],
    proteins: [],
    ingredients: ['pandan', 'oat', 'oat milk', 'gula aren', 'aren'],
    attributes: ['dingin', 'manis', 'vegetarian', 'sarapan', 'makan-siang', 'sore', 'panas', 'anak'],
    recommendedAddonId: 'ekstra-aren',
  },
  'bajigur-sunda': {
    aliases: ['bajigur', 'bajigur sunda', 'bandrek', 'minuman sunda'],
    cityTags: ['bandung', 'sunda', 'jabar', 'jawa barat', 'pasundan', 'jawa'],
    proteins: [],
    ingredients: ['santan', 'gula aren', 'aren', 'jahe', 'pandan', 'kolang kaling'],
    attributes: ['hangat', 'manis', 'santan', 'herbal', 'vegetarian', 'sore', 'makan-malam', 'hujan'],
    recommendedAddonId: 'ekstra-aren',
  },
};

const REGION_DICTIONARY: { key: RegionStampKey; label: string; keywords: string[] }[] = [
  {
    key: 'sulawesi',
    label: 'Sulawesi',
    keywords: [
      'sulawesi',
      'makassar',
      'makasar',
      'manado',
      'minahasa',
      'bugis',
      'toraja',
      'sulsel',
      'sulut',
      'gorontalo',
      'kendari',
      'palu',
    ],
  },
  {
    key: 'bali',
    label: 'Bali',
    keywords: ['bali', 'ubud', 'denpasar', 'kuta', 'canggu', 'seminyak', 'jimbaran', 'dewata'],
  },
  {
    key: 'lombok',
    label: 'Lombok / NTB',
    keywords: ['lombok', 'ntb', 'mataram', 'sasak', 'sumbawa', 'nusa tenggara'],
  },
  {
    key: 'padang',
    label: 'Sumatera / Padang',
    keywords: [
      'padang',
      'minang',
      'sumatera',
      'sumatra',
      'sumbar',
      'bukittinggi',
      'medan',
      'aceh',
      'sumut',
      'melayu',
    ],
  },
  {
    key: 'jawa',
    label: 'Jawa',
    keywords: [
      'jawa',
      'jakarta',
      'betawi',
      'bandung',
      'sunda',
      'pasundan',
      'purwakarta',
      'jabar',
      'jogja',
      'yogya',
      'yogyakarta',
      'solo',
      'surakarta',
      'jateng',
      'surabaya',
      'malang',
      'madura',
      'jatim',
    ],
  },
];

const UNSUPPORTED_REGIONS: { label: string; keywords: string[] }[] = [
  { label: 'Kalimantan', keywords: ['kalimantan', 'banjar', 'banjarmasin', 'pontianak', 'balikpapan', 'samarinda', 'dayak'] },
  { label: 'Papua & Maluku', keywords: ['papua', 'papeda', 'jayapura', 'maluku', 'ambon', 'ternate'] },
  { label: 'Palembang / Bangka / Lampung', keywords: ['palembang', 'pempek', 'bangka', 'belitung', 'lampung', 'bengkulu', 'jambi', 'riau', 'batam'] },
  { label: 'Jepang', keywords: ['jepang', 'sushi', 'ramen', 'udon', 'katsu', 'matcha', 'takoyaki'] },
  { label: 'Korea', keywords: ['korea', 'korean', 'kimchi', 'tteokbokki', 'ramyeon', 'bibimbap'] },
  { label: 'Western / Italia', keywords: ['western', 'pizza', 'burger', 'pasta', 'steak', 'spaghetti', 'lasagna'] },
  { label: 'Thailand / Vietnam', keywords: ['thailand', 'thai', 'tom yum', 'tomyam', 'pho', 'vietnam'] },
];

const CITY_SUBTAGS = [
  'makassar',
  'makasar',
  'manado',
  'solo',
  'surakarta',
  'jogja',
  'yogya',
  'yogyakarta',
  'surabaya',
  'malang',
  'madura',
  'bandung',
  'sunda',
  'purwakarta',
  'jakarta',
  'betawi',
  'medan',
  'aceh',
  'padang',
  'minang',
  'ubud',
  'denpasar',
  'lombok',
];

function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s.<>-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function hasAnyWord(text: string, terms: string[]): boolean {
  return terms.some((t) => {
    if (t.includes(' ')) return text.includes(t);
    const re = new RegExp(`(?:^|\\s)${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:$|\\s)`, 'i');
    return re.test(text);
  });
}

function parsePrepMinutes(prepTime: string): number {
  const m = prepTime.match(/(\d+)/);
  return m ? Number(m[1]) : 15;
}

interface ParsedIntent {
  raw: string;
  norm: string;
  isGreeting: boolean;
  isThanks: boolean;
  isMenuOverview: boolean;
  isPromoQuery: boolean;
  isOrderInfoQuery: boolean;
  isAskAlternative: boolean;
  isPairingQuery: boolean;
  isNutritionQuery: boolean;
  isComboQuery: boolean;

  directDishIds: string[];
  categories: CategoryId[];
  regionKey: RegionStampKey | null;
  regionLabel: string | null;
  cityTag: string | null;
  unsupportedRegion: string | null;

  maxBudget: number | null;
  minBudget: number | null;
  maxCalories: number | null;

  wantsSpicy: boolean;
  wantsNoSpicy: boolean;
  wantsNoPeanut: boolean;
  wantsNoCoconut: boolean;
  wantsNoDairy: boolean;
  wantsVegetarian: boolean;
  wantsLowCal: boolean;

  wantsWarm: boolean;
  wantsCold: boolean;
  wantsBroth: boolean;
  wantsSweet: boolean;
  wantsSavory: boolean;
  wantsFresh: boolean;
  wantsHerbal: boolean;
  wantsCaffeine: boolean;
  wantsForKids: boolean;

  wantsCheapest: boolean;
  wantsPremium: boolean;
  wantsFastest: boolean;

  proteins: ('ayam' | 'sapi' | 'ikan' | 'telur' | 'sayur')[];
  ingredients: string[];
  occasions: ('sarapan' | 'makan-siang' | 'sore' | 'makan-malam' | 'hujan' | 'panas')[];
}

function parseQuery(raw: string): ParsedIntent {
  const norm = normalizeText(raw);

  // Negation-aware spice detection
  const wantsNoSpicy =
    /(?:tidak|tak|gak|ga|nggak|enggak|gk|tanpa|no|jangan|anti|bebas|kurang|bukan)\s+(?:terlalu\s+)?(?:pedas|pedes|sambal|sambel|cabe|cabai|rawit|spicy)/.test(
      norm
    ) ||
    hasAnyWord(norm, ['tidak kuat pedas', 'ga kuat pedas', 'gak kuat pedas', 'lambung', 'maag', 'ramah anak', 'buat anak', 'untuk anak', 'anak anak']);

  const wantsSpicy =
    !wantsNoSpicy &&
    hasAnyWord(norm, ['pedas', 'pedes', 'sambal', 'sambel', 'rawit', 'nampol', 'cabe', 'cabai', 'hot', 'spicy', 'level pedas', 'rica']);

  const wantsNoPeanut =
    /(?:tanpa|tidak|gak|ga|nggak|gk|bebas|no|jangan|anti|alergi)\s+(?:kacang|peanut)/.test(norm) ||
    hasAnyWord(norm, ['alergi', 'nut free']);

  const wantsNoCoconut =
    /(?:tanpa|tidak|gak|ga|nggak|gk|bebas|no|jangan|anti)\s+(?:santan|santen|kelapa)/.test(norm) ||
    hasAnyWord(norm, ['kolesterol', 'non santan']);

  const wantsNoDairy =
    /(?:tanpa|tidak|gak|ga|nggak|gk|bebas|no|jangan|anti)\s+(?:susu|dairy|keju)/.test(norm) ||
    hasAnyWord(norm, ['lactose', 'laktosa', 'non dairy', 'oat', 'oat milk']);

  const wantsVegetarian =
    hasAnyWord(norm, ['vegetarian', 'vegan', 'nabati', 'plant based', 'tanpa daging', 'no meat', 'sayur', 'sayuran', 'salad']);

  const wantsForKids = hasAnyWord(norm, ['buat anak', 'untuk anak', 'anak anak', 'balita', 'ramah anak']);

  // Budget parsing (supports "40rb", "< 35k", "di bawah 30.000", "budget 25 ribu", "uang 30000")
  let maxBudget: number | null = null;
  let minBudget: number | null = null;
  const maxCalMatch = norm.match(/(?:bawah|maks|maksimal|max|<|<=|kurang dari)\s*(\d{2,4})\s*(?:kkal|kal|kalori|kcal)/);
  const standaloneCalMatch = norm.match(/(\d{2,4})\s*(?:kkal|kalori|kcal)/);
  const maxCalories = maxCalMatch
    ? Number(maxCalMatch[1])
    : standaloneCalMatch
      ? Number(standaloneCalMatch[1])
      : null;

  // Strip calorie expressions before budget regex so "300 kkal" isn't confused with budget
  const budgetText = norm.replace(/\d{2,4}\s*(?:kkal|kal|kalori|kcal)/g, '');
  const moneyMatch = budgetText.match(
    /(?:(di\s*atas|lebih\s*dari|minimal|min|>)\s*)?(\d+(?:[.,]\d+)?)\s*(rb|ribu|k|rupiah|rp)?/
  );
  if (moneyMatch) {
    const hasCurrencyUnit = Boolean(moneyMatch[3]);
    const hasBudgetWord =
      hasAnyWord(budgetText, ['bawah', 'maks', 'maksimal', 'max', 'budget', 'bajet', 'hemat', 'uang', 'modal', 'punya', 'sekitar', 'kisaran', 'harga', 'rp', 'dibawah']) ||
      budgetText.includes('<') ||
      budgetText.includes('>');
    if (hasCurrencyUnit || hasBudgetWord) {
      let numStr = moneyMatch[2];
      // Treat "40.000" as 40000, "2.5rb" as 2500
      let val: number;
      if (numStr.includes('.') && numStr.split('.')[1]?.length === 3) {
        val = Number(numStr.replace(/\./g, ''));
      } else {
        val = Number(numStr.replace(',', '.'));
      }
      if (val > 0) {
        if (val < 1000) val = Math.round(val * 1000);
        if (val >= 10000 && val <= 500000) {
          if (moneyMatch[1]) minBudget = val;
          else maxBudget = val;
        }
      }
    }
  }

  const wantsLowCal =
    maxCalories !== null ||
    hasAnyWord(norm, ['diet', 'kalori', 'sehat', 'ringan', 'low cal', 'lowcal', 'cutting', 'defisit', 'langsing', 'kurus', 'fit', 'rendah lemak']);

  // Direct dish match (longest alias match first)
  const directDishIds: string[] = [];
  for (const dish of DISHES) {
    const k = DISH_KNOWLEDGE[dish.id];
    const terms = [dish.name.toLowerCase(), ...(k?.aliases ?? [])];
    if (hasAnyWord(norm, terms)) {
      directDishIds.push(dish.id);
    }
  }

  // Categories
  const categories: CategoryId[] = [];
  if (
    hasAnyWord(norm, [
      'minuman',
      'minum',
      'haus',
      'dahaga',
      'kopi',
      'ngopi',
      'coffee',
      'teh',
      'wedang',
      'jahe',
      'cendol',
      'dawet',
      'kuwut',
      'cincau',
      'bajigur',
      'bandrek',
      'latte',
      'es',
      'minumannya',
    ])
  ) {
    categories.push('minuman');
  }
  if (
    hasAnyWord(norm, [
      'jajanan',
      'jajan',
      'cemilan',
      'camilan',
      'ngemil',
      'snack',
      'kue',
      'dessert',
      'pencuci mulut',
      'takjil',
      'pasar',
      'klepon',
      'martabak',
      'serabi',
      'lupis',
      'bika',
      'dadar gulung',
      'pisang goreng',
      'pisgor',
    ])
  ) {
    categories.push('jajanan');
  }
  if (
    hasAnyWord(norm, [
      'bakaran',
      'bakar',
      'panggang',
      'sate',
      'arang',
      'smoky',
      'grill',
      'bbq',
      'taichan',
      'maranggi',
      'lilit',
      'iga',
      'gurame',
    ])
  ) {
    categories.push('bakaran');
  }
  if (
    hasAnyWord(norm, [
      'nusantara',
      'makanan berat',
      'makan berat',
      'makan siang',
      'makan malam',
      'nasi',
      'lauk',
      'berkuah',
      'kuah',
      'sup',
      'sop',
      'soto',
      'rawon',
      'bakso',
      'baso',
      'rendang',
      'gado',
      'kari',
      'kenyang',
      'lapar',
      'laper',
    ])
  ) {
    categories.push('nusantara');
  }

  // Jika user menyebut "makanan" / "masakan" / "hidangan" tanpa menyebut kategori spesifik,
  // sertakan makanan non-minuman (nusantara & bakaran) agar tidak merekomendasikan es/kopi saja.
  if (
    categories.length === 0 &&
    hasAnyWord(norm, ['makanan', 'masakan', 'hidangan', 'makan']) &&
    !hasAnyWord(norm, ['minum', 'minuman'])
  ) {
    categories.push('nusantara', 'bakaran');
  }

  const isComboQuery =
    hasAnyWord(norm, ['paket', 'kombo', 'combo', 'lengkap', 'sama minum', 'dan minum', 'plus minum', 'sama es', 'dan es', 'sama jajan', 'dan jajan', 'makan minum', 'makan dan minum', 'makanan dan minuman']) ||
    (categories.includes('minuman') && (categories.includes('nusantara') || categories.includes('bakaran') || categories.includes('jajanan')));

  // Region & city detection
  let regionKey: RegionStampKey | null = null;
  let regionLabel: string | null = null;
  for (const reg of REGION_DICTIONARY) {
    if (hasAnyWord(norm, reg.keywords)) {
      regionKey = reg.key;
      regionLabel = reg.label;
      break;
    }
  }

  let cityTag: string | null = null;
  for (const city of CITY_SUBTAGS) {
    if (hasAnyWord(norm, [city])) {
      cityTag = city;
      break;
    }
  }

  let unsupportedRegion: string | null = null;
  if (!regionKey) {
    for (const u of UNSUPPORTED_REGIONS) {
      if (hasAnyWord(norm, u.keywords)) {
        unsupportedRegion = u.label;
        break;
      }
    }
  }

  // Temperature, texture, taste
  const wantsWarm = hasAnyWord(norm, ['hangat', 'anget', 'panas', 'hujan', 'gerimis', 'adem', 'masuk angin', 'flu', 'batuk', 'tenggorokan', 'demam', 'meriang']);
  const wantsCold = hasAnyWord(norm, ['es', 'dingin', 'segar', 'seger', 'gerah', 'terik', 'siang bolong', 'haus', 'dahaga', 'fresh', 'ademin']);
  const wantsBroth = hasAnyWord(norm, ['berkuah', 'kuah', 'sup', 'sop', 'kaldu', 'soto', 'rawon', 'bakso', 'baso']);
  const wantsSweet = hasAnyWord(norm, ['manis', 'legit', 'sweet', 'gula aren', 'cokelat', 'coklat', 'madu']);
  const wantsSavory = hasAnyWord(norm, ['gurih', 'asin', 'savory', 'berbumbu', 'rempah']);
  const wantsFresh = hasAnyWord(norm, ['segar', 'seger', 'fresh', 'asam', 'kecut', 'jeruk', 'melon', 'kelapa muda', 'lalapan']);
  const wantsHerbal = hasAnyWord(norm, ['herbal', 'jamu', 'rempah', 'jahe', 'secang', 'masuk angin', 'flu', 'batuk', 'tenggorokan', 'stamina', 'imun', 'sehat']);
  const wantsCaffeine = hasAnyWord(norm, ['ngantuk', 'melek', 'lembur', 'kerja', 'wfh', 'fokus', 'meeting', 'kafein', 'kopi', 'ngopi', 'teh']);

  // Sorting / superlatives
  const wantsCheapest = hasAnyWord(norm, ['termurah', 'paling murah', 'murah', 'murmer', 'tanggal tua', 'bokek', 'irit', 'ekonomis', 'hemat']);
  const wantsPremium = hasAnyWord(norm, ['termahal', 'mewah', 'spesial', 'premium', 'sultan', 'terbaik', 'andalan', 'favorit', 'best seller', 'bestseller', 'terlaris', 'signature', 'paling enak', 'unggulan']);
  const wantsFastest = hasAnyWord(norm, ['tercepat', 'paling cepat', 'cepat', 'cepet', 'kilat', 'buru buru', 'gak sabar', 'instan']);

  // Proteins
  const proteins: ('ayam' | 'sapi' | 'ikan' | 'telur' | 'sayur')[] = [];
  if (hasAnyWord(norm, ['ayam', 'chicken'])) proteins.push('ayam');
  if (hasAnyWord(norm, ['sapi', 'daging', 'beef', 'iga', 'bakso', 'baso'])) proteins.push('sapi');
  if (hasAnyWord(norm, ['ikan', 'fish', 'seafood', 'gurame', 'gurami'])) proteins.push('ikan');
  if (hasAnyWord(norm, ['telur', 'telor', 'egg'])) proteins.push('telur');
  if (hasAnyWord(norm, ['sayur', 'sayuran', 'tempe', 'tahu', 'vegetarian', 'vegan'])) proteins.push('sayur');

  // Specific ingredients
  const INGREDIENT_TERMS = [
    'pandan',
    'aren',
    'keju',
    'cokelat',
    'coklat',
    'jahe',
    'kopi',
    'teh',
    'melon',
    'jeruk',
    'alpukat',
    'nangka',
    'pisang',
    'ketan',
    'kelapa',
    'santan',
    'oat',
    'kluwek',
    'madu',
    'serai',
    'cincau',
    'emping',
    'pangsit',
    'mie',
    'mi',
    'tempe',
    'tahu',
    'kemangi',
    'secang',
    'selasih',
    'kolang kaling',
  ];
  const ingredients = INGREDIENT_TERMS.filter((ing) => hasAnyWord(norm, [ing]));

  // Occasions / mood / weather
  const occasions: ('sarapan' | 'makan-siang' | 'sore' | 'makan-malam' | 'hujan' | 'panas')[] = [];
  if (hasAnyWord(norm, ['sarapan', 'pagi', 'breakfast'])) occasions.push('sarapan');
  if (hasAnyWord(norm, ['makan siang', 'lunch', 'siang'])) occasions.push('makan-siang');
  if (hasAnyWord(norm, ['sore', 'ngeteh', 'ngemil', 'nyemil', 'santai'])) occasions.push('sore');
  if (hasAnyWord(norm, ['makan malam', 'dinner', 'malam', 'malem'])) occasions.push('makan-malam');
  if (hasAnyWord(norm, ['hujan', 'gerimis', 'adem', 'dingin banget', 'masuk angin', 'flu'])) occasions.push('hujan');
  if (hasAnyWord(norm, ['panas', 'gerah', 'terik', 'siang bolong', 'haus'])) occasions.push('panas');

  // Conversational & utility intents
  const isGreeting =
    hasAnyWord(norm, ['halo', 'hai', 'hi', 'hello', 'hey', 'assalamualaikum', 'permisi', 'selamat pagi', 'selamat siang', 'selamat sore', 'selamat malam', 'pagi chef', 'siapa kamu', 'bisa apa', 'help', 'bantuan']) &&
    directDishIds.length === 0 &&
    categories.length === 0 &&
    !regionKey &&
    !unsupportedRegion &&
    maxBudget === null &&
    !wantsSpicy &&
    !wantsLowCal;

  const isThanks =
    hasAnyWord(norm, ['makasih', 'terima kasih', 'terimakasih', 'thanks', 'thank you', 'thx', 'oke makasih', 'siap', 'mantap', 'keren', 'bagus']) &&
    directDishIds.length === 0 &&
    categories.length === 0 &&
    !regionKey &&
    maxBudget === null;

  const isMenuOverview =
    hasAnyWord(norm, ['ada menu apa', 'daftar menu', 'list menu', 'semua menu', 'menu apa aja', 'jual apa', 'kategori apa', 'punya apa aja', 'berapa menu']) &&
    categories.length === 0 &&
    !regionKey;

  const isPromoQuery = hasAnyWord(norm, ['promo', 'voucher', 'diskon', 'kupon', 'kode promo', 'gratis ongkir', 'stempel', 'misi', 'loyalty', 'poin', 'cashback']);

  const isOrderInfoQuery =
    hasAnyWord(norm, ['cara pesan', 'cara order', 'bayar', 'pembayaran', 'qris', 'transfer', 'va', 'dompet', 'saldo', 'top up', 'topup', 'ongkir', 'pengiriman', 'cabang', 'dapur', 'lokasi', 'alamat', 'halal', 'preorder', 'pre-order', 'jadwal', 'katering', 'grup', 'group order', 'rame', 'patungan', 'berapa lama']) &&
    directDishIds.length === 0 &&
    categories.length === 0 &&
    !regionKey;

  const isAskAlternative =
    hasAnyWord(norm, ['yang lain', 'opsi lain', 'menu lain', 'pilihan lain', 'ada lagi', 'selain itu', 'ganti', 'beda', 'lagi dong', 'next', 'lainnya']) &&
    directDishIds.length === 0 &&
    !regionKey &&
    categories.length === 0 &&
    proteins.length === 0;

  const isPairingQuery = hasAnyWord(norm, ['cocok', 'pasangan', 'pairing', 'temannya', 'temen', 'pendamping', 'bareng', 'dimakan sama', 'minumnya apa']);

  const isNutritionQuery =
    hasAnyWord(norm, ['berapa kalori', 'kalorinya', 'bahan', 'komposisi', 'isinya apa', 'pedas ga', 'pedas gak', 'ada kacang', 'harga']) &&
    directDishIds.length > 0;

  return {
    raw,
    norm,
    isGreeting,
    isThanks,
    isMenuOverview,
    isPromoQuery,
    isOrderInfoQuery,
    isAskAlternative,
    isPairingQuery,
    isNutritionQuery,
    isComboQuery,
    directDishIds,
    categories,
    regionKey,
    regionLabel,
    cityTag,
    unsupportedRegion,
    maxBudget,
    minBudget,
    maxCalories,
    wantsSpicy,
    wantsNoSpicy,
    wantsNoPeanut,
    wantsNoCoconut,
    wantsNoDairy,
    wantsVegetarian,
    wantsLowCal,
    wantsWarm,
    wantsCold,
    wantsBroth,
    wantsSweet,
    wantsSavory,
    wantsFresh,
    wantsHerbal,
    wantsCaffeine,
    wantsForKids,
    wantsCheapest,
    wantsPremium,
    wantsFastest,
    proteins,
    ingredients,
    occasions,
  };
}

/**
 * Memilih tingkat pedas / tingkat manis dan add-on yang 100% cocok dengan kategori hidangan
 * serta tetap menghormati budget, alergi, dan target kalori user.
 */
function pickSmartCustomization(
  dish: DishItem,
  intent: ParsedIntent
): { spiceLevel: SpiceLevel; addonIds: string[]; addonLabel: string } {
  const isSweetItem = dish.category === 'jajanan' || dish.category === 'minuman';

  // Level pedas (savory) atau level manis (jajanan/minuman)
  let spiceLevel: SpiceLevel = 'sedang';
  if (isSweetItem) {
    if (intent.wantsLowCal || intent.maxCalories !== null) spiceLevel = 'original';
    else if (intent.wantsSweet && hasAnyWord(intent.norm, ['ekstra manis', 'manis banget', 'ekstra aren'])) {
      spiceLevel = 'pedas';
    } else {
      spiceLevel = 'sedang';
    }
  } else {
    if (intent.wantsNoSpicy || intent.wantsForKids || intent.wantsLowCal) spiceLevel = 'original';
    else if (intent.wantsSpicy) spiceLevel = 'pedas';
    else spiceLevel = dish.isSpicy ? 'sedang' : 'original';
  }

  // Jangan paksa add-on kalau user diet/kalori rendah atau alergi santan/kelapa/susu pada topping manis
  if (intent.wantsLowCal || intent.maxCalories !== null) {
    return { spiceLevel, addonIds: [], addonLabel: '' };
  }

  const pool: AddonItem[] =
    dish.category === 'jajanan'
      ? SNACK_ADDONS
      : dish.category === 'minuman'
        ? DRINK_ADDONS
        : ADDONS;

  const knowledge = DISH_KNOWLEDGE[dish.id];
  let chosenId: string | undefined = knowledge?.recommendedAddonId;

  // Override sambal kalau user minta pedas di makanan gurih
  if (!isSweetItem && intent.wantsSpicy) {
    chosenId = dish.regionKey === 'padang' ? 'sambal-ijo' : 'sambal-matah';
  }
  // Jangan kasih sambal kalau user minta tidak pedas
  if (!isSweetItem && intent.wantsNoSpicy && chosenId?.startsWith('sambal-')) {
    chosenId = 'kerupuk-udang';
  }
  // Hindari kerupuk udang jika user vegetarian
  if (intent.wantsVegetarian && chosenId === 'kerupuk-udang') {
    chosenId = undefined;
  }
  // Hindari kelapa/santan jika user minta bebas santan/kelapa
  if (intent.wantsNoCoconut && (chosenId === 'kelapa-parut' || chosenId === 'santan-gurih')) {
    chosenId = undefined;
  }
  // Hindari keju jika user minta bebas susu/dairy
  if (intent.wantsNoDairy && chosenId === 'keju-parut') {
    chosenId = 'ekstra-aren';
  }

  const addon = chosenId ? pool.find((a) => a.id === chosenId) : undefined;
  if (!addon) {
    return { spiceLevel, addonIds: [], addonLabel: '' };
  }

  // Jangan sampai harga + add-on melampaui budget maksimal user!
  if (intent.maxBudget !== null && dish.price + addon.price > intent.maxBudget) {
    return { spiceLevel, addonIds: [], addonLabel: '' };
  }

  return {
    spiceLevel,
    addonIds: [addon.id],
    addonLabel: addon.name,
  };
}

interface ScoredDish {
  dish: DishItem;
  score: number;
  matchedReasons: string[];
  unmetConstraints: string[];
}

function scoreDish(dish: DishItem, intent: ParsedIntent, excludedIds: Set<string>): ScoredDish {
  const k = DISH_KNOWLEDGE[dish.id];
  let score = 0;
  const matchedReasons: string[] = [];
  const unmetConstraints: string[] = [];

  if (excludedIds.has(dish.id)) {
    score -= 60;
  }

  // 1. Direct dish name / alias match (very strong signal)
  if (intent.directDishIds.includes(dish.id)) {
    score += 120;
    matchedReasons.push('cocok dengan nama menu yang dicari');
  }

  // 2. Category match
  if (intent.categories.length > 0) {
    if (intent.categories.includes(dish.category)) {
      score += 45;
      const catNames: Record<CategoryId, string> = {
        nusantara: 'hidangan Nusantara',
        bakaran: 'menu Bakaran arang',
        jajanan: 'jajanan tradisional',
        minuman: 'minuman khas',
      };
      matchedReasons.push(catNames[dish.category]);
    } else {
      score -= 38;
      unmetConstraints.push('kategori');
    }
  }

  // 3. Region & City match (combines cleanly with category — fixes "jajanan sulawesi"!)
  if (intent.regionKey) {
    if (dish.regionKey === intent.regionKey) {
      score += 50;
      matchedReasons.push(`khas ${dish.region}`);
    } else {
      score -= 42;
      unmetConstraints.push(`daerah ${intent.regionLabel}`);
    }
  }

  if (intent.cityTag && k) {
    if (k.cityTags.includes(intent.cityTag)) {
      score += 28;
    } else if (dish.region.toLowerCase().includes(intent.cityTag)) {
      score += 28;
    } else if (intent.regionKey && dish.regionKey === intent.regionKey) {
      score -= 5;
    }
  }

  // 4. Hard dietary / allergy constraints
  if (intent.wantsNoPeanut) {
    if (!dish.hasPeanut) {
      score += 20;
      matchedReasons.push('bebas kacang');
    } else {
      score -= 90;
      unmetConstraints.push('bebas kacang');
    }
  }

  if (intent.wantsNoCoconut && k) {
    const hasCoconut = k.attributes.includes('santan') || k.ingredients.includes('kelapa') || k.ingredients.includes('santan');
    if (!hasCoconut) {
      score += 18;
      matchedReasons.push('tanpa santan/kelapa');
    } else {
      score -= 70;
      unmetConstraints.push('tanpa santan');
    }
  }

  if (intent.wantsNoDairy && k) {
    const hasDairy = k.attributes.includes('susu') || k.ingredients.includes('susu') || k.ingredients.includes('keju');
    if (!hasDairy) {
      score += 18;
      matchedReasons.push('bebas susu sapi');
    } else {
      score -= 65;
      unmetConstraints.push('bebas susu');
    }
  }

  if (intent.wantsVegetarian && k) {
    if (k.attributes.includes('vegetarian')) {
      score += 30;
      matchedReasons.push('ramah vegetarian');
    } else {
      score -= 70;
      unmetConstraints.push('vegetarian');
    }
  }

  // 5. Spice constraints (negation-safe)
  if (intent.wantsSpicy) {
    if (dish.isSpicy) {
      score += 30;
      matchedReasons.push('berbumbu pedas mantap');
    } else {
      score -= 40;
      unmetConstraints.push('pedas');
    }
  }
  if (intent.wantsNoSpicy) {
    if (!dish.isSpicy) {
      score += 26;
      matchedReasons.push('tidak pedas');
    } else {
      score -= 65;
      unmetConstraints.push('tidak pedas');
    }
  }
  if (intent.wantsForKids && k) {
    if (k.attributes.includes('anak') && !dish.isSpicy) {
      score += 24;
      matchedReasons.push('ramah anak');
    } else if (dish.isSpicy) {
      score -= 50;
    }
  }

  // 6. Budget constraints
  if (intent.maxBudget !== null) {
    if (dish.price <= intent.maxBudget) {
      score += 28;
      matchedReasons.push(`pas di budget ≤ ${formatRupiah(intent.maxBudget)}`);
    } else {
      score -= 55;
      unmetConstraints.push(`budget ≤ ${formatRupiah(intent.maxBudget)}`);
    }
  }
  if (intent.minBudget !== null) {
    if (dish.price >= intent.minBudget) score += 16;
    else score -= 30;
  }

  // 7. Calorie constraints
  if (intent.maxCalories !== null) {
    if (dish.caloriesNum <= intent.maxCalories) {
      score += 30;
      matchedReasons.push(`rendah kalori (${dish.calories})`);
    } else {
      score -= 50;
      unmetConstraints.push(`≤ ${intent.maxCalories} kkal`);
    }
  } else if (intent.wantsLowCal) {
    if (dish.caloriesNum <= 250) {
      score += 28;
      matchedReasons.push(`ringan & rendah kalori (${dish.calories})`);
    } else if (dish.caloriesNum <= 360) {
      score += 18;
      matchedReasons.push(`kalori terjaga (${dish.calories})`);
    } else {
      score -= 12;
    }
  }

  // 8. Protein & ingredient matching
  if (intent.proteins.length > 0 && k) {
    const hitProtein = intent.proteins.some((p) => k.proteins.includes(p));
    if (hitProtein) {
      score += 34;
      matchedReasons.push(`berbahan ${intent.proteins[0]}`);
    } else {
      score -= 36;
      unmetConstraints.push(`bahan ${intent.proteins[0]}`);
    }
  }

  if (intent.ingredients.length > 0 && k) {
    const matchedIngs = intent.ingredients.filter((ing) => {
      const normalizedIng = ing === 'coklat' ? 'cokelat' : ing === 'mi' ? 'mie' : ing;
      return (
        k.ingredients.some((ki) => ki.includes(normalizedIng) || normalizedIng.includes(ki)) ||
        dish.description.toLowerCase().includes(ing) ||
        dish.subtitle.toLowerCase().includes(ing)
      );
    });
    if (matchedIngs.length > 0) {
      score += 32 * matchedIngs.length;
      matchedReasons.push(`dengan ${matchedIngs.slice(0, 2).join(' & ')}`);
    } else {
      score -= 20;
    }
  }

  // 9. Temperature, Broth, Taste, Mood, Occasion
  if (k) {
    if (intent.wantsBroth) {
      if (k.attributes.includes('berkuah')) {
        score += 34;
        matchedReasons.push('berkuah hangat');
      } else {
        score -= 34;
        unmetConstraints.push('berkuah');
      }
    }
    if (intent.wantsWarm && !intent.wantsCold) {
      if (k.attributes.includes('hangat')) {
        score += 24;
        matchedReasons.push('disajikan hangat');
      } else if (k.attributes.includes('dingin')) {
        score -= 32;
        unmetConstraints.push('hangat');
      }
    }
    if (intent.wantsCold && !intent.wantsWarm) {
      if (k.attributes.includes('dingin')) {
        score += 26;
        matchedReasons.push('dingin & menyegarkan');
      } else if (dish.category === 'minuman' && k.attributes.includes('hangat')) {
        score -= 28;
        unmetConstraints.push('dingin');
      }
    }
    if (intent.wantsSweet && k.attributes.includes('manis')) {
      score += 18;
      matchedReasons.push('rasa manis legit');
    }
    if (intent.wantsSavory && k.attributes.includes('gurih')) {
      score += 16;
      matchedReasons.push('gurih kaya rempah');
    }
    if (intent.wantsFresh && k.attributes.includes('segar')) {
      score += 20;
      matchedReasons.push('segar');
    }
    if (intent.wantsHerbal && k.attributes.includes('herbal')) {
      score += 28;
      matchedReasons.push('rempah herbal alami');
    }
    if (intent.wantsCaffeine && k.attributes.includes('kafein')) {
      score += 30;
      matchedReasons.push('bikin fokus & melek');
    }
    for (const occ of intent.occasions) {
      if (k.attributes.includes(occ)) score += 14;
    }
  }

  // 10. Superlative tie-breakers
  if (intent.wantsCheapest) {
    score += Math.max(0, 30 - Math.round((dish.price - 20000) / 1500));
  }
  if (intent.wantsPremium) {
    if (dish.featured) score += 18;
    score += Math.round((dish.price - 20000) / 2500);
  }
  if (intent.wantsFastest) {
    score += Math.max(0, 26 - parsePrepMinutes(dish.prepTime));
  }
  if (intent.wantsLowCal) {
    score += Math.max(0, 22 - Math.round(dish.caloriesNum / 25));
  }

  // Gentle bonus for featured flagship dishes on tie
  if (dish.featured) score += 3;

  return { dish, score, matchedReasons, unmetConstraints };
}

function makeRecommendation(
  dish: DishItem,
  intent: ParsedIntent,
  customReason?: string
): { rec: ChatRecommendation; addonLabel: string } {
  const { spiceLevel, addonIds, addonLabel } = pickSmartCustomization(dish, intent);
  return {
    rec: {
      dishId: dish.id,
      spiceLevel,
      addonIds,
      reason: customReason ?? `${dish.region} • ${dish.calories}`,
    },
    addonLabel,
  };
}

/**
 * Mesin AI Chef LokaRasa utama.
 * Mendukung rekomendasi multi-menu (1–3 kartu interaktif per pesan),
 * paket/combo makan+minum, pengecekan irisan syarat secara jujur,
 * add-on sesuai kategori hidangan, dan konteks follow-up "yang lain".
 */
export function buildAiChefReply(
  userText: string,
  recentMessages: ChatMessage[] = []
): {
  text: string;
  recommendation: ChatRecommendation | null;
  recommendations: ChatRecommendation[];
} {
  const originalIntent = parseQuery(userText);
  let intent = originalIntent;

  // Kumpulkan ID menu yang baru saja direkomendasikan agar "yang lain" tidak mengulang
  const recentlyRecommendedIds = new Set<string>();
  for (const msg of recentMessages.slice(-8)) {
    if (msg.recommendation?.dishId) {
      recentlyRecommendedIds.add(msg.recommendation.dishId);
    }
    if (msg.recommendations) {
      for (const r of msg.recommendations) {
        recentlyRecommendedIds.add(r.dishId);
      }
    }
  }

  // 1. Follow-up "yang lain / ada lagi?" → ulangi intent user sebelumnya sambil exclude menu lama
  if (intent.isAskAlternative) {
    const prevUserMsgs = recentMessages.filter((m) => m.sender === 'user');
    const lastMeaningful = [...prevUserMsgs]
      .reverse()
      .find((m) => !parseQuery(m.text).isAskAlternative);

    if (lastMeaningful) {
      intent = parseQuery(lastMeaningful.text);
    }
  }

  const wrap = (text: string, recs: ChatRecommendation[]) => ({
    text,
    recommendation: recs[0] ?? null,
    recommendations: recs,
  });

  // 2. Sapaan / perkenalan
  if (intent.isGreeting) {
    const picks = ['rendang-padang', 'sate-lilit-bali', 'es-cendol-dawet']
      .map((id) => DISHES.find((d) => d.id === id))
      .filter((d): d is DishItem => Boolean(d));
    const recs = picks.map((d) =>
      makeRecommendation(d, intent, `Favorit Chef • ${d.region}`).rec
    );
    return wrap(
      'Halo! Selamat datang di LokaRasa. Saya bisa carikan 1–3 rekomendasi sekaligus dari 34 menu Nusantara berdasarkan daerah (Bali, Sulawesi, Padang, Jawa, Lombok), budget, kalori, alergi, level pedas, atau paket makan + minum. Ini 3 menu terfavorit kami untuk mulai:',
      recs
    );
  }

  // 3. Terima kasih / penutup
  if (intent.isThanks) {
    return wrap(
      'Sama-sama! Senang bisa membantu. Kalau butuh pasangan minuman segar, jajanan pendamping, atau info kode promo, tinggal tulis saja di sini ya!',
      []
    );
  }

  // 4. Info promo, voucher, stempel daerah
  if (intent.isPromoQuery) {
    const regionPicks = ['sate-lilit-bali', 'gurame-bakar-kecap']
      .map((id) => DISHES.find((d) => d.id === id))
      .filter((d): d is DishItem => Boolean(d));
    const recs = regionPicks.map((d) =>
      makeRecommendation(d, intent, `Buka stempel ${d.region}`).rec
    );
    return wrap(
      'Promo aktif di LokaRasa:\n• NUSANTARA20 — Diskon 20% (min. Rp 30.000)\n• SEHAT10 — Diskon 10% (min. Rp 15.000)\n• RAJANUSANTARA30 — Diskon 30% + Gratis Ongkir (terbuka setelah 2 stempel daerah)\n• Pesan Bareng (Group Order) — Ekstra diskon 10% di Keranjang!\n\nCoba pesan 2 menu lintas daerah di bawah untuk langsung membuka voucher 30%:',
      recs
    );
  }

  // 5. Info cara pesan, pembayaran, halal, cabang, pre-order, pengiriman
  if (intent.isOrderInfoQuery) {
    return wrap(
      'Info Layanan LokaRasa:\n• 100% Halal & dimasak segar (±5–25 menit)\n• 3 Dapur aktif: Kemang, Senopati, & Setiabudi (ongkir mulai Rp 7.000)\n• Pembayaran: Dompet Rasa, QRIS Instan, & Virtual Account\n• Mendukung Pre-Order terjadwal (makan siang/malam/katering) & Pesan Bareng (-10%)\n\nKetik saja selera makanan yang Anda inginkan, saya langsung siapkan tombol tambah ke keranjang!',
      []
    );
  }

  // 6. Tanya daftar menu / kategori
  if (intent.isMenuOverview) {
    const picks = ['rendang-padang', 'pisang-goreng-keju', 'es-kuwut-bali']
      .map((id) => DISHES.find((d) => d.id === id))
      .filter((d): d is DishItem => Boolean(d));
    const recs = picks.map((d) =>
      makeRecommendation(d, intent, `${d.region} • ${d.calories}`).rec
    );
    return wrap(
      'LokaRasa punya 34 menu autentik dalam 4 kategori:\n• Nusantara (10): Rendang, Nasi Goreng, Soto Betawi, Rawon, Gado-Gado, Nasi Uduk, Bakso Malang, Sate Madura, Ayam Taliwang, Kari Telur\n• Bakaran (6): Sate Lilit Bali, Ayam Madu, Sate Taichan, Iga Bakar, Sate Maranggi, Gurame Bakar\n• Jajanan (7): Klepon, Pisang Goreng Makassar, Martabak, Dadar Gulung, Serabi Solo, Kue Lupis, Bika Ambon\n• Minuman (11): Kopi Aren, Wedang Jahe, Es Cendol, Es Teh Tarik, Es Kuwut Bali, Es Campur, Es Cincau, Jeruk Kelapa, Wedang Uwuh, Pandan Latte, Bajigur\n\nIni 3 rekomendasi lintas kategori untuk dicoba:',
      recs
    );
  }

  // 7. Tanya nutrisi / komposisi / harga menu spesifik
  if (intent.isNutritionQuery && intent.directDishIds.length > 0) {
    const dish = DISHES.find((d) => d.id === intent.directDishIds[0])!;
    const { rec } = makeRecommendation(dish, intent, `${dish.region} • ${dish.calories}`);
    const dietaryNotes = [
      dish.isSpicy ? 'berbumbu pedas (level bisa diatur)' : 'tidak pedas',
      dish.hasPeanut ? 'mengandung kacang' : 'bebas kacang',
    ].join(', ');
    return wrap(
      `${dish.name} (${formatRupiah(dish.price)}) khas ${dish.region} memiliki estimasi ${dish.calories} dengan waktu saji ${dish.prepTime}. Sifatnya ${dietaryNotes}. ${dish.description}`,
      [rec]
    );
  }

  // 8. Pairing query ("minuman yang cocok buat rendang", "jajanan temen kopi")
  if (intent.isPairingQuery && intent.directDishIds.length > 0) {
    const anchorDish = DISHES.find((d) => d.id === intent.directDishIds[0])!;
    let targetCategory: CategoryId =
      anchorDish.category === 'minuman'
        ? 'jajanan'
        : anchorDish.category === 'jajanan'
          ? 'minuman'
          : 'minuman';

    const explicitOtherCat = intent.categories.find((c) => c !== anchorDish.category);
    if (explicitOtherCat) targetCategory = explicitOtherCat;

    const pairingCandidates = DISHES.filter(
      (d) => d.category === targetCategory && d.id !== anchorDish.id
    );
    let pairList: DishItem[] = [];
    if (targetCategory === 'minuman' && anchorDish.isSpicy) {
      pairList = ['es-kuwut-bali', 'es-jeruk-kelapa']
        .map((id) => pairingCandidates.find((d) => d.id === id))
        .filter((d): d is DishItem => Boolean(d));
    } else if (targetCategory === 'minuman') {
      pairList = ['es-teh-tarik', 'es-kopi-gula-aren']
        .map((id) => pairingCandidates.find((d) => d.id === id))
        .filter((d): d is DishItem => Boolean(d));
    } else if (targetCategory === 'jajanan') {
      pairList = ['pisang-goreng-keju', 'serabi-solo']
        .map((id) => pairingCandidates.find((d) => d.id === id))
        .filter((d): d is DishItem => Boolean(d));
    }
    if (pairList.length === 0) pairList = pairingCandidates.slice(0, 2);

    const recs = pairList.map(
      (d) => makeRecommendation(d, intent, `Pasangan serasi untuk ${anchorDish.name}`).rec
    );
    return wrap(
      `Untuk menemani ${anchorDish.name}, saya siapkan ${recs.length} pasangan paling serasi (${pairList.map((d) => d.name).join(' & ')}). Anda bisa langsung pilih salah satu atau tambah keduanya ke keranjang:`,
      recs
    );
  }

  // 9. Mode Paket / Combo ("paket makan siang + minum", "makanan dan minuman 60rb")
  if (intent.isComboQuery) {
    const excludeSet = originalIntent.isAskAlternative ? recentlyRecommendedIds : new Set<string>();
    const mainIntent: ParsedIntent = {
      ...intent,
      categories: intent.categories.includes('bakaran')
        ? ['bakaran']
        : ['nusantara', 'bakaran'],
      maxBudget: intent.maxBudget ? Math.round(intent.maxBudget * 0.65) : null,
    };
    const sideTarget: CategoryId =
      intent.categories.includes('jajanan') && !intent.categories.includes('minuman')
        ? 'jajanan'
        : 'minuman';
    const sideIntent: ParsedIntent = {
      ...intent,
      categories: [sideTarget],
      wantsSpicy: false,
      maxBudget: intent.maxBudget ? Math.round(intent.maxBudget * 0.45) : null,
    };

    const bestMain = DISHES.filter((d) => d.category === 'nusantara' || d.category === 'bakaran')
      .map((d) => scoreDish(d, mainIntent, excludeSet))
      .sort((a, b) => b.score - a.score)[0].dish;

    const remainingBudget = intent.maxBudget ? intent.maxBudget - bestMain.price : null;
    const bestSide = DISHES.filter((d) => d.category === sideTarget)
      .map((d) =>
        scoreDish(
          d,
          { ...sideIntent, maxBudget: remainingBudget && remainingBudget >= 18000 ? remainingBudget : sideIntent.maxBudget },
          excludeSet
        )
      )
      .sort((a, b) => b.score - a.score)[0].dish;

    const comboBudgetIntent = { ...intent, maxBudget: null };
    const mainRec = makeRecommendation(bestMain, { ...comboBudgetIntent, maxBudget: bestMain.price }, `Menu Utama • ${bestMain.region}`).rec;
    const sideRec = makeRecommendation(bestSide, { ...comboBudgetIntent, maxBudget: bestSide.price }, `Pendamping • ${bestSide.region}`).rec;
    const combinedTotal = bestMain.price + bestSide.price;

    return wrap(
      `Ini rekomendasi paket serasi (${formatRupiah(combinedTotal)} total): ${bestMain.name} + ${bestSide.name}. Anda bisa tambah satu per satu atau klik "Tambah Semua" di bawah:`,
      [mainRec, sideRec]
    );
  }

  // 10. Mode Diet Seimbang (jika user tanya "menu diet rendah kalori" tanpa menyebut 1 kategori saja)
  if (
    intent.wantsLowCal &&
    intent.maxCalories === null &&
    intent.categories.length === 0 &&
    !intent.regionKey &&
    intent.proteins.length === 0 &&
    intent.directDishIds.length === 0
  ) {
    const excludeSet = originalIntent.isAskAlternative ? recentlyRecommendedIds : new Set<string>();
    const pickLowest = (cats: CategoryId[]) =>
      DISHES.filter((d) => cats.includes(d.category) && (!intent.wantsNoPeanut || !d.hasPeanut))
        .filter((d) => !excludeSet.has(d.id))
        .sort((a, b) => a.caloriesNum - b.caloriesNum)[0];

    const lowMain = pickLowest(['nusantara', 'bakaran']);
    const lowSnack = pickLowest(['jajanan']);
    const lowDrink = pickLowest(['minuman']);
    const dietPicks = [lowMain, lowSnack, lowDrink].filter((d): d is DishItem => Boolean(d));
    const recs = dietPicks.map(
      (d) => makeRecommendation(d, intent, `Rendah kalori • ${d.calories}`).rec
    );

    return wrap(
      'Ini 3 pilihan rendah kalori terbaik per kategori (Makanan Utama, Jajanan, & Minuman Herbal) tanpa tambahan topping berlebih:',
      recs
    );
  }

  // 11. Mesin Scoring Multi-Dimensi untuk seluruh 34 menu
  const excludeSet = originalIntent.isAskAlternative ? recentlyRecommendedIds : new Set<string>();
  const scored = DISHES.map((dish) => scoreDish(dish, intent, excludeSet)).sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (intent.wantsCheapest) return a.dish.price - b.dish.price;
    if (intent.wantsFastest) return parsePrepMinutes(a.dish.prepTime) - parsePrepMinutes(b.dish.prepTime);
    if (intent.wantsLowCal) return a.dish.caloriesNum - b.dish.caloriesNum;
    return 0;
  });

  // Bila user eksplisit minta termurah / tercepat tanpa skor pembeda lain, urutkan tepat secara numerik di antara kandidat yang lolos syarat
  if (intent.wantsCheapest && scored.filter((s) => s.unmetConstraints.length === 0).length > 1) {
    scored.sort((a, b) => {
      if (a.unmetConstraints.length !== b.unmetConstraints.length) {
        return a.unmetConstraints.length - b.unmetConstraints.length;
      }
      if (Math.abs(b.score - a.score) > 15) return b.score - a.score;
      return a.dish.price - b.dish.price;
    });
  } else if (intent.wantsFastest && scored.filter((s) => s.unmetConstraints.length === 0).length > 1) {
    scored.sort((a, b) => {
      if (a.unmetConstraints.length !== b.unmetConstraints.length) {
        return a.unmetConstraints.length - b.unmetConstraints.length;
      }
      if (Math.abs(b.score - a.score) > 15) return b.score - a.score;
      return parsePrepMinutes(a.dish.prepTime) - parsePrepMinutes(b.dish.prepTime);
    });
  }

  const top = scored[0];

  // Kasus A: User meminta daerah/masakan yang belum tersedia di katalog (misal Kalimantan, Jepang, Pizza)
  if (intent.unsupportedRegion) {
    const topPicks = scored.slice(0, 2).map((s) => s.dish);
    const recs = topPicks.map(
      (d) => makeRecommendation(d, intent, `Alternatif Nusantara • ${d.region}`).rec
    );
    return wrap(
      `Saat ini menu khas ${intent.unsupportedRegion} belum tersedia di katalog LokaRasa (34 menu kami mencakup Jawa, Sumatera/Padang, Bali, Lombok, dan Sulawesi). Sebagai alternatif autentik Nusantara yang paling dekat, coba 2 pilihan berikut:`,
      recs
    );
  }

  // Kasus B: Sebagian syarat tidak ada irisan persis (misal "minuman sulawesi" atau "rendang di bawah 20rb")
  if (top.unmetConstraints.length > 0) {
    const missingText = top.unmetConstraints.join(' & ');

    // Bangun 2 alternatif pintar: misal untuk "minuman sulawesi" -> 1 menu Sulawesi + 1 minuman segar favorit!
    const fallbackDishes: DishItem[] = [];
    if (intent.regionKey) {
      const regionMatch = DISHES.find(
        (d) => d.regionKey === intent.regionKey && !excludeSet.has(d.id)
      );
      if (regionMatch) fallbackDishes.push(regionMatch);
    }
    if (intent.categories.length > 0) {
      const catMatch = DISHES.filter((d) => intent.categories.includes(d.category))
        .map((d) => scoreDish(d, { ...intent, regionKey: null, cityTag: null }, excludeSet))
        .sort((a, b) => b.score - a.score)[0]?.dish;
      if (catMatch && !fallbackDishes.some((x) => x.id === catMatch.id)) {
        fallbackDishes.push(catMatch);
      }
    }
    if (fallbackDishes.length === 0) {
      fallbackDishes.push(...scored.slice(0, 2).map((s) => s.dish));
    }

    const recs = fallbackDishes.slice(0, 2).map((d) => {
      const tag =
        intent.regionKey && d.regionKey === intent.regionKey
          ? `Tersedia khas ${intent.regionLabel} • ${d.calories}`
          : `Alternatif terdekat • ${d.region}`;
      return makeRecommendation(d, { ...intent, maxBudget: intent.maxBudget }, tag).rec;
    });

    const catLabel =
      intent.categories.length === 1
        ? { nusantara: 'hidangan Nusantara', bakaran: 'bakaran', jajanan: 'jajanan', minuman: 'minuman' }[
            intent.categories[0]
          ]
        : 'menu';

    const honestLead =
      intent.regionLabel && intent.categories.length === 1
        ? `Saat ini belum ada ${catLabel} khusus khas ${intent.regionLabel} di katalog kami.`
        : `Belum ada 1 menu yang memenuhi semua syarat sekaligus (terkendala: ${missingText}).`;

    return wrap(
      `${honestLead} Sebagai alternatif paling mendekati, saya siapkan ${recs.length} pilihan di bawah ini:`,
      recs
    );
  }

  // Kasus C: Exact Match! Kumpulkan 1 hingga 3 menu terbaik yang SAMA-SAMA lolos semua syarat
  const exactMatches = scored.filter(
    (s) => s.unmetConstraints.length === 0 && s.score >= Math.max(12, top.score - 26)
  );

  // Jika user menyebut 1 nama menu spesifik (misal "rendang padang"), tampilkan 1 kartu tepat sasaran;
  // selain itu tampilkan hingga 3 kartu rekomendasi yang semuanya cocok!
  const desiredCount = intent.directDishIds.length === 1 ? 1 : Math.min(3, exactMatches.length);
  const selected = (exactMatches.length > 0 ? exactMatches : [top]).slice(0, Math.max(1, desiredCount));

  const built = selected.map((s) => ({
    scored: s,
    ...makeRecommendation(s.dish, intent),
  }));

  if (built.length === 1) {
    const { scored: single, rec, addonLabel } = built[0];
    const dish = single.dish;
    const uniqueReasons = Array.from(new Set(single.matchedReasons));
    const qualifier =
      uniqueReasons.length > 0
        ? ` — ${uniqueReasons.slice(0, 3).join(', ')}`
        : ` — spesial khas ${dish.region} (${dish.calories})`;
    const addonPhrase = addonLabel ? `, makin nikmat dipadu ${addonLabel}` : '';
    const prepNote = intent.wantsFastest ? ` (saji kilat ${dish.prepTime})` : '';

    return wrap(
      `Saya rekomendasikan ${dish.name} (${formatRupiah(dish.price)})${prepNote}${qualifier}${addonPhrase}. Klik tombol di bawah untuk langsung masuk keranjang!`,
      [rec]
    );
  }

  // Multi-card exact match (2–3 menu!)
  const summaryParts: string[] = [];
  if (intent.regionLabel) summaryParts.push(`khas ${intent.regionLabel}`);
  if (intent.wantsSpicy) summaryParts.push('pedas mantap');
  if (intent.wantsNoSpicy) summaryParts.push('tidak pedas');
  if (intent.wantsNoPeanut) summaryParts.push('bebas kacang');
  if (intent.wantsNoCoconut) summaryParts.push('tanpa santan');
  if (intent.wantsVegetarian) summaryParts.push('ramah vegetarian');
  if (intent.maxBudget) summaryParts.push(`budget ≤ ${formatRupiah(intent.maxBudget)}`);
  if (intent.maxCalories) summaryParts.push(`≤ ${intent.maxCalories} kkal`);
  if (intent.wantsWarm && !intent.wantsCold) summaryParts.push('hangat');
  if (intent.wantsCold && !intent.wantsWarm) summaryParts.push('dingin & segar');
  if (intent.wantsBroth) summaryParts.push('berkuah');
  if (intent.wantsCheapest) summaryParts.push('paling hemat');
  if (intent.wantsFastest) summaryParts.push('saji paling cepat');
  if (summaryParts.length === 0) {
    summaryParts.push(...Array.from(new Set(selected[0].matchedReasons)).slice(0, 2));
  }

  const summaryCriteria =
    summaryParts.length > 0 ? ` (${summaryParts.slice(0, 3).join(', ')})` : '';
  const namesList = selected.map((s) => s.dish.name).join(', ');

  return wrap(
    `Saya temukan ${built.length} menu yang pas${summaryCriteria}: ${namesList}. Pilih favorit Anda di bawah atau tambah sekaligus ke keranjang:`,
    built.map((b) => b.rec)
  );
}

export function resolveRecommendedAddons(addonIds: string[]): AddonItem[] {
  return ALL_ADDONS.filter((a) => addonIds.includes(a.id));
}
