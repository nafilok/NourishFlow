import type {
  CheckInInput,
  CyclePhase,
  FallbackReason,
  FoodRecommendation,
  RecommendResponse,
  SymptomId,
} from "@/types/nourish";
import { estimatePhaseFromDay } from "./constants";

type CuisineGroup = "indonesia" | "asia" | "western_cafe";
type DishCategory = "kuah_hangat" | "makanan_utama" | "ringan_segar" | "manis_hangat";
type AllergenTag =
  | "udang"
  | "seafood"
  | "ikan"
  | "kacang"
  | "susu"
  | "telur"
  | "gluten"
  | "daging_merah"
  | "ayam"
  | "hewani"
  | "pedas";

interface CuratedDish {
  id: string;
  name: string;
  cuisine: CuisineGroup;
  category: DishCategory;
  phases: Exclude<CyclePhase, "lewati">[];
  symptoms: SymptomId[];
  allergens: AllergenTag[];
  budget: "hemat" | "menengah";
  warmth: "hangat" | "segar" | "netral";
  nutritionHighlight: string;
  baseReason: string;
  servingTip: string;
  mapsQuery: string;
  keywords: string[];
}

const PHASE_NUTRIENTS: Record<CyclePhase, string[]> = {
  menstruasi: ["Zat Besi", "Magnesium", "Anti-inflamasi Hangat"],
  folikuler: ["Protein Ringan", "Vitamin B Kompleks", "Serat Segar"],
  ovulasi: ["Antioksidan", "Serat Alami", "Omega-3 & Zinc"],
  luteal: ["Magnesium", "Vitamin B6", "Karbohidrat Kompleks"],
  lewati: ["Protein Seimbang", "Serat & Hidrasi", "Nutrisi Penenang"],
};

const SYMPTOM_NUTRIENTS: Record<SymptomId, string> = {
  kram_perut: "Magnesium & Jahe Hangat",
  kembung: "Kalium & Serat Ringan",
  lemas: "Zat Besi & Vitamin B",
  stres_cemas: "Magnesium & Triptofan",
  mual: "Jahe & Kaldu Ringan",
  pengen_manis: "Karbo Kompleks & Kakao",
  pengen_hangat: "Kuah Kaldu & Rempah Hangat",
  lapar_berat: "Protein & Serat Mengenyangkan",
};

/**
 * Katalog menu harian realistis yang mudah ditemukan di sekitar Jabodetabek & kota Indonesia:
 * mencakup menu lokal Nusantara, comfort food Asia (Jepang/Korea/Chinese/Vietnam),
 * serta pilihan Western / cafe / healthy bowl.
 */
export const CURATED_MENU_CATALOG: CuratedDish[] = [
  // ===================== MENU LOKAL INDONESIA =====================
  {
    id: "soto-ayam-bening",
    name: "Soto Ayam Kuah Bening",
    cuisine: "indonesia",
    category: "kuah_hangat",
    phases: ["menstruasi", "luteal", "folikuler"],
    symptoms: ["kram_perut", "pengen_hangat", "mual", "lemas", "kembung"],
    allergens: ["ayam", "hewani"],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Protein ringan & kunyit anti-inflamasi",
    baseReason:
      "Kuah kaldu kunyit yang hangat membantu merilekskan otot perut dan terasa nyaman tanpa bikin enek.",
    servingTip:
      "Pilih kuah bening tanpa koya/santan berlebih, tambahkan perasan jeruk nipis dan kurangi sambal.",
    mapsQuery: "soto ayam",
    keywords: ["kuah", "hangat", "indonesia", "ayam", "kunyit", "ringan"],
  },
  {
    id: "bubur-kacang-hijau-jahe",
    name: "Bubur Kacang Hijau Jahe",
    cuisine: "indonesia",
    category: "manis_hangat",
    phases: ["menstruasi", "luteal"],
    symptoms: ["pengen_manis", "kram_perut", "lemas", "pengen_hangat", "stres_cemas"],
    allergens: [],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Zat Besi nabati & Magnesium",
    baseReason:
      "Kacang hijau kaya zat besi dan magnesium untuk bantu pulihkan tenaga, sementara kuah jahe menghangatkan perut.",
    servingTip:
      "Minta santan sedikit saja atau pisah santan, lalu tambahkan ekstra kuah jahe hangat.",
    mapsQuery: "bubur kacang hijau",
    keywords: ["manis", "hangat", "jahe", "vegetarian", "vegan", "indonesia"],
  },
  {
    id: "sop-daging-bening",
    name: "Sup Daging Bening & Sayur",
    cuisine: "indonesia",
    category: "kuah_hangat",
    phases: ["menstruasi", "luteal"],
    symptoms: ["lemas", "kram_perut", "pengen_hangat", "lapar_berat"],
    allergens: ["daging_merah", "hewani"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Zat Besi Heme & Vitamin B12",
    baseReason:
      "Daging sapi membantu mengganti zat besi yang dibutuhkan saat tubuh terasa lemas, disajikan dalam kuah bening yang ramah di lambung.",
    servingTip:
      "Nikmati hangat bersama wortel, kentang, dan perasan jeruk limau untuk bantu penyerapan zat besi.",
    mapsQuery: "sop daging",
    keywords: ["sapi", "daging", "kuah", "hangat", "kenyang", "indonesia"],
  },
  {
    id: "sop-iga-bening",
    name: "Sop Iga Sapi Kuah Bening",
    cuisine: "indonesia",
    category: "kuah_hangat",
    phases: ["menstruasi", "luteal"],
    symptoms: ["lapar_berat", "lemas", "pengen_hangat", "kram_perut"],
    allergens: ["daging_merah", "hewani"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Zat Besi, Zinc & Protein",
    baseReason:
      "Kaldu sapi hangat dan potongan daging empuk memberi energi mantap saat lapar berat atau tubuh sedang drop.",
    servingTip:
      "Minta kuah bening tidak terlalu berminyak, dampingi nasi hangat dan sambal dipisah.",
    mapsQuery: "sop iga",
    keywords: ["iga", "sapi", "kuah", "kenyang", "indonesia"],
  },
  {
    id: "gado-gado-sayur",
    name: "Gado-Gado Sayur & Tahu Tempe",
    cuisine: "indonesia",
    category: "makanan_utama",
    phases: ["folikuler", "ovulasi", "luteal"],
    symptoms: ["kembung", "lapar_berat", "lemas"],
    allergens: ["kacang", "telur"],
    budget: "hemat",
    warmth: "netral",
    nutritionHighlight: "Serat nabati, Folat & Protein",
    baseReason:
      "Sayuran rebus segar dipadukan tahu, tempe, dan telur memberi asupan serat serta protein seimbang yang bikin kenyang stabil.",
    servingTip:
      "Minta bumbu kacang tidak terlalu pedas dan kurangi kerupuk gorengan bila perut sedang sensitif.",
    mapsQuery: "gado gado",
    keywords: ["sayur", "vegetarian", "tempe", "tahu", "indonesia", "sehat"],
  },
  {
    id: "pecel-sayur-tempe",
    name: "Nasi Pecel Sayur & Tempe",
    cuisine: "indonesia",
    category: "makanan_utama",
    phases: ["folikuler", "ovulasi"],
    symptoms: ["lemas", "lapar_berat", "kembung"],
    allergens: ["kacang"],
    budget: "hemat",
    warmth: "netral",
    nutritionHighlight: "Folat, Serat & Protein Nabati",
    baseReason:
      "Kombinasi bayam, tauge, kacang panjang, dan tempe kaya folat dan serat yang bantu menjaga energi tetap ringan.",
    servingTip:
      "Pilih sambal pecel level sedang/tidak pedas dan tambahkan tempe bacem atau telur rebus.",
    mapsQuery: "nasi pecel",
    keywords: ["sayur", "vegetarian", "indonesia", "hemat"],
  },
  {
    id: "pepes-ikan-tahu",
    name: "Pepes Ikan & Tahu Kemangi",
    cuisine: "indonesia",
    category: "makanan_utama",
    phases: ["menstruasi", "folikuler", "ovulasi", "luteal"],
    symptoms: ["kram_perut", "kembung", "stres_cemas", "lapar_berat"],
    allergens: ["ikan", "seafood", "hewani"],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Omega-3 & Protein Bebas Minyak",
    baseReason:
      "Dimasak dengan cara dikukus dan beraroma kemangi, pepes ikan kaya omega-3 anti-inflamasi tanpa tambahan minyak berlebih.",
    servingTip:
      "Cocok dipadukan dengan nasi hangat dan sayur asem/sayur bening agar makin segar dan nyaman.",
    mapsQuery: "pepes ikan",
    keywords: ["ikan", "kukus", "sehat", "omega 3", "indonesia"],
  },
  {
    id: "sayur-bayam-tempe",
    name: "Sayur Bayam Jagung & Tempe",
    cuisine: "indonesia",
    category: "kuah_hangat",
    phases: ["menstruasi", "folikuler", "ovulasi"],
    symptoms: ["kembung", "mual", "lemas", "kram_perut", "pengen_hangat"],
    allergens: [],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Zat Besi, Kalium & Folat",
    baseReason:
      "Kuah sayur bening bayam dan jagung sangat ringan di lambung, kaya kalium untuk bantu kurangi rasa begah dan kembung.",
    servingTip:
      "Padukan dengan tempe/tahu kukus atau bacem dan sedikit sambal tomat segar jika nyaman.",
    mapsQuery: "warteg sayur bayam",
    keywords: ["bayam", "vegetarian", "vegan", "bening", "hemat", "indonesia"],
  },
  {
    id: "bubur-ayam-polos",
    name: "Bubur Ayam Hangat (Ringan)",
    cuisine: "indonesia",
    category: "kuah_hangat",
    phases: ["menstruasi", "luteal"],
    symptoms: ["mual", "kram_perut", "pengen_hangat", "kembung", "lemas"],
    allergens: ["ayam", "hewani"],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Karbohidrat lembut & Protein mudah cerna",
    baseReason:
      "Tekstur bubur yang lembut dan hangat sangat bersahabat saat perut terasa mual, kram, atau kurang nafsu makan.",
    servingTip:
      "Kurangi cakwe/kerupuk berminyak, tambahkan kaldu hangat dan daun bawang secukupnya.",
    mapsQuery: "bubur ayam",
    keywords: ["bubur", "hangat", "mual", "ringan", "sarapan", "indonesia"],
  },
  {
    id: "nasi-tim-ayam",
    name: "Nasi Tim Ayam Jamur",
    cuisine: "indonesia",
    category: "makanan_utama",
    phases: ["menstruasi", "luteal", "folikuler"],
    symptoms: ["mual", "lemas", "pengen_hangat", "kram_perut", "lapar_berat"],
    allergens: ["ayam", "hewani"],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Protein lembut & Vitamin B6",
    baseReason:
      "Nasi tim kukus yang empuk bersama ayam jamur dan kuah kaldu bening bikin perut nyaman sekaligus mengisi tenaga.",
    servingTip:
      "Sajikan selagi panas dengan ekstra kuah kaldu jahe ringan dan sedikit daun bawang.",
    mapsQuery: "nasi tim ayam",
    keywords: ["kukus", "hangat", "nyaman", "ayam", "indonesia"],
  },
  {
    id: "rawon-daging",
    name: "Rawon Daging Kuah Hangat",
    cuisine: "indonesia",
    category: "kuah_hangat",
    phases: ["menstruasi", "luteal"],
    symptoms: ["lemas", "pengen_hangat", "lapar_berat", "kram_perut"],
    allergens: ["daging_merah", "hewani"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Zat Besi Heme & Antioksidan Kluwek",
    baseReason:
      "Kuah rempah kluwek yang hangat dan daging sapi membantu memulihkan stamina serta menghangatkan tubuh di cuaca dingin.",
    servingTip:
      "Tambahkan tauge segar untuk serat dan perasan jeruk nipis; kurangi telur asin jika sedang kembung.",
    mapsQuery: "rawon daging",
    keywords: ["rawon", "sapi", "kuah", "hangat", "indonesia"],
  },
  {
    id: "capcay-kuah-sayur",
    name: "Capcay Kuah Sayur Hangat",
    cuisine: "indonesia",
    category: "kuah_hangat",
    phases: ["folikuler", "ovulasi", "luteal", "menstruasi"],
    symptoms: ["kembung", "pengen_hangat", "mual", "lemas"],
    allergens: [],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Vitamin C, Kalium & Serat",
    baseReason:
      "Beragam sayuran warna-warni dalam kuah hangat membantu hidrasi tubuh, meredakan kembung, dan tetap ringan dicerna.",
    servingTip:
      "Minta versi sayur + jamur/tahu (atau ayam tanpa udang jika alergi seafood) dengan garam sedang.",
    mapsQuery: "capcay kuah",
    keywords: ["sayur", "kuah", "vegetarian", "sehat", "hemat", "indonesia"],
  },
  {
    id: "pisang-bakar-cokelat",
    name: "Pisang Bakar Cokelat Hitam Hangat",
    cuisine: "indonesia",
    category: "manis_hangat",
    phases: ["menstruasi", "luteal"],
    symptoms: ["pengen_manis", "stres_cemas", "kram_perut", "pengen_hangat"],
    allergens: ["susu"],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Kalium, Vitamin B6 & Magnesium",
    baseReason:
      "Pisang kaya kalium dan vitamin B6 untuk mood, dipadukan cokelat hangat yang membantu memenuhi keinginan manis dengan nyaman.",
    servingTip:
      "Minta kurangi kental manis/gula tambahan agar manisnya tetap lembut dan tidak bikin enek.",
    mapsQuery: "pisang bakar coklat",
    keywords: ["manis", "cokelat", "pisang", "camilan", "hangat", "vegetarian"],
  },
  {
    id: "wedang-jahe-rempah",
    name: "Wedang Jahe Rempah Hangat",
    cuisine: "indonesia",
    category: "manis_hangat",
    phases: ["menstruasi", "luteal"],
    symptoms: ["kram_perut", "mual", "kembung", "pengen_hangat", "stres_cemas"],
    allergens: [],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Gingerol Anti-inflamasi & Penenang",
    baseReason:
      "Jahe segar alami sangat dikenal membantu meredakan rasa mual, perut kembung, serta memberi efek hangat menenangkan.",
    servingTip:
      "Pilih manis tipis dari gula aren/madu, cocok ditemani camilan rebus seperti kacang atau pisang rebus.",
    mapsQuery: "wedang jahe",
    keywords: ["jahe", "minuman", "hangat", "mual", "kram", "vegan", "vegetarian"],
  },
  {
    id: "nasi-bakar-ayam",
    name: "Nasi Bakar Ayam Kemangi",
    cuisine: "indonesia",
    category: "makanan_utama",
    phases: ["folikuler", "luteal", "ovulasi"],
    symptoms: ["lapar_berat", "lemas", "stres_cemas"],
    allergens: ["ayam", "hewani"],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Karbohidrat beraroma & Protein",
    baseReason:
      "Aroma daun pisang dan kemangi yang harum membangkitkan selera makan, sementara porsinya pas mengenyangkan.",
    servingTip:
      "Pilih isian ayam kemangi atau tongkol non-pedas, tambah lalapan atau tahu kukus sebagai pendamping.",
    mapsQuery: "nasi bakar ayam",
    keywords: ["nasi", "ayam", "kenyang", "hemat", "indonesia"],
  },
  {
    id: "siomay-tahu-kukus",
    name: "Siomay & Tahu Kukus Hangat",
    cuisine: "indonesia",
    category: "ringan_segar",
    phases: ["folikuler", "ovulasi", "luteal"],
    symptoms: ["lapar_berat", "lemas", "kembung"],
    allergens: ["ikan", "seafood", "kacang", "gluten", "hewani"],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Protein kukus & Karbohidrat seimbang",
    baseReason:
      "Diolah dengan dikukus tanpa minyak berlebih, pilihan tahu, kentang, pare, dan kol terasa mengenyangkan namun tetap ringan.",
    servingTip:
      "Tambahkan perasan jeruk limau dan minta bumbu kacang tidak terlalu pedas atau dipisah.",
    mapsQuery: "siomay bandung",
    keywords: ["kukus", "tahu", "hemat", "indonesia"],
  },
  {
    id: "jus-alpukat-kurma",
    name: "Jus Alpukat Kurma / Cokelat Ringan",
    cuisine: "indonesia",
    category: "manis_hangat",
    phases: ["ovulasi", "luteal", "folikuler"],
    symptoms: ["pengen_manis", "stres_cemas", "lemas", "kembung"],
    allergens: [],
    budget: "hemat",
    warmth: "segar",
    nutritionHighlight: "Lemak baik, Kalium & Magnesium",
    baseReason:
      "Alpukat kaya lemak sehat dan kalium yang membantu menjaga mood stabil serta memberi rasa kenyang lembut.",
    servingTip:
      "Pesan tanpa gula tambahan atau ganti dengan kurma/madu, dan tanpa susu kental manis berlebih.",
    mapsQuery: "jus alpukat",
    keywords: ["alpukat", "manis", "segar", "vegetarian", "vegan", "buah"],
  },
  {
    id: "bakso-kuah-bening",
    name: "Bakso Sapi Kuah Bening & Sawi",
    cuisine: "indonesia",
    category: "kuah_hangat",
    phases: ["menstruasi", "luteal"],
    symptoms: ["pengen_hangat", "lapar_berat", "kram_perut", "lemas"],
    allergens: ["daging_merah", "gluten", "hewani"],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Protein daging & Kaldu hangat",
    baseReason:
      "Kuah kaldu sapi yang gurih dan hangat adalah comfort food paling cepat menaikkan mood saat tubuh terasa lelah atau hujan.",
    servingTip:
      "Minta ekstra sayur sawi/tauge, kurangi saus botol dan sambal jika perut lagi mudah perih.",
    mapsQuery: "bakso sapi",
    keywords: ["bakso", "kuah", "hangat", "sapi", "hemat", "indonesia"],
  },

  // ===================== MENU JEPANG, KOREA & ASIA (JABODETABEK) =====================
  {
    id: "kake-udon-kuah",
    name: "Udon Kuah Dashi Hangat (Kake / Kitsune Udon)",
    cuisine: "asia",
    category: "kuah_hangat",
    phases: ["menstruasi", "luteal", "folikuler"],
    symptoms: ["pengen_hangat", "kram_perut", "mual", "stres_cemas", "lapar_berat"],
    allergens: ["gluten"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Karbohidrat lembut & Kaldu hangat ringan",
    baseReason:
      "Mie udon lembut dalam kuah dashi yang hangat dan ringan terasa menenangkan saat kram, hujan, atau perut butuh makanan tanpa banyak minyak.",
    servingTip:
      "Tambahkan parutan jahe segar dan daun bawang secukupnya; pilih topping tahu manis (kitsune) atau ayam panggang.",
    mapsQuery: "udon jepang",
    keywords: ["jepang", "udon", "kuah", "hangat", "mie", "nyaman"],
  },
  {
    id: "ramen-shoyu-hangat",
    name: "Ramen Kuah Shoyu / Tori Paitan Ringan",
    cuisine: "asia",
    category: "kuah_hangat",
    phases: ["menstruasi", "luteal"],
    symptoms: ["pengen_hangat", "lapar_berat", "stres_cemas", "lemas"],
    allergens: ["gluten", "ayam", "telur", "hewani"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Protein, Kolagen kaldu & Energi hangat",
    baseReason:
      "Kaldu ayam hangat beraroma gurih dengan telur ajitama dan mie kenyal sangat memuaskan saat lapar berat atau mood sedang turun.",
    servingTip:
      "Pilih kuah shoyu/kaldu ayam non-pedas, dan imbangi dengan ekstra sayur atau ocha hangat tanpa gula.",
    mapsQuery: "ramen halal",
    keywords: ["jepang", "ramen", "kuah", "hangat", "kenyang"],
  },
  {
    id: "salmon-teriyaki-bento",
    name: "Salmon Teriyaki Bento & Edamame",
    cuisine: "asia",
    category: "makanan_utama",
    phases: ["menstruasi", "folikuler", "ovulasi", "luteal"],
    symptoms: ["kram_perut", "stres_cemas", "lemas", "lapar_berat"],
    allergens: ["ikan", "seafood", "hewani"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Omega-3 EPA/DHA & Vitamin D",
    baseReason:
      "Ikan salmon kaya omega-3 yang dikenal membantu meredakan peradangan serta menjaga kestabilan mood sepanjang siklus.",
    servingTip:
      "Lengkapi dengan sup miso hangat dan salad kol/edamame agar asupan serat dan probiotiknya seimbang.",
    mapsQuery: "salmon teriyaki",
    keywords: ["jepang", "salmon", "ikan", "bento", "omega 3", "sehat"],
  },
  {
    id: "gyudon-beef-bowl",
    name: "Gyudon Beef Bowl Hangat & Sup Miso",
    cuisine: "asia",
    category: "makanan_utama",
    phases: ["menstruasi", "luteal", "folikuler"],
    symptoms: ["lemas", "lapar_berat", "pengen_hangat"],
    allergens: ["daging_merah", "hewani"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Zat Besi Heme, Zinc & Protein",
    baseReason:
      "Irisan daging sapi empuk di atas nasi hangat praktis membantu mengembalikan tenaga dan zat besi saat tubuh terasa lemas.",
    servingTip:
      "Tambahkan semangkuk sup miso hangat atau sayuran pendamping agar pencernaan tetap ringan.",
    mapsQuery: "gyudon beef bowl",
    keywords: ["jepang", "sapi", "daging", "kenyang", "rice bowl"],
  },
  {
    id: "chicken-katsu-salad",
    name: "Chicken Teriyaki / Katsu Bento & Salad",
    cuisine: "asia",
    category: "makanan_utama",
    phases: ["folikuler", "ovulasi", "luteal"],
    symptoms: ["lapar_berat", "lemas"],
    allergens: ["ayam", "gluten", "telur", "hewani"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Protein tinggi & Vitamin B3",
    baseReason:
      "Porsi protein ayam yang mengenyangkan dipadukan salad kol renyah cocok ketika nafsu makan meningkat dan butuh tenaga tahan lama.",
    servingTip:
      "Jika perut sedang sensitif gorengan, pilih versi Chicken Teriyaki panggang dengan dressing wijen secukupnya.",
    mapsQuery: "chicken teriyaki bento",
    keywords: ["jepang", "ayam", "bento", "kenyang"],
  },
  {
    id: "sundubu-jjigae",
    name: "Sundubu Jjigae (Sup Tahu Lembut Korea)",
    cuisine: "asia",
    category: "kuah_hangat",
    phases: ["menstruasi", "luteal", "folikuler"],
    symptoms: ["pengen_hangat", "kram_perut", "stres_cemas", "lemas"],
    allergens: ["telur"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Isoflavon kedelai, Protein lembut & Kalsium",
    baseReason:
      "Tahu sutra lembut dalam kuah panas yang kaya rasa memberi sensasi hangat menyeluruh dan protein yang mudah dicerna.",
    servingTip:
      "Minta versi kaldu putih (non-pedas) dan isian tahu/jamur/daging (tanpa seafood bila alergi).",
    mapsQuery: "sundubu jjigae",
    keywords: ["korea", "tahu", "kuah", "hangat", "nyaman"],
  },
  {
    id: "bibimbap-sayur-telur",
    name: "Bibimbap Sayur & Telur Hangat",
    cuisine: "asia",
    category: "makanan_utama",
    phases: ["folikuler", "ovulasi", "luteal"],
    symptoms: ["lapar_berat", "kembung", "lemas"],
    allergens: ["telur"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Serat beragam, Folat & Protein",
    baseReason:
      "Perpaduan aneka sayur tumis ringan (bayam, wortel, tauge, jamur) dan telur mendukung metabolisme hormon dan bikin kenyang lama.",
    servingTip:
      "Minta saus gochujang dipisah agar kamu bisa atur tingkat pedas sesuai kenyamanan perut.",
    mapsQuery: "bibimbap korea",
    keywords: ["korea", "sayur", "vegetarian", "sehat", "nasi"],
  },
  {
    id: "bubur-congee-chinese",
    name: "Bubur Ayam / Ikan ala Chinese (Congee)",
    cuisine: "asia",
    category: "kuah_hangat",
    phases: ["menstruasi", "luteal"],
    symptoms: ["mual", "kram_perut", "pengen_hangat", "kembung", "stres_cemas"],
    allergens: ["ayam", "hewani"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Hidrasi hangat & Karbohidrat mudah cerna",
    baseReason:
      "Bubur masak lambat dengan irisan jahe tipis sangat lembut untuk lambung yang mual, kembung, atau sedang tidak nyaman.",
    servingTip:
      "Minta tambahan irisan jahe segar dan pilih topping ayam/telur pita, kurangi minyak wijen berlebih.",
    mapsQuery: "bubur ta wan",
    keywords: ["chinese", "bubur", "congee", "jahe", "mual", "hangat"],
  },
  {
    id: "sapo-tahu-sayur",
    name: "Sapo Tahu Sayur & Jamur Hangat",
    cuisine: "asia",
    category: "kuah_hangat",
    phases: ["menstruasi", "folikuler", "ovulasi", "luteal"],
    symptoms: ["pengen_hangat", "kembung", "mual", "lemas"],
    allergens: [],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Protein nabati, Kalsium & Serat",
    baseReason:
      "Tahu sutra lembut bersama brokoli, wortel, dan jamur dalam saus hangat sangat ramah untuk pencernaan dan kaya mineral.",
    servingTip:
      "Pesan versi sapo tahu sayur/ayam (tanpa udang/cumi jika alergi seafood) dengan saus ringan.",
    mapsQuery: "sapo tahu",
    keywords: ["chinese", "tahu", "sayur", "vegetarian", "hangat", "kuah"],
  },
  {
    id: "dimsum-ayam-kukus",
    name: "Dimsum Ayam Kukus & Teh Hangat",
    cuisine: "asia",
    category: "ringan_segar",
    phases: ["folikuler", "ovulasi", "luteal"],
    symptoms: ["mual", "lemas", "pengen_hangat", "stres_cemas"],
    allergens: ["ayam", "gluten", "hewani"],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Protein kukus ringan & Vitamin B",
    baseReason:
      "Porsi gigitan kecil yang dikukus memudahkan makan pelan-pelan saat selera makan tidak menentu atau butuh camilan bergizi.",
    servingTip:
      "Pilih varian ayam/jamur (hindari hakau jika alergi udang) dan nikmati dengan teh hangat tawar.",
    mapsQuery: "dimsum ayam",
    keywords: ["chinese", "dimsum", "kukus", "ringan", "camilan"],
  },
  {
    id: "pho-bo-vietnam",
    name: "Pho Kuah Sapi / Ayam Bening Vietnam",
    cuisine: "asia",
    category: "kuah_hangat",
    phases: ["menstruasi", "ovulasi", "luteal"],
    symptoms: ["pengen_hangat", "kram_perut", "kembung", "mual", "lemas"],
    allergens: ["daging_merah", "hewani"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Kaldu rempah bebas gluten & Zat Besi",
    baseReason:
      "Kuah rempah kayu manis, jahe, dan bunga lawang dengan kwetiau beras (bebas gluten) menghangatkan perut sekaligus terasa segar.",
    servingTip:
      "Tambahkan daun basil, tauge segar, dan perasan jeruk nipis; sambal sriracha cukup sedikit atau dipisah.",
    mapsQuery: "pho vietnam",
    keywords: ["vietnam", "pho", "kuah", "bebas gluten", "hangat", "rempah"],
  },
  {
    id: "onigiri-salmon-miso",
    name: "Onigiri Salmon / Tuna & Sup Miso Hangat",
    cuisine: "asia",
    category: "ringan_segar",
    phases: ["folikuler", "ovulasi", "luteal"],
    symptoms: ["lemas", "mual", "kembung", "stres_cemas"],
    allergens: ["ikan", "seafood", "hewani"],
    budget: "hemat",
    warmth: "netral",
    nutritionHighlight: "Omega-3, Yodium rumput laut & Probiotik",
    baseReason:
      "Praktis ditemukan di minimarket maupun kedai Jepang; rumput laut dan ikan memberi mineral serta energi ringan tanpa bikin begah.",
    servingTip:
      "Pasangkan dengan sup miso instan/hangat atau teh hijau hangat rendah kafein agar perut lebih nyaman.",
    mapsQuery: "onigiri jepang",
    keywords: ["jepang", "praktis", "hemat", "ikan", "ringan"],
  },
  {
    id: "matcha-oat-latte",
    name: "Warm Matcha Oat Latte & Camilan Ringan",
    cuisine: "asia",
    category: "manis_hangat",
    phases: ["luteal", "folikuler", "ovulasi"],
    symptoms: ["stres_cemas", "pengen_manis", "pengen_hangat", "kembung"],
    allergens: [],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "L-Theanine penenang & Antioksidan",
    baseReason:
      "L-Theanine dalam matcha membantu memberi ketenangan fokus tanpa lonjakan gelisah seperti kopi pekat.",
    servingTip:
      "Pilih susu oat/almond (ramah laktosa), minta less sugar, dan nikmati hangat jangan saat perut kosong total.",
    mapsQuery: "matcha latte cafe",
    keywords: ["cafe", "kafe", "matcha", "manis", "hangat", "stres", "vegan", "vegetarian"],
  },

  // ===================== MENU WESTERN, CAFE & HEALTHY BOWL (JABODETABEK) =====================
  {
    id: "chicken-cream-soup",
    name: "Warm Chicken / Mushroom Cream Soup",
    cuisine: "western_cafe",
    category: "kuah_hangat",
    phases: ["menstruasi", "luteal"],
    symptoms: ["pengen_hangat", "kram_perut", "stres_cemas", "mual"],
    allergens: ["susu", "gluten", "ayam", "hewani"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Kalsium, Protein & Kehangatan lembut",
    baseReason:
      "Sup krim hangat bertekstur lembut terasa seperti pelukan untuk perut saat cuaca hujan, cemas, atau kram ringan.",
    servingTip:
      "Nikmati dengan sepotong roti panggang hangat; bila sensitif susu, pilih sup jamur kuah bening.",
    mapsQuery: "mushroom cream soup",
    keywords: ["western", "cafe", "sup", "hangat", "nyaman"],
  },
  {
    id: "pumpkin-soup-roti",
    name: "Sup Labu Kuning (Pumpkin Soup) Hangat",
    cuisine: "western_cafe",
    category: "kuah_hangat",
    phases: ["menstruasi", "luteal", "ovulasi"],
    symptoms: ["kram_perut", "kembung", "pengen_hangat", "stres_cemas", "mual"],
    allergens: [],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Beta-karoten, Kalium & Magnesium",
    baseReason:
      "Labu kuning alami kaya kalium dan serat lembut yang membantu mengurangi rasa kembung serta menenangkan pencernaan.",
    servingTip:
      "Minta tambahan taburan biji labu (pumpkin seeds) jika tersedia untuk bonus magnesium dan zinc.",
    mapsQuery: "pumpkin soup cafe",
    keywords: ["western", "cafe", "sup", "vegetarian", "vegan", "sehat", "hangat"],
  },
  {
    id: "oatmeal-pisang-madu",
    name: "Warm Oatmeal Pisang, Madu & Kayu Manis",
    cuisine: "western_cafe",
    category: "manis_hangat",
    phases: ["luteal", "menstruasi", "folikuler"],
    symptoms: ["pengen_manis", "stres_cemas", "kembung", "kram_perut", "pengen_hangat"],
    allergens: [],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Serat beta-glukan, Magnesium & Kalium",
    baseReason:
      "Oat hangat melepas energi perlahan sehingga membantu meredam craving manis dan menjaga mood lebih stabil.",
    servingTip:
      "Gunakan susu oat/air hangat jika sensitif dairy, tambahkan potongan pisang dan sedikit dark chocolate.",
    mapsQuery: "oatmeal bowl cafe",
    keywords: ["western", "cafe", "oat", "manis", "hangat", "vegetarian", "vegan", "sehat"],
  },
  {
    id: "greek-yogurt-berry-granola",
    name: "Greek Yogurt Berry & Granola Bowl",
    cuisine: "western_cafe",
    category: "manis_hangat",
    phases: ["folikuler", "ovulasi", "luteal"],
    symptoms: ["pengen_manis", "kembung", "stres_cemas"],
    allergens: ["susu"],
    budget: "menengah",
    warmth: "segar",
    nutritionHighlight: "Probiotik, Kalsium & Antioksidan",
    baseReason:
      "Probiotik dari yogurt membantu kesehatan pencernaan saat kembung, sementara buah beri memenuhi keinginan manis dengan segar.",
    servingTip:
      "Pilih yogurt plain dengan madu tipis dan buah segar agar gulanya tetap seimbang.",
    mapsQuery: "yogurt granola bowl",
    keywords: ["western", "cafe", "segar", "manis", "vegetarian", "sehat"],
  },
  {
    id: "smoothie-bowl-chia",
    name: "Smoothie Bowl Buah Naga / Berry & Chia",
    cuisine: "western_cafe",
    category: "manis_hangat",
    phases: ["folikuler", "ovulasi"],
    symptoms: ["pengen_manis", "kembung", "lemas"],
    allergens: [],
    budget: "menengah",
    warmth: "segar",
    nutritionHighlight: "Vitamin C, Serat & Omega-3 Nabati",
    baseReason:
      "Kaya antioksidan, serat buah, dan chia seed yang menyegarkan tubuh saat energi sedang tinggi atau cuaca panas.",
    servingTip:
      "Minta tanpa gula tambahan dan tambahkan topping chia seed atau irisan pisang/almond bila tidak alergi.",
    mapsQuery: "smoothie bowl",
    keywords: ["cafe", "segar", "buah", "manis", "vegetarian", "vegan", "sehat"],
  },
  {
    id: "avocado-toast-poached-egg",
    name: "Avocado Toast Roti Gandum & Poached Egg",
    cuisine: "western_cafe",
    category: "makanan_utama",
    phases: ["folikuler", "ovulasi", "luteal"],
    symptoms: ["lemas", "stres_cemas", "lapar_berat"],
    allergens: ["telur", "gluten"],
    budget: "menengah",
    warmth: "netral",
    nutritionHighlight: "Lemak sehat, Kolin & Vitamin B6",
    baseReason:
      "Roti gandum utuh, alpukat, dan telur memberi kombinasi karbohidrat kompleks dan lemak baik untuk fokus dan kestabilan mood.",
    servingTip:
      "Nikmati bersama teh herbal hangat atau air lemon hangat alih-alih kopi yang terlalu asam.",
    mapsQuery: "avocado toast cafe",
    keywords: ["western", "cafe", "sarapan", "brunch", "alpukat", "vegetarian", "sehat"],
  },
  {
    id: "grilled-chicken-salad",
    name: "Grilled Chicken Salad & Roast Veggies",
    cuisine: "western_cafe",
    category: "ringan_segar",
    phases: ["folikuler", "ovulasi"],
    symptoms: ["kembung", "lemas"],
    allergens: ["ayam", "hewani"],
    budget: "menengah",
    warmth: "segar",
    nutritionHighlight: "Protein tanpa lemak, Folat & Serat",
    baseReason:
      "Ayam panggang lembut dan sayuran segar membantu tubuh terasa ringan, tidak begah, dan tetap bertenaga.",
    servingTip:
      "Pilih dressing berbasis minyak zaitun/lemon atau wijen ringan (dipisah) ketimbang saus mayones berat.",
    mapsQuery: "salad stop chicken salad",
    keywords: ["western", "salad", "sehat", "segar", "ayam", "ringan"],
  },
  {
    id: "poke-bowl-salmon",
    name: "Salmon & Edamame Poke Bowl",
    cuisine: "western_cafe",
    category: "makanan_utama",
    phases: ["folikuler", "ovulasi", "luteal"],
    symptoms: ["lemas", "kembung", "stres_cemas", "lapar_berat"],
    allergens: ["ikan", "seafood", "hewani"],
    budget: "menengah",
    warmth: "segar",
    nutritionHighlight: "Omega-3, Magnesium & Antioksidan",
    baseReason:
      "Kombinasi ikan salmon, edamame, alpukat, dan nasi hangat memberi nutrisi anti-inflamasi lengkap dalam satu mangkuk segar.",
    servingTip:
      "Bila perut kurang cocok makanan mentah, pilih salmon matang (torched/baked) dengan saus shoyu ringan.",
    mapsQuery: "poke bowl salmon",
    keywords: ["healthy", "cafe", "salmon", "ikan", "segar", "sehat"],
  },
  {
    id: "healthy-chicken-grain-bowl",
    name: "Warm Chicken & Sweet Potato Grain Bowl",
    cuisine: "western_cafe",
    category: "makanan_utama",
    phases: ["luteal", "folikuler", "menstruasi"],
    symptoms: ["lapar_berat", "lemas", "kembung", "stres_cemas"],
    allergens: ["ayam", "hewani"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Karbohidrat kompleks, Vitamin B6 & Protein",
    baseReason:
      "Ubi panggang, nasi merah/quinoa, dan ayam panggang menjaga gula darah stabil sehingga efektif meredam rasa lapar berulang.",
    servingTip:
      "Minta saus disajikan terpisah dan tambahkan bayam tumis atau brokoli kukus.",
    mapsQuery: "healthy rice bowl",
    keywords: ["healthy", "cafe", "ubi", "kenyang", "sehat", "hangat"],
  },
  {
    id: "creamy-mushroom-pasta",
    name: "Warm Mushroom Pasta (Aglio Olio / Light Cream)",
    cuisine: "western_cafe",
    category: "makanan_utama",
    phases: ["luteal", "menstruasi"],
    symptoms: ["lapar_berat", "stres_cemas", "pengen_hangat"],
    allergens: ["gluten"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Karbohidrat penenang & Vitamin D jamur",
    baseReason:
      "Pasta hangat dengan jamur tumis memberi kenyamanan instan saat stres atau craving makanan gurih di fase pra-haid.",
    servingTip:
      "Pilih versi olive oil/aglio olio tanpa cabai berlebih (atau tambah ayam panggang) agar tidak terasa terlalu berat.",
    mapsQuery: "pasta mushroom cafe",
    keywords: ["western", "cafe", "pasta", "vegetarian", "kenyang", "hangat"],
  },
  {
    id: "dark-choco-banana-bread",
    name: "Warm Dark Chocolate Banana Bread",
    cuisine: "western_cafe",
    category: "manis_hangat",
    phases: ["luteal", "menstruasi"],
    symptoms: ["pengen_manis", "stres_cemas", "kram_perut"],
    allergens: ["gluten", "telur"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Magnesium kakao & Kalium pisang",
    baseReason:
      "Cokelat hitam kaya magnesium yang bantu menenangkan mood dan kram, dipadukan pisang lembut untuk memuaskan keinginan manis.",
    servingTip:
      "Minta dihangatkan sebentar dan padukan dengan teh chamomile atau susu hangat tanpa gula tambahan.",
    mapsQuery: "banana bread cafe",
    keywords: ["western", "cafe", "manis", "cokelat", "pisang", "camilan", "vegetarian"],
  },
  {
    id: "egg-avocado-sandwich",
    name: "Wholewheat Egg / Chicken Sandwich",
    cuisine: "western_cafe",
    category: "ringan_segar",
    phases: ["folikuler", "ovulasi", "luteal"],
    symptoms: ["lemas", "lapar_berat", "mual"],
    allergens: ["gluten", "telur"],
    budget: "hemat",
    warmth: "netral",
    nutritionHighlight: "Serat gandum utuh & Protein praktis",
    baseReason:
      "Roti gandum utuh dengan isian telur atau ayam lembut memberi energi cepat yang ramah di perut saat sibuk.",
    servingTip:
      "Minta roti dipanggang hangat dan kurangi mayones/saus pedas bila perut sedang terasa kembung.",
    mapsQuery: "sandwich roti gandum",
    keywords: ["western", "cafe", "praktis", "roti", "sarapan", "hemat"],
  },
];

interface ParsedIntent {
  excludedAllergens: Set<AllergenTag>;
  excludedKeywords: string[];
  wantsBudget: boolean;
  wantsWarm: boolean;
  wantsFresh: boolean;
  wantsSweet: boolean;
  wantsHeavy: boolean;
  wantsLight: boolean;
  preferredCuisine: CuisineGroup | null;
  noSpicy: boolean;
}

function parseUserIntent(input: CheckInInput): ParsedIntent {
  const excludedAllergens = new Set<AllergenTag>();
  const excludedKeywords: string[] = [];
  let noSpicy = false;

  const text = input.customInput.toLowerCase();
  const normalizedAllergies = input.allergies.map((a) => a.toLowerCase().trim());

  const applyAllergyToken = (token: string) => {
    if (/udang|seafood|cumi|kerang|kepiting|lobster/.test(token)) {
      excludedAllergens.add("udang");
      excludedAllergens.add("seafood");
    }
    if (/ikan|salmon|tuna|tongkol|patin/.test(token)) {
      excludedAllergens.add("ikan");
      excludedAllergens.add("seafood");
    }
    if (/kacang|peanut|almond|mete/.test(token)) {
      excludedAllergens.add("kacang");
    }
    if (/susu|dairy|laktosa|keju|krim|cream|yogurt/.test(token)) {
      excludedAllergens.add("susu");
    }
    if (/telur|egg/.test(token)) {
      excludedAllergens.add("telur");
    }
    if (/gluten|terigu|gandum|mie|roti|pasta/.test(token)) {
      excludedAllergens.add("gluten");
    }
    if (/pedas|pedes|sambal|cabe|cabai/.test(token)) {
      excludedAllergens.add("pedas");
      noSpicy = true;
    }
    if (/daging merah|sapi|beef|kambing|iga|buntut/.test(token)) {
      excludedAllergens.add("daging_merah");
    }
    if (/ayam|chicken/.test(token)) {
      excludedAllergens.add("ayam");
    }
    if (/vegetarian|tanpa daging|no meat/.test(token)) {
      excludedAllergens.add("hewani");
      excludedAllergens.add("daging_merah");
      excludedAllergens.add("ayam");
      excludedAllergens.add("ikan");
      excludedAllergens.add("seafood");
      excludedAllergens.add("udang");
    }
    if (/vegan|plant[- ]?based/.test(token)) {
      excludedAllergens.add("hewani");
      excludedAllergens.add("daging_merah");
      excludedAllergens.add("ayam");
      excludedAllergens.add("ikan");
      excludedAllergens.add("seafood");
      excludedAllergens.add("udang");
      excludedAllergens.add("telur");
      excludedAllergens.add("susu");
    }
  };

  for (const allergy of normalizedAllergies) {
    applyAllergyToken(allergy);
    if (allergy.length >= 3) {
      excludedKeywords.push(allergy);
    }
  }

  // Ekstraksi pantangan/alergi dari customInput berbahasa Indonesia
  const negationPattern =
    /(?:alergi|pantang|tanpa|jangan|hindari|nggak bisa makan|gak bisa makan|tidak bisa makan|nggak mau|gak mau|tidak mau|ga mau|kurang suka|no)\s+([^,.!;\n]+)/gi;
  let match: RegExpExecArray | null;
  while ((match = negationPattern.exec(text)) !== null) {
    const clause = match[1].trim();
    applyAllergyToken(clause);
    const words = clause.split(/\s+/).filter((w) => w.length >= 4);
    for (const w of words.slice(0, 4)) {
      if (!["yang", "terlalu", "makan", "makanan", "sama", "atau", "dengan"].includes(w)) {
        excludedKeywords.push(w);
      }
    }
  }

  if (/\b(?:vegetarian|vegan)\b/.test(text)) {
    applyAllergyToken(text);
  }
  if (/(?:tidak|nggak|gak|ga)\s+(?:terlalu\s+)?(?:pedas|pedes)/.test(text)) {
    noSpicy = true;
    excludedAllergens.add("pedas");
  }

  const wantsBudget =
    /(?:hemat|murah|terjangkau|warteg|anak kos|budget|bawah\s*(?:15|20|25|30|35)|(?:15|20|25|30)\s*(?:rb|ribu|k)\b)/.test(
      text
    );
  const wantsWarm =
    input.symptoms.includes("pengen_hangat") ||
    /(?:hujan|dingin|adem|gerimis|hangat|anget|kuah|berkuah|sup|soup)/.test(text);
  const wantsFresh =
    /(?:panas|gerah|segar|seger|salad|buah|dingin-dingin|smoothie)/.test(text) &&
    !/(?:hujan|kuah|hangat)/.test(text);
  const wantsSweet =
    input.symptoms.includes("pengen_manis") ||
    /(?:manis|cokelat|coklat|dessert|cemilan|camilan|sweet)/.test(text);
  const wantsHeavy =
    input.symptoms.includes("lapar_berat") ||
    /(?:lapar|kenyang|nasi|makan berat|porsi besar)/.test(text);
  const wantsLight =
    input.symptoms.includes("mual") ||
    /(?:ringan|mual|enek|tidak nafsu|ga nafsu|nggak nafsu|snack)/.test(text);

  let preferredCuisine: CuisineGroup | null = null;
  if (/(?:jepang|korea|ramen|udon|bento|dimsum|chinese|pho|vietnam|sushi|salmon)/.test(text)) {
    preferredCuisine = "asia";
  } else if (/(?:western|cafe|kafe|pasta|salad|oat|toast|sandwich|soup|bowl)/.test(text)) {
    preferredCuisine = "western_cafe";
  } else if (/(?:indonesia|nusantara|lokal|warteg|soto|pecel|gado|rawon|bubur)/.test(text)) {
    preferredCuisine = "indonesia";
  }

  return {
    excludedAllergens,
    excludedKeywords,
    wantsBudget,
    wantsWarm,
    wantsFresh,
    wantsSweet,
    wantsHeavy,
    wantsLight,
    preferredCuisine,
    noSpicy,
  };
}

function buildEmpathyNote(
  effectivePhase: CyclePhase,
  symptoms: SymptomId[],
  intent: ParsedIntent
): string {
  if (effectivePhase === "menstruasi") {
    if (symptoms.includes("kram_perut")) {
      return "Saat menstruasi disertai kram, tubuhmu wajar banget butuh rasa hangat dan istirahat. Pilihan ini fokus pada makanan lembut kaya zat besi dan magnesium yang ramah di perut.";
    }
    return "Hari-hari menstruasi butuh perhatian ekstra untuk pulihkan tenaga. Ini 3 menu hangat dan bernutrisi yang mudah dicari di sekitarmu.";
  }
  if (effectivePhase === "luteal") {
    if (symptoms.includes("pengen_manis") || symptoms.includes("stres_cemas")) {
      return "Wajar banget kalau di fase pra-haid mood naik-turun atau ingin sesuatu yang manis dan nyaman. Menu berikut bantu stabilkan energi tanpa bikin gula darah cepat drop.";
    }
    return "Di fase luteal, metabolisme tubuh sedikit meningkat sehingga wajar terasa cepat lapar atau kembung. Pilihan ini bantu jaga rasa kenyang dan kenyamanan harianmu.";
  }
  if (effectivePhase === "folikuler") {
    return "Di fase folikuler energi perlahan kembali naik. Ini 3 pilihan menu segar dan kaya protein untuk mendukung aktivitasmu dengan ringan.";
  }
  if (effectivePhase === "ovulasi") {
    return "Memasuki puncak energi di fase ovulasi, makanan kaya antioksidan, serat, dan lemak baik bantu tubuh tetap segar dan nyaman.";
  }

  if (intent.wantsWarm) {
    return "Lagi butuh sesuatu yang hangat dan menenangkan, ya. Ini 3 pilihan menu nyaman yang mudah kamu temukan di sekitar area tempatmu.";
  }
  if (symptoms.includes("mual")) {
    return "Saat perut terasa mual, pilih makanan bertekstur lembut dengan aroma ringan dulu ya. Semoga 3 pilihan ini bikin tubuhmu lebih nyaman.";
  }
  return "Terima kasih sudah mendengarkan kebutuhan tubuhmu hari ini. Ini 3 pilihan makanan praktis dan bergizi yang pas untuk kondisimu saat ini.";
}

function collectFocusNutrients(
  effectivePhase: CyclePhase,
  symptoms: SymptomId[]
): string[] {
  const result: string[] = [];
  for (const s of symptoms.slice(0, 2)) {
    const nutrient = SYMPTOM_NUTRIENTS[s];
    if (nutrient && !result.includes(nutrient)) {
      result.push(nutrient);
    }
  }
  for (const n of PHASE_NUTRIENTS[effectivePhase]) {
    if (result.length >= 3) break;
    if (!result.includes(n)) {
      result.push(n);
    }
  }
  return result.slice(0, 3);
}

/**
 * Engine Rekomendasi Rule-Based Lokal (Offline / Fallback).
 * Selalu mengembalikan tepat 3 menu yang menghormati alergi/pantangan dan konteks user.
 */
export function generateLocalRecommendations(
  input: CheckInInput,
  fallbackReason: FallbackReason = "offline"
): RecommendResponse {
  const effectivePhase: CyclePhase =
    input.cyclePhase === "lewati" && input.cycleDay
      ? estimatePhaseFromDay(input.cycleDay)
      : input.cyclePhase;

  const intent = parseUserIntent(input);

  // 1. Saring keras alergi & pantangan
  const safeDishes = CURATED_MENU_CATALOG.filter((dish) => {
    for (const allergen of dish.allergens) {
      if (intent.excludedAllergens.has(allergen)) {
        return false;
      }
    }
    const searchable = `${dish.name} ${dish.servingTip} ${dish.keywords.join(" ")}`.toLowerCase();
    for (const kw of intent.excludedKeywords) {
      if (kw.length >= 4 && searchable.includes(kw)) {
        return false;
      }
    }
    return true;
  });

  // Jika filter user sangat ketat sehingga kurang dari 3 menu tersisa, gunakan menu paling netral nabati
  const pool =
    safeDishes.length >= 3
      ? safeDishes
      : CURATED_MENU_CATALOG.filter((d) => d.allergens.length === 0);

  // 2. Skor deterministik berbasis fase + gejala + konteks custom
  const scored = pool.map((dish) => {
    let score = 10;

    if (effectivePhase !== "lewati" && dish.phases.includes(effectivePhase)) {
      score += 18;
    }

    let symptomMatches = 0;
    for (const sym of input.symptoms) {
      if (dish.symptoms.includes(sym)) {
        symptomMatches += 1;
        score += 14;
      }
    }

    if (intent.wantsBudget) {
      score += dish.budget === "hemat" ? 16 : -6;
    }
    if (intent.wantsWarm) {
      score += dish.warmth === "hangat" ? 14 : dish.warmth === "segar" ? -8 : 0;
    }
    if (intent.wantsFresh) {
      score += dish.warmth === "segar" ? 14 : 0;
    }
    if (intent.wantsSweet && dish.category === "manis_hangat") {
      score += 14;
    }
    if (intent.wantsHeavy && dish.category === "makanan_utama") {
      score += 10;
    }
    if (intent.wantsLight && (dish.category === "kuah_hangat" || dish.category === "ringan_segar")) {
      score += 8;
    }
    if (intent.preferredCuisine && dish.cuisine === intent.preferredCuisine) {
      score += 15;
    }

    // Bonus kata kunci spesifik dari customInput
    const lowerCustom = input.customInput.toLowerCase();
    for (const kw of dish.keywords) {
      if (kw.length >= 3 && lowerCustom.includes(kw)) {
        score += 9;
      }
    }

    // Tie-breaker halus berbasis hari/input agar variasi tetap terasa segar
    const seed =
      (input.cycleDay ?? 7) +
      input.symptoms.length * 3 +
      input.customInput.length +
      dish.id.charCodeAt(0);
    score += (seed % 5) * 0.4;

    return { dish, score, symptomMatches };
  });

  scored.sort((a, b) => b.score - a.score);

  // 3. Pilih tepat 3 rekomendasi dengan keragaman kategori & cuisine
  const chosen: CuratedDish[] = [];
  const usedCategories = new Map<DishCategory, number>();
  const usedCuisines = new Map<CuisineGroup, number>();

  for (const item of scored) {
    if (chosen.length >= 3) break;
    const catCount = usedCategories.get(item.dish.category) ?? 0;
    const cuiCount = usedCuisines.get(item.dish.cuisine) ?? 0;

    // Hindari 3 makanan dengan kategori identik (kecuali kandidat terbatas)
    const maxSameCat = intent.wantsWarm && item.dish.category === "kuah_hangat" ? 2 : 1;
    const maxSameCuisine = intent.preferredCuisine ? 3 : 2;

    if (catCount < maxSameCat && cuiCount < maxSameCuisine) {
      chosen.push(item.dish);
      usedCategories.set(item.dish.category, catCount + 1);
      usedCuisines.set(item.dish.cuisine, cuiCount + 1);
    }
  }

  // Lengkapi hingga tepat 3 jika masih kurang
  for (const item of scored) {
    if (chosen.length >= 3) break;
    if (!chosen.some((c) => c.id === item.dish.id)) {
      chosen.push(item.dish);
    }
  }

  const recommendations = chosen.slice(0, 3).map((dish): FoodRecommendation => {
    let tip = dish.servingTip;
    if (intent.noSpicy && !/pedas|sambal|cabai/i.test(tip)) {
      tip = `${tip} Pastikan pesan tanpa sambal atau lada berlebih agar perut nyaman.`;
    }
    return {
      name: dish.name,
      reason: dish.baseReason,
      nutritionHighlight: dish.nutritionHighlight,
      servingTip: tip,
      mapsQuery: dish.mapsQuery,
    };
  });

  return {
    source: "fallback",
    fallbackReason,
    empathyNote: buildEmpathyNote(effectivePhase, input.symptoms, intent),
    focusNutrients: collectFocusNutrients(effectivePhase, input.symptoms),
    recommendations: recommendations as [
      FoodRecommendation,
      FoodRecommendation,
      FoodRecommendation,
    ],
  };
}
