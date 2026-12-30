import type {
  CarParkingStatus,
  CheckInInput,
  CyclePhase,
  DailyFocus,
  FallbackReason,
  FoodRecommendation,
  RecommendResponse,
  SymptomId,
} from "@/types/nourish";
import { estimatePhaseFromDay } from "./constants";
import { areFoodNamesSimilar } from "./storage";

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
  dailyFocuses: Exclude<DailyFocus, "lewati">[];
  symptoms: SymptomId[];
  allergens: AllergenTag[];
  budget: "hemat" | "menengah";
  warmth: "hangat" | "segar" | "netral";
  nutritionHighlight: string;
  baseReason: string;
  servingTip: string;
  priceRange: string;
  carParkingStatus: CarParkingStatus;
  carParkingNote: string;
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

const DAILY_FOCUS_NUTRIENTS: Record<DailyFocus, string[]> = {
  bingung_makan: ["Nutrisi Seimbang", "Protein & Serat", "Porsi Nyaman"],
  aktivitas_padat: ["Karbo Kompleks", "Protein Stabil", "Vitamin B Fokus"],
  pemulihan: ["Kaldu Hangat", "Rempah & Vitamin C", "Ramah Lambung"],
  olahraga: ["Protein Tinggi", "Kalium & Elektrolit", "Karbo Pemulihan"],
  comfort_food: ["Magnesium Penenang", "Kehangatan Nyaman", "Gula Darah Stabil"],
  lewati: ["Nutrisi Seimbang", "Protein & Serat", "Hidrasi Cukup"],
};

const SYMPTOM_NUTRIENTS: Record<SymptomId, string> = {
  kram_perut: "Magnesium & Jahe Hangat",
  perut_sensitif: "Tekstur Lembut Ramah Lambung",
  kembung: "Kalium & Serat Ringan",
  lemas: "Zat Besi & Vitamin B",
  butuh_fokus: "Protein & Energi Stabil",
  stres_cemas: "Magnesium & Triptofan",
  mual: "Jahe & Kaldu Ringan",
  pengen_manis: "Karbo Kompleks & Kakao",
  pengen_hangat: "Kuah Kaldu & Rempah Hangat",
  lapar_berat: "Protein & Serat Mengenyangkan",
};

/**
 * Katalog menu harian realistis untuk semua gender, mudah ditemukan di Jabodetabek & kota Indonesia:
 * mencakup kuliner Nusantara, comfort food Asia, serta pilihan Western / cafe / healthy bowl.
 */
export const CURATED_MENU_CATALOG: CuratedDish[] = [
  // ===================== MENU LOKAL INDONESIA =====================
  {
    id: "soto-ayam-bening",
    name: "Soto Ayam Kuah Bening",
    cuisine: "indonesia",
    category: "kuah_hangat",
    phases: ["menstruasi", "luteal", "folikuler"],
    dailyFocuses: ["pemulihan", "bingung_makan", "comfort_food"],
    symptoms: ["kram_perut", "perut_sensitif", "pengen_hangat", "mual", "lemas", "kembung"],
    allergens: ["ayam", "hewani"],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Protein ringan & kunyit anti-inflamasi",
    baseReason:
      "Kuah kaldu kunyit yang hangat membantu menenangkan perut dan tenggorokan, terasa ringan tanpa bikin enek.",
    servingTip:
      "Pilih kuah bening tanpa koya/santan berlebih, tambahkan perasan jeruk nipis dan kurangi sambal bila perut sensitif.",
    priceRange: "Rp20.000 – Rp38.000 / porsi",
    carParkingStatus: "terbatas",
    carParkingNote:
      "Kedai soto pinggir jalan umumnya parkir mobil terbatas; rumah makan soto ruko/cabang besar lebih ramah mobil.",
    mapsQuery: "soto ayam",
    keywords: ["kuah", "hangat", "indonesia", "ayam", "kunyit", "ringan", "flu", "masuk angin", "radang"],
  },
  {
    id: "bubur-kacang-hijau-jahe",
    name: "Bubur Kacang Hijau Jahe",
    cuisine: "indonesia",
    category: "manis_hangat",
    phases: ["menstruasi", "luteal"],
    dailyFocuses: ["pemulihan", "comfort_food"],
    symptoms: ["pengen_manis", "kram_perut", "perut_sensitif", "lemas", "pengen_hangat", "stres_cemas"],
    allergens: [],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Zat Besi nabati & Magnesium",
    baseReason:
      "Kacang hijau kaya zat besi, protein nabati, dan magnesium untuk pulihkan tenaga, sementara kuah jahe menghangatkan badan.",
    servingTip:
      "Minta santan sedikit saja atau pisah santan, lalu tambahkan ekstra kuah jahe hangat.",
    priceRange: "Rp12.000 – Rp22.000 / porsi",
    carParkingStatus: "kurang_ramah",
    carParkingNote:
      "Umumnya dijual di warung tenda/gerobak pinggir jalan yang kurang ramah parkir mobil; lebih praktis takeaway/ojol.",
    mapsQuery: "bubur kacang hijau",
    keywords: ["manis", "hangat", "jahe", "vegetarian", "vegan", "indonesia", "masuk angin"],
  },
  {
    id: "sop-daging-bening",
    name: "Sup Daging Bening & Sayur",
    cuisine: "indonesia",
    category: "kuah_hangat",
    phases: ["menstruasi", "luteal"],
    dailyFocuses: ["pemulihan", "olahraga", "bingung_makan"],
    symptoms: ["lemas", "kram_perut", "perut_sensitif", "pengen_hangat", "lapar_berat"],
    allergens: ["daging_merah", "hewani"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Zat Besi Heme & Vitamin B12",
    baseReason:
      "Daging sapi membantu memulihkan stamina dan zat besi saat badan terasa drop, disajikan dalam kuah bening yang ramah di lambung.",
    servingTip:
      "Nikmati hangat bersama wortel, kentang, dan perasan jeruk limau untuk bantu penyerapan zat besi.",
    priceRange: "Rp35.000 – Rp60.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Rumah makan sop sapi umumnya berupa ruko atau resto keluarga yang cukup ramah parkir mobil.",
    mapsQuery: "sop daging",
    keywords: ["sapi", "daging", "kuah", "hangat", "kenyang", "indonesia", "protein", "flu"],
  },
  {
    id: "sop-iga-bening",
    name: "Sop Iga Sapi Kuah Bening",
    cuisine: "indonesia",
    category: "kuah_hangat",
    phases: ["menstruasi", "luteal"],
    dailyFocuses: ["comfort_food", "olahraga", "bingung_makan"],
    symptoms: ["lapar_berat", "lemas", "pengen_hangat", "kram_perut"],
    allergens: ["daging_merah", "hewani"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Zat Besi, Zinc & Protein",
    baseReason:
      "Kaldu sapi hangat dan potongan daging empuk memberi energi mantap saat lapar berat atau badan butuh pemulihan.",
    servingTip:
      "Minta kuah bening tidak terlalu berminyak, dampingi nasi hangat dan sambal dipisah.",
    priceRange: "Rp45.000 – Rp75.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Restoran sop iga umumnya memiliki area parkir khusus yang ramah untuk kendaraan mobil.",
    mapsQuery: "sop iga",
    keywords: ["iga", "sapi", "kuah", "kenyang", "indonesia", "protein"],
  },
  {
    id: "ayam-bakar-madu-lalapan",
    name: "Ayam Bakar Madu, Tahu Tempe & Lalapan",
    cuisine: "indonesia",
    category: "makanan_utama",
    phases: ["folikuler", "ovulasi", "luteal"],
    dailyFocuses: ["olahraga", "aktivitas_padat", "bingung_makan"],
    symptoms: ["lapar_berat", "lemas", "butuh_fokus"],
    allergens: ["ayam", "hewani"],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Protein tinggi & Kalori seimbang",
    baseReason:
      "Ayam panggang kaya protein tanpa minyak goreng berlebih, ditambah tahu tempe dan lalapan segar yang bikin kenyang tahan lama.",
    servingTip:
      "Pilih bagian dada bila ingin protein lebih padat, dan atur level sambal sesuai kenyamanan perut.",
    priceRange: "Rp25.000 – Rp45.000 / porsi",
    carParkingStatus: "terbatas",
    carParkingNote:
      "Warung ayam bakar pinggir jalan parkir mobilnya terbatas, sedangkan rumah makan ayam bakar ruko cukup ramah mobil.",
    mapsQuery: "ayam bakar madu",
    keywords: ["ayam", "bakar", "panggang", "protein", "gym", "kenyang", "indonesia"],
  },
  {
    id: "gado-gado-sayur",
    name: "Gado-Gado Sayur & Tahu Tempe",
    cuisine: "indonesia",
    category: "makanan_utama",
    phases: ["folikuler", "ovulasi", "luteal"],
    dailyFocuses: ["aktivitas_padat", "bingung_makan"],
    symptoms: ["kembung", "lapar_berat", "lemas", "butuh_fokus"],
    allergens: ["kacang", "telur"],
    budget: "hemat",
    warmth: "netral",
    nutritionHighlight: "Serat nabati, Folat & Protein",
    baseReason:
      "Sayuran rebus segar dipadukan tahu, tempe, dan telur memberi asupan serat serta protein seimbang tanpa bikin cepat ngantuk.",
    servingTip:
      "Minta bumbu kacang tidak terlalu pedas dan kurangi kerupuk gorengan bila perut sedang sensitif.",
    priceRange: "Rp18.000 – Rp32.000 / porsi",
    carParkingStatus: "terbatas",
    carParkingNote:
      "Sebagian besar depot gado-gado berada di ruko/pinggir jalan dengan parkir mobil terbatas; gerai di mall ramah mobil.",
    mapsQuery: "gado gado",
    keywords: ["sayur", "vegetarian", "tempe", "tahu", "indonesia", "sehat", "fokus"],
  },
  {
    id: "pecel-sayur-tempe",
    name: "Nasi Pecel Sayur & Tempe",
    cuisine: "indonesia",
    category: "makanan_utama",
    phases: ["folikuler", "ovulasi"],
    dailyFocuses: ["aktivitas_padat", "bingung_makan"],
    symptoms: ["lemas", "lapar_berat", "kembung", "butuh_fokus"],
    allergens: ["kacang"],
    budget: "hemat",
    warmth: "netral",
    nutritionHighlight: "Folat, Serat & Protein Nabati",
    baseReason:
      "Kombinasi bayam, tauge, kacang panjang, dan tempe kaya serat dan protein nabati yang menjaga energi tetap ringan.",
    servingTip:
      "Pilih sambal pecel level sedang/tidak pedas dan tambahkan tempe bacem atau telur rebus.",
    priceRange: "Rp15.000 – Rp28.000 / porsi",
    carParkingStatus: "terbatas",
    carParkingNote:
      "Warung pecel lokal umumnya parkir bahu jalan/terbatas; pilih cabang rumah makan bila membawa mobil.",
    mapsQuery: "nasi pecel",
    keywords: ["sayur", "vegetarian", "indonesia", "hemat"],
  },
  {
    id: "pepes-ikan-tahu",
    name: "Pepes Ikan & Tahu Kemangi",
    cuisine: "indonesia",
    category: "makanan_utama",
    phases: ["menstruasi", "folikuler", "ovulasi", "luteal"],
    dailyFocuses: ["aktivitas_padat", "olahraga", "pemulihan"],
    symptoms: ["kram_perut", "perut_sensitif", "kembung", "stres_cemas", "lapar_berat", "butuh_fokus"],
    allergens: ["ikan", "seafood", "hewani"],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Omega-3 & Protein Bebas Minyak",
    baseReason:
      "Dimasak dengan cara dikukus dan beraroma kemangi, pepes ikan kaya omega-3 dan protein tinggi tanpa tambahan minyak berlebih.",
    servingTip:
      "Cocok dipadukan dengan nasi hangat dan sayur asem/sayur bening agar makin segar dan nyaman.",
    priceRange: "Rp22.000 – Rp42.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Rumah makan Sunda yang menyajikan pepes ikan umumnya memiliki lahan parkir mobil yang memadai.",
    mapsQuery: "rumah makan sunda pepes ikan",
    keywords: ["ikan", "kukus", "sehat", "omega 3", "indonesia", "protein", "sunda"],
  },
  {
    id: "sayur-bayam-tempe",
    name: "Sayur Bayam Jagung & Tempe",
    cuisine: "indonesia",
    category: "kuah_hangat",
    phases: ["menstruasi", "folikuler", "ovulasi"],
    dailyFocuses: ["pemulihan", "bingung_makan"],
    symptoms: ["kembung", "perut_sensitif", "mual", "lemas", "kram_perut", "pengen_hangat"],
    allergens: [],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Zat Besi, Kalium & Folat",
    baseReason:
      "Kuah sayur bening bayam dan jagung sangat ringan di lambung, kaya kalium untuk bantu kurangi rasa begah dan panas dalam.",
    servingTip:
      "Padukan dengan tempe/tahu kukus atau bacem dan hindari gorengan berminyak bila tenggorokan kurang nyaman.",
    priceRange: "Rp15.000 – Rp25.000 / porsi",
    carParkingStatus: "terbatas",
    carParkingNote:
      "Warteg/warung rumahan umumnya parkir mobil terbatas di bahu jalan; lebih mudah diakses motor atau pesan antar.",
    mapsQuery: "warteg sayur bayam",
    keywords: ["bayam", "vegetarian", "vegan", "bening", "hemat", "indonesia", "sariawan", "panas dalam"],
  },
  {
    id: "bubur-ayam-polos",
    name: "Bubur Ayam Hangat (Ringan)",
    cuisine: "indonesia",
    category: "kuah_hangat",
    phases: ["menstruasi", "luteal"],
    dailyFocuses: ["pemulihan", "comfort_food"],
    symptoms: ["mual", "perut_sensitif", "kram_perut", "pengen_hangat", "kembung", "lemas"],
    allergens: ["ayam", "hewani"],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Karbohidrat lembut & Protein mudah cerna",
    baseReason:
      "Tekstur bubur yang lembut dan hangat sangat bersahabat saat maag, mual, masuk angin, atau kurang nafsu makan.",
    servingTip:
      "Kurangi cakwe/kerupuk berminyak, tambahkan kaldu hangat dan daun bawang secukupnya.",
    priceRange: "Rp15.000 – Rp28.000 / porsi",
    carParkingStatus: "terbatas",
    carParkingNote:
      "Kedai bubur pagi umumnya parkir mobil terbatas di pinggir jalan; pilih gerai ruko jika membawa mobil.",
    mapsQuery: "bubur ayam",
    keywords: ["bubur", "hangat", "mual", "maag", "gerd", "ringan", "sarapan", "indonesia", "diare"],
  },
  {
    id: "nasi-tim-ayam",
    name: "Nasi Tim Ayam Jamur",
    cuisine: "indonesia",
    category: "makanan_utama",
    phases: ["menstruasi", "luteal", "folikuler"],
    dailyFocuses: ["pemulihan", "bingung_makan", "comfort_food"],
    symptoms: ["mual", "perut_sensitif", "lemas", "pengen_hangat", "kram_perut", "lapar_berat"],
    allergens: ["ayam", "hewani"],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Protein lembut & Vitamin B6",
    baseReason:
      "Nasi tim kukus yang empuk bersama ayam jamur dan kuah kaldu bening bikin lambung nyaman sekaligus mengisi tenaga.",
    servingTip:
      "Sajikan selagi panas dengan ekstra kuah kaldu jahe ringan dan sedikit daun bawang.",
    priceRange: "Rp22.000 – Rp38.000 / porsi",
    carParkingStatus: "terbatas",
    carParkingNote:
      "Kedai bakmi/nasi tim di ruko biasanya menyediakan beberapa slot parkir mobil di depan toko.",
    mapsQuery: "nasi tim ayam",
    keywords: ["kukus", "hangat", "nyaman", "ayam", "maag", "radang", "indonesia"],
  },
  {
    id: "nasi-hainan-ayam-rebus",
    name: "Nasi Hainan Ayam Rebus & Kuah Kaldu",
    cuisine: "asia",
    category: "makanan_utama",
    phases: ["folikuler", "ovulasi", "menstruasi"],
    dailyFocuses: ["olahraga", "aktivitas_padat", "pemulihan", "bingung_makan"],
    symptoms: ["lapar_berat", "lemas", "perut_sensitif", "butuh_fokus"],
    allergens: ["ayam", "hewani"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Protein bersih, Jahe & Karbohidrat seimbang",
    baseReason:
      "Ayam rebus lembut yang kaya protein tanpa gorengan dipadukan nasi kaldu gurih dan saus jahe bikin kenyang mantap namun ramah pencernaan.",
    servingTip:
      "Tambahkan sayur sawi/pakcoy rebus dan pilih ayam rebus (steamed) bila sedang menghindari makanan berminyak.",
    priceRange: "Rp35.000 – Rp58.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Restoran nasi hainan umumnya berlokasi di ruko atau pusat perbelanjaan dengan parkir mobil yang nyaman.",
    mapsQuery: "nasi hainan ayam",
    keywords: ["hainan", "ayam", "rebus", "protein", "gym", "jahe", "radang", "kenyang"],
  },
  {
    id: "rawon-daging",
    name: "Rawon Daging Kuah Hangat",
    cuisine: "indonesia",
    category: "kuah_hangat",
    phases: ["menstruasi", "luteal"],
    dailyFocuses: ["comfort_food", "bingung_makan", "olahraga"],
    symptoms: ["lemas", "pengen_hangat", "lapar_berat", "kram_perut"],
    allergens: ["daging_merah", "hewani"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Zat Besi Heme & Antioksidan Kluwek",
    baseReason:
      "Kuah rempah kluwek yang hangat dan daging sapi membantu memulihkan stamina serta menghangatkan tubuh di cuaca dingin.",
    servingTip:
      "Tambahkan tauge segar untuk serat dan perasan jeruk nipis; kurangi telur asin jika sedang kembung.",
    priceRange: "Rp32.000 – Rp55.000 / porsi",
    carParkingStatus: "terbatas",
    carParkingNote:
      "Depot rawon ruko umumnya punya parkir terbatas di depan area; cabang restoran Jawa Timur lebih ramah mobil.",
    mapsQuery: "rawon daging",
    keywords: ["rawon", "sapi", "kuah", "hangat", "indonesia", "kenyang"],
  },
  {
    id: "capcay-kuah-sayur",
    name: "Capcay Kuah Sayur Hangat",
    cuisine: "indonesia",
    category: "kuah_hangat",
    phases: ["folikuler", "ovulasi", "luteal", "menstruasi"],
    dailyFocuses: ["pemulihan", "aktivitas_padat", "bingung_makan"],
    symptoms: ["kembung", "perut_sensitif", "pengen_hangat", "mual", "lemas"],
    allergens: [],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Vitamin C, Kalium & Serat",
    baseReason:
      "Beragam sayuran warna-warni dalam kuah hangat membantu hidrasi tubuh, meredakan kembung, dan tetap ringan dicerna.",
    servingTip:
      "Minta versi sayur + jamur/tahu (atau ayam tanpa udang jika alergi seafood) dengan garam sedang.",
    priceRange: "Rp22.000 – Rp40.000 / porsi",
    carParkingStatus: "terbatas",
    carParkingNote:
      "Kedai chinese food kaki lima parkir mobilnya terbatas, sedangkan restoran keluarga umumnya ramah mobil.",
    mapsQuery: "capcay kuah",
    keywords: ["sayur", "kuah", "vegetarian", "sehat", "hemat", "indonesia", "panas dalam", "sariawan"],
  },
  {
    id: "pisang-bakar-cokelat",
    name: "Pisang Bakar Cokelat Hitam Hangat",
    cuisine: "indonesia",
    category: "manis_hangat",
    phases: ["menstruasi", "luteal"],
    dailyFocuses: ["comfort_food"],
    symptoms: ["pengen_manis", "stres_cemas", "kram_perut", "pengen_hangat"],
    allergens: ["susu"],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Kalium, Vitamin B6 & Magnesium",
    baseReason:
      "Pisang kaya kalium dan vitamin B6 untuk mood, dipadukan cokelat hangat yang memenuhi keinginan manis dengan nyaman.",
    servingTip:
      "Minta kurangi kental manis/gula tambahan agar manisnya tetap lembut dan tidak bikin enek.",
    priceRange: "Rp15.000 – Rp28.000 / porsi",
    carParkingStatus: "terbatas",
    carParkingNote:
      "Kedai roti/pisang bakar malam biasanya parkir bahu jalan; kafe yang menyediakan menu ini lebih ramah mobil.",
    mapsQuery: "pisang bakar coklat",
    keywords: ["manis", "cokelat", "pisang", "camilan", "hangat", "vegetarian"],
  },
  {
    id: "wedang-jahe-rempah",
    name: "Wedang Jahe Rempah Hangat",
    cuisine: "indonesia",
    category: "manis_hangat",
    phases: ["menstruasi", "luteal"],
    dailyFocuses: ["pemulihan", "comfort_food"],
    symptoms: ["kram_perut", "perut_sensitif", "mual", "kembung", "pengen_hangat", "stres_cemas"],
    allergens: [],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Gingerol Anti-inflamasi & Penenang",
    baseReason:
      "Jahe segar alami sangat dikenal membantu meredakan mual, masuk angin, perut kembung, serta melegakan tenggorokan.",
    servingTip:
      "Pilih manis tipis dari gula aren/madu, cocok ditemani camilan rebus seperti kacang atau pisang rebus.",
    priceRange: "Rp10.000 – Rp22.000 / porsi",
    carParkingStatus: "kurang_ramah",
    carParkingNote:
      "Angkringan/gerobak wedang pinggir jalan biasanya kurang ramah mobil; kedai jamu modern di ruko lebih mudah parkir.",
    mapsQuery: "wedang jahe",
    keywords: ["jahe", "minuman", "hangat", "mual", "kram", "masuk angin", "flu", "batuk", "vegan", "vegetarian"],
  },
  {
    id: "nasi-bakar-ayam",
    name: "Nasi Bakar Ayam Kemangi",
    cuisine: "indonesia",
    category: "makanan_utama",
    phases: ["folikuler", "luteal", "ovulasi"],
    dailyFocuses: ["aktivitas_padat", "bingung_makan", "comfort_food"],
    symptoms: ["lapar_berat", "lemas", "stres_cemas", "butuh_fokus"],
    allergens: ["ayam", "hewani"],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Karbohidrat beraroma & Protein",
    baseReason:
      "Aroma daun pisang dan kemangi yang harum membangkitkan selera makan, praktis dan porsinya pas mengenyangkan.",
    servingTip:
      "Pilih isian ayam kemangi atau tongkol non-pedas, tambah lalapan atau tahu kukus sebagai pendamping.",
    priceRange: "Rp20.000 – Rp35.000 / porsi",
    carParkingStatus: "terbatas",
    carParkingNote:
      "Kedai nasi bakar umumnya berupa ruko kecil atau warung dengan parkir mobil terbatas.",
    mapsQuery: "nasi bakar ayam",
    keywords: ["nasi", "ayam", "kenyang", "hemat", "indonesia"],
  },
  {
    id: "siomay-tahu-kukus",
    name: "Siomay & Tahu Kukus Hangat",
    cuisine: "indonesia",
    category: "ringan_segar",
    phases: ["folikuler", "ovulasi", "luteal"],
    dailyFocuses: ["bingung_makan", "aktivitas_padat"],
    symptoms: ["lapar_berat", "lemas", "kembung"],
    allergens: ["ikan", "seafood", "kacang", "gluten", "hewani"],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Protein kukus & Karbohidrat seimbang",
    baseReason:
      "Diolah dengan dikukus tanpa minyak berlebih, pilihan tahu, kentang, pare, dan kol terasa mengenyangkan namun tetap ringan.",
    servingTip:
      "Tambahkan perasan jeruk limau dan minta bumbu kacang tidak terlalu pedas atau dipisah.",
    priceRange: "Rp18.000 – Rp35.000 / porsi",
    carParkingStatus: "terbatas",
    carParkingNote:
      "Gerobak siomay kurang ramah mobil, tetapi kedai siomay ruko atau food court mall umumnya ramah parkir mobil.",
    mapsQuery: "siomay bandung",
    keywords: ["kukus", "tahu", "hemat", "indonesia", "ringan"],
  },
  {
    id: "jus-alpukat-kurma",
    name: "Jus Alpukat Kurma / Cokelat Ringan",
    cuisine: "indonesia",
    category: "manis_hangat",
    phases: ["ovulasi", "luteal", "folikuler"],
    dailyFocuses: ["olahraga", "aktivitas_padat", "comfort_food"],
    symptoms: ["pengen_manis", "stres_cemas", "lemas", "kembung", "butuh_fokus"],
    allergens: [],
    budget: "hemat",
    warmth: "segar",
    nutritionHighlight: "Lemak baik, Kalium & Magnesium",
    baseReason:
      "Alpukat kaya lemak sehat dan kalium yang membantu menjaga fokus dan mood stabil serta memberi rasa kenyang lembut.",
    servingTip:
      "Pesan tanpa gula tambahan atau ganti dengan kurma/madu, dan tanpa susu kental manis berlebih.",
    priceRange: "Rp16.000 – Rp32.000 / gelas",
    carParkingStatus: "terbatas",
    carParkingNote:
      "Kedai jus pinggir jalan umumnya parkir mobil terbatas; gerai jus di ruko/mall lebih mudah parkir.",
    mapsQuery: "jus alpukat",
    keywords: ["alpukat", "manis", "segar", "vegetarian", "vegan", "buah", "sariawan"],
  },
  {
    id: "bakso-kuah-bening",
    name: "Bakso Sapi Kuah Bening & Sawi",
    cuisine: "indonesia",
    category: "kuah_hangat",
    phases: ["menstruasi", "luteal"],
    dailyFocuses: ["comfort_food", "bingung_makan", "pemulihan"],
    symptoms: ["pengen_hangat", "lapar_berat", "kram_perut", "lemas"],
    allergens: ["daging_merah", "gluten", "hewani"],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Protein daging & Kaldu hangat",
    baseReason:
      "Kuah kaldu sapi yang gurih dan hangat adalah comfort food paling cepat menaikkan mood saat tubuh lelah atau hujan.",
    servingTip:
      "Minta ekstra sayur sawi/tauge, kurangi saus botol dan sambal jika perut lagi mudah perih.",
    priceRange: "Rp20.000 – Rp38.000 / porsi",
    carParkingStatus: "terbatas",
    carParkingNote:
      "Warung bakso lokal umumnya parkir mobil terbatas; kedai bakso besar/cabang ruko biasanya punya parkiran mobil.",
    mapsQuery: "bakso sapi",
    keywords: ["bakso", "kuah", "hangat", "sapi", "hemat", "indonesia"],
  },

  // ===================== MENU JEPANG, KOREA & ASIA =====================
  {
    id: "kake-udon-kuah",
    name: "Udon Kuah Dashi Hangat (Kake / Kitsune Udon)",
    cuisine: "asia",
    category: "kuah_hangat",
    phases: ["menstruasi", "luteal", "folikuler"],
    dailyFocuses: ["pemulihan", "comfort_food", "bingung_makan"],
    symptoms: ["pengen_hangat", "perut_sensitif", "kram_perut", "mual", "stres_cemas", "lapar_berat"],
    allergens: ["gluten"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Karbohidrat lembut & Kaldu hangat ringan",
    baseReason:
      "Mie udon lembut dalam kuah dashi yang hangat dan ringan terasa menenangkan saat hujan, perut sensitif, atau butuh makanan rendah minyak.",
    servingTip:
      "Tambahkan parutan jahe segar dan daun bawang secukupnya; pilih topping tahu manis (kitsune) atau ayam panggang.",
    priceRange: "Rp45.000 – Rp75.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Restoran udon umumnya berada di dalam mall atau area komersial dengan parkir mobil luas.",
    mapsQuery: "udon jepang",
    keywords: ["jepang", "udon", "kuah", "hangat", "mie", "nyaman", "maag", "flu"],
  },
  {
    id: "ramen-shoyu-hangat",
    name: "Ramen Kuah Shoyu / Tori Paitan Ringan",
    cuisine: "asia",
    category: "kuah_hangat",
    phases: ["menstruasi", "luteal"],
    dailyFocuses: ["comfort_food", "bingung_makan"],
    symptoms: ["pengen_hangat", "lapar_berat", "stres_cemas", "lemas"],
    allergens: ["gluten", "ayam", "telur", "hewani"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Protein, Kolagen kaldu & Energi hangat",
    baseReason:
      "Kaldu ayam hangat beraroma gurih dengan telur ajitama dan mie kenyal sangat memuaskan saat lapar berat atau penat.",
    servingTip:
      "Pilih kuah shoyu/kaldu ayam non-pedas, dan imbangi dengan ekstra sayur atau ocha hangat tanpa gula.",
    priceRange: "Rp50.000 – Rp85.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Kedai ramen modern banyak berada di mall dan kawasan ruko besar yang ramah parkir mobil.",
    mapsQuery: "ramen halal",
    keywords: ["jepang", "ramen", "kuah", "hangat", "kenyang"],
  },
  {
    id: "salmon-teriyaki-bento",
    name: "Salmon Teriyaki Bento & Edamame",
    cuisine: "asia",
    category: "makanan_utama",
    phases: ["menstruasi", "folikuler", "ovulasi", "luteal"],
    dailyFocuses: ["aktivitas_padat", "olahraga", "bingung_makan"],
    symptoms: ["kram_perut", "stres_cemas", "lemas", "lapar_berat", "butuh_fokus"],
    allergens: ["ikan", "seafood", "hewani"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Omega-3 EPA/DHA & Vitamin D",
    baseReason:
      "Ikan salmon kaya omega-3 yang mendukung fokus otak, pemulihan otot, serta membantu menjaga kestabilan mood.",
    servingTip:
      "Lengkapi dengan sup miso hangat dan salad kol/edamame agar asupan serat dan probiotiknya seimbang.",
    priceRange: "Rp55.000 – Rp95.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Restoran Jepang penyaji bento salmon umumnya berada di mall atau ruko besar dengan parkiran mobil memadai.",
    mapsQuery: "salmon teriyaki",
    keywords: ["jepang", "salmon", "ikan", "bento", "omega 3", "sehat", "fokus", "gym", "protein"],
  },
  {
    id: "gyudon-beef-bowl",
    name: "Gyudon Beef Bowl Hangat & Sup Miso",
    cuisine: "asia",
    category: "makanan_utama",
    phases: ["menstruasi", "luteal", "folikuler"],
    dailyFocuses: ["olahraga", "aktivitas_padat", "bingung_makan"],
    symptoms: ["lemas", "lapar_berat", "pengen_hangat", "butuh_fokus"],
    allergens: ["daging_merah", "hewani"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Zat Besi Heme, Zinc & Protein",
    baseReason:
      "Irisan daging sapi empuk di atas nasi hangat cepat mengembalikan tenaga, protein, dan zat besi saat aktivitas padat atau habis olahraga.",
    servingTip:
      "Tambahkan semangkuk sup miso hangat atau sayuran pendamping agar pencernaan tetap ringan.",
    priceRange: "Rp42.000 – Rp72.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Gerai beef bowl umumnya berlokasi di mall, rest area, atau kompleks ruko yang ramah parkir mobil.",
    mapsQuery: "gyudon beef bowl",
    keywords: ["jepang", "sapi", "daging", "kenyang", "rice bowl", "gym", "protein"],
  },
  {
    id: "chicken-katsu-salad",
    name: "Chicken Teriyaki / Katsu Bento & Salad",
    cuisine: "asia",
    category: "makanan_utama",
    phases: ["folikuler", "ovulasi", "luteal"],
    dailyFocuses: ["olahraga", "aktivitas_padat", "bingung_makan"],
    symptoms: ["lapar_berat", "lemas", "butuh_fokus"],
    allergens: ["ayam", "gluten", "telur", "hewani"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Protein tinggi & Vitamin B3",
    baseReason:
      "Porsi protein ayam yang mengenyangkan dipadukan salad kol renyah cocok ketika lapar berat dan butuh tenaga tahan lama.",
    servingTip:
      "Jika perut sedang sensitif gorengan, pilih versi Chicken Teriyaki panggang dengan dressing wijen secukupnya.",
    priceRange: "Rp38.000 – Rp65.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Restoran bento Jepang mayoritas memiliki akses parkir mobil di mall atau kompleks ruko.",
    mapsQuery: "chicken teriyaki bento",
    keywords: ["jepang", "ayam", "bento", "kenyang", "protein"],
  },
  {
    id: "sundubu-jjigae",
    name: "Sundubu Jjigae (Sup Tahu Lembut Korea)",
    cuisine: "asia",
    category: "kuah_hangat",
    phases: ["menstruasi", "luteal", "folikuler"],
    dailyFocuses: ["comfort_food", "pemulihan", "bingung_makan"],
    symptoms: ["pengen_hangat", "kram_perut", "stres_cemas", "lemas"],
    allergens: ["telur"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Protein tahu sutra lembut & Kalsium",
    baseReason:
      "Tahu sutra lembut dalam kuah panas yang kaya rasa memberi sensasi hangat menyeluruh dan protein yang mudah dicerna.",
    servingTip:
      "Minta versi kaldu putih (non-pedas) dan isian tahu/jamur/daging (tanpa seafood bila alergi).",
    priceRange: "Rp55.000 – Rp90.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Restoran Korea umumnya berada di mall atau area ruko kuliner dengan parkir mobil yang memadai.",
    mapsQuery: "sundubu jjigae",
    keywords: ["korea", "tahu", "kuah", "hangat", "nyaman"],
  },
  {
    id: "bibimbap-sayur-telur",
    name: "Bibimbap Sayur & Telur Hangat",
    cuisine: "asia",
    category: "makanan_utama",
    phases: ["folikuler", "ovulasi", "luteal"],
    dailyFocuses: ["aktivitas_padat", "olahraga", "bingung_makan"],
    symptoms: ["lapar_berat", "kembung", "lemas", "butuh_fokus"],
    allergens: ["telur"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Serat beragam, Folat & Protein",
    baseReason:
      "Perpaduan aneka sayur tumis ringan (bayam, wortel, tauge, jamur) dan telur bikin kenyang stabil tanpa bikin berat.",
    servingTip:
      "Minta saus gochujang dipisah agar kamu bisa atur tingkat pedas sesuai kenyamanan perut.",
    priceRange: "Rp48.000 – Rp80.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Restoran Korea biasanya berlokasi di mall atau area ruko yang ramah parkir mobil.",
    mapsQuery: "bibimbap korea",
    keywords: ["korea", "sayur", "vegetarian", "sehat", "nasi", "fokus"],
  },
  {
    id: "bubur-congee-chinese",
    name: "Bubur Ayam / Ikan ala Chinese (Congee)",
    cuisine: "asia",
    category: "kuah_hangat",
    phases: ["menstruasi", "luteal"],
    dailyFocuses: ["pemulihan", "comfort_food"],
    symptoms: ["mual", "perut_sensitif", "kram_perut", "pengen_hangat", "kembung", "stres_cemas"],
    allergens: ["ayam", "hewani"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Hidrasi hangat & Karbohidrat mudah cerna",
    baseReason:
      "Bubur masak lambat dengan irisan jahe tipis sangat lembut untuk lambung yang sensitif, mual, radang, atau kurang fit.",
    servingTip:
      "Minta tambahan irisan jahe segar dan pilih topping ayam/ikan, kurangi minyak wijen berlebih.",
    priceRange: "Rp35.000 – Rp60.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Restoran congee/bubur Chinese banyak hadir di mall dan ruko besar yang ramah parkir mobil.",
    mapsQuery: "bubur ta wan",
    keywords: ["chinese", "bubur", "congee", "jahe", "mual", "maag", "radang", "diare", "hangat"],
  },
  {
    id: "sapo-tahu-sayur",
    name: "Sapo Tahu Sayur & Jamur Hangat",
    cuisine: "asia",
    category: "kuah_hangat",
    phases: ["menstruasi", "folikuler", "ovulasi", "luteal"],
    dailyFocuses: ["pemulihan", "bingung_makan", "comfort_food"],
    symptoms: ["pengen_hangat", "perut_sensitif", "kembung", "mual", "lemas"],
    allergens: [],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Protein nabati, Kalsium & Serat",
    baseReason:
      "Tahu sutra lembut bersama brokoli, wortel, dan jamur dalam saus hangat sangat ramah untuk pencernaan dan kaya mineral.",
    servingTip:
      "Pesan versi sapo tahu sayur/ayam (tanpa udang/cumi jika alergi seafood) dengan saus ringan.",
    priceRange: "Rp38.000 – Rp68.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Restoran Chinese keluarga umumnya menyediakan lahan parkir mobil yang cukup nyaman.",
    mapsQuery: "sapo tahu",
    keywords: ["chinese", "tahu", "sayur", "vegetarian", "hangat", "kuah", "radang"],
  },
  {
    id: "dimsum-ayam-kukus",
    name: "Dimsum Ayam Kukus & Teh Hangat",
    cuisine: "asia",
    category: "ringan_segar",
    phases: ["folikuler", "ovulasi", "luteal"],
    dailyFocuses: ["comfort_food", "bingung_makan"],
    symptoms: ["mual", "lemas", "pengen_hangat", "stres_cemas"],
    allergens: ["ayam", "gluten", "hewani"],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Protein kukus ringan & Vitamin B",
    baseReason:
      "Porsi gigitan kecil yang dikukus memudahkan makan pelan-pelan saat selera makan tidak menentu atau butuh camilan bergizi.",
    servingTip:
      "Pilih varian ayam/jamur (hindari hakau jika alergi udang) dan nikmati dengan teh hangat tawar.",
    priceRange: "Rp22.000 – Rp48.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Restoran dimsum modern atau area ruko umumnya ramah mobil; gerai tenda pinggir jalan parkirnya terbatas.",
    mapsQuery: "dimsum ayam",
    keywords: ["chinese", "dimsum", "kukus", "ringan", "camilan"],
  },
  {
    id: "pho-bo-vietnam",
    name: "Pho Kuah Sapi / Ayam Bening Vietnam",
    cuisine: "asia",
    category: "kuah_hangat",
    phases: ["menstruasi", "ovulasi", "luteal"],
    dailyFocuses: ["pemulihan", "comfort_food", "bingung_makan"],
    symptoms: ["pengen_hangat", "perut_sensitif", "kram_perut", "kembung", "mual", "lemas"],
    allergens: ["daging_merah", "hewani"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Kaldu rempah bebas gluten & Zat Besi",
    baseReason:
      "Kuah rempah kayu manis, jahe, dan bunga lawang dengan kwetiau beras (bebas gluten) menghangatkan badan sekaligus terasa segar.",
    servingTip:
      "Tambahkan daun basil, tauge segar, dan perasan jeruk nipis; sambal sriracha cukup sedikit atau dipisah.",
    priceRange: "Rp50.000 – Rp85.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Restoran Vietnam umumnya berada di mall atau area komersial yang ramah parkir mobil.",
    mapsQuery: "pho vietnam",
    keywords: ["vietnam", "pho", "kuah", "bebas gluten", "hangat", "rempah", "flu", "masuk angin"],
  },
  {
    id: "onigiri-salmon-miso",
    name: "Onigiri Salmon / Tuna & Sup Miso Hangat",
    cuisine: "asia",
    category: "ringan_segar",
    phases: ["folikuler", "ovulasi", "luteal"],
    dailyFocuses: ["aktivitas_padat", "bingung_makan"],
    symptoms: ["lemas", "mual", "kembung", "stres_cemas", "butuh_fokus"],
    allergens: ["ikan", "seafood", "hewani"],
    budget: "hemat",
    warmth: "netral",
    nutritionHighlight: "Omega-3, Yodium rumput laut & Probiotik",
    baseReason:
      "Super praktis ditemukan di minimarket maupun kedai Jepang; rumput laut dan ikan memberi energi cepat tanpa bikin begah.",
    servingTip:
      "Pasangkan dengan sup miso hangat atau ocha tawar agar perut lebih nyaman saat jadwal padat.",
    priceRange: "Rp15.000 – Rp32.000 / paket",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Tersedia di banyak convenience store & gerai ruko yang memiliki area parkir mobil singkat di depan toko.",
    mapsQuery: "onigiri jepang",
    keywords: ["jepang", "praktis", "hemat", "ikan", "ringan", "lembur", "cepat"],
  },
  {
    id: "matcha-oat-latte",
    name: "Warm Matcha Oat Latte & Camilan Ringan",
    cuisine: "asia",
    category: "manis_hangat",
    phases: ["luteal", "folikuler", "ovulasi"],
    dailyFocuses: ["aktivitas_padat", "comfort_food"],
    symptoms: ["stres_cemas", "pengen_manis", "pengen_hangat", "kembung", "butuh_fokus"],
    allergens: [],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "L-Theanine penenang & Antioksidan",
    baseReason:
      "L-Theanine dalam matcha memberi fokus tenang lebih stabil tanpa rasa berdebar seperti kopi terlalu pekat.",
    servingTip:
      "Pilih susu oat/almond (ramah laktosa), minta less sugar, dan nikmati hangat jangan saat perut kosong total.",
    priceRange: "Rp32.000 – Rp55.000 / gelas",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Coffee shop & kafe modern di mall atau kompleks ruko umumnya cukup ramah parkir mobil.",
    mapsQuery: "matcha latte cafe",
    keywords: ["cafe", "kafe", "matcha", "manis", "hangat", "stres", "fokus", "ngantuk", "vegan", "vegetarian"],
  },

  // ===================== MENU WESTERN, CAFE & HEALTHY BOWL =====================
  {
    id: "chicken-steak-mash",
    name: "Grilled Chicken Steak & Mashed Potato",
    cuisine: "western_cafe",
    category: "makanan_utama",
    phases: ["folikuler", "ovulasi", "luteal"],
    dailyFocuses: ["olahraga", "comfort_food", "bingung_makan"],
    symptoms: ["lapar_berat", "lemas", "butuh_fokus"],
    allergens: ["ayam", "susu", "hewani"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Protein tinggi & Kalium kentang",
    baseReason:
      "Dada atau paha ayam panggang berprotein tinggi dengan kentang lembut dan sayuran rebus cocok untuk pemulihan tenaga dan kenyang mantap.",
    servingTip:
      "Pilih saus jamur/blackpepper secukupnya dan minta sayuran ekstra (buncis/wortel/brokoli).",
    priceRange: "Rp45.000 – Rp85.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Restoran steak dan kafe Western umumnya memiliki area parkir mobil yang memadai.",
    mapsQuery: "grilled chicken steak",
    keywords: ["western", "steak", "ayam", "protein", "gym", "kenyang", "olahraga"],
  },
  {
    id: "chicken-cream-soup",
    name: "Warm Chicken / Mushroom Cream Soup",
    cuisine: "western_cafe",
    category: "kuah_hangat",
    phases: ["menstruasi", "luteal"],
    dailyFocuses: ["pemulihan", "comfort_food"],
    symptoms: ["pengen_hangat", "perut_sensitif", "kram_perut", "stres_cemas", "mual"],
    allergens: ["susu", "gluten", "ayam", "hewani"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Kalsium, Protein & Kehangatan lembut",
    baseReason:
      "Sup krim hangat bertekstur lembut sangat menenangkan saat cuaca hujan, cemas, atau perut butuh makanan lembut.",
    servingTip:
      "Nikmati dengan sepotong roti panggang hangat; bila sensitif susu, pilih sup jamur kuah bening.",
    priceRange: "Rp35.000 – Rp65.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Kafe & bakery Western umumnya berada di mall atau ruko besar yang ramah parkir mobil.",
    mapsQuery: "mushroom cream soup",
    keywords: ["western", "cafe", "sup", "hangat", "nyaman", "radang"],
  },
  {
    id: "pumpkin-soup-roti",
    name: "Sup Labu Kuning (Pumpkin Soup) Hangat",
    cuisine: "western_cafe",
    category: "kuah_hangat",
    phases: ["menstruasi", "luteal", "ovulasi"],
    dailyFocuses: ["pemulihan", "comfort_food"],
    symptoms: ["kram_perut", "perut_sensitif", "kembung", "pengen_hangat", "stres_cemas", "mual"],
    allergens: [],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Beta-karoten, Kalium & Magnesium",
    baseReason:
      "Labu kuning alami kaya kalium dan serat lembut yang membantu mengurangi rasa kembung serta menenangkan lambung.",
    servingTip:
      "Minta tambahan taburan biji labu (pumpkin seeds) jika tersedia untuk bonus magnesium dan zinc.",
    priceRange: "Rp38.000 – Rp65.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Umumnya tersedia di kafe sehat dan bistro yang memiliki area parkir mobil.",
    mapsQuery: "pumpkin soup cafe",
    keywords: ["western", "cafe", "sup", "vegetarian", "vegan", "sehat", "hangat", "maag"],
  },
  {
    id: "oatmeal-pisang-madu",
    name: "Warm Oatmeal Pisang, Madu & Kayu Manis",
    cuisine: "western_cafe",
    category: "manis_hangat",
    phases: ["luteal", "menstruasi", "folikuler"],
    dailyFocuses: ["aktivitas_padat", "olahraga", "pemulihan"],
    symptoms: ["pengen_manis", "perut_sensitif", "stres_cemas", "kembung", "kram_perut", "pengen_hangat"],
    allergens: [],
    budget: "hemat",
    warmth: "hangat",
    nutritionHighlight: "Serat beta-glukan, Magnesium & Kalium",
    baseReason:
      "Oat hangat melepas energi perlahan, ramah di lambung saat maag, serta membantu meredam craving manis.",
    servingTip:
      "Gunakan susu oat/air hangat jika sensitif dairy, tambahkan potongan pisang dan sedikit dark chocolate.",
    priceRange: "Rp25.000 – Rp50.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Tersedia di kafe sarapan/brunch di mall atau kompleks ruko dengan parkir mobil cukup mudah.",
    mapsQuery: "oatmeal bowl cafe",
    keywords: ["western", "cafe", "oat", "manis", "hangat", "maag", "vegetarian", "vegan", "sehat"],
  },
  {
    id: "greek-yogurt-berry-granola",
    name: "Greek Yogurt Berry & Granola Bowl",
    cuisine: "western_cafe",
    category: "manis_hangat",
    phases: ["folikuler", "ovulasi", "luteal"],
    dailyFocuses: ["olahraga", "aktivitas_padat"],
    symptoms: ["pengen_manis", "kembung", "stres_cemas", "butuh_fokus"],
    allergens: ["susu"],
    budget: "menengah",
    warmth: "segar",
    nutritionHighlight: "Probiotik, Protein & Antioksidan",
    baseReason:
      "Probiotik dan protein dari greek yogurt membantu pencernaan saat kembung, sementara buah beri menyegarkan fokus.",
    servingTip:
      "Pilih yogurt plain dengan madu tipis dan buah segar agar gulanya tetap seimbang.",
    priceRange: "Rp40.000 – Rp68.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Kedai yogurt dan kafe sehat umumnya berada di mall atau area ruko ramah mobil.",
    mapsQuery: "yogurt granola bowl",
    keywords: ["western", "cafe", "segar", "manis", "vegetarian", "sehat", "sariawan"],
  },
  {
    id: "smoothie-bowl-chia",
    name: "Smoothie Bowl Buah Naga / Berry & Chia",
    cuisine: "western_cafe",
    category: "manis_hangat",
    phases: ["folikuler", "ovulasi"],
    dailyFocuses: ["olahraga", "bingung_makan"],
    symptoms: ["pengen_manis", "kembung", "lemas", "butuh_fokus"],
    allergens: [],
    budget: "menengah",
    warmth: "segar",
    nutritionHighlight: "Vitamin C, Serat & Omega-3 Nabati",
    baseReason:
      "Kaya antioksidan, serat buah, dan chia seed yang menyegarkan tubuh saat cuaca panas, panas dalam, atau habis olahraga.",
    servingTip:
      "Minta tanpa gula tambahan dan tambahkan topping chia seed atau irisan pisang/almond bila tidak alergi.",
    priceRange: "Rp40.000 – Rp70.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Umumnya tersedia di kafe sehat atau mall dengan fasilitas parkir mobil yang memadai.",
    mapsQuery: "smoothie bowl",
    keywords: ["cafe", "segar", "buah", "manis", "vegetarian", "vegan", "sehat", "panas dalam", "sariawan"],
  },
  {
    id: "avocado-toast-poached-egg",
    name: "Avocado Toast Roti Gandum & Poached Egg",
    cuisine: "western_cafe",
    category: "makanan_utama",
    phases: ["folikuler", "ovulasi", "luteal"],
    dailyFocuses: ["aktivitas_padat", "olahraga"],
    symptoms: ["lemas", "stres_cemas", "lapar_berat", "butuh_fokus"],
    allergens: ["telur", "gluten"],
    budget: "menengah",
    warmth: "netral",
    nutritionHighlight: "Lemak sehat, Kolin & Vitamin B6",
    baseReason:
      "Roti gandum utuh, alpukat, dan telur memberi kombinasi karbohidrat kompleks dan lemak baik untuk fokus kerja tanpa kantuk.",
    servingTip:
      "Nikmati bersama teh hangat atau air lemon hangat jika ingin mengurangi asam dari kopi pekat.",
    priceRange: "Rp45.000 – Rp78.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Kafe brunch dan coffee shop modern biasanya punya area parkir mobil atau valet.",
    mapsQuery: "avocado toast cafe",
    keywords: ["western", "cafe", "sarapan", "brunch", "alpukat", "vegetarian", "sehat", "fokus"],
  },
  {
    id: "grilled-chicken-salad",
    name: "Grilled Chicken Salad & Roast Veggies",
    cuisine: "western_cafe",
    category: "ringan_segar",
    phases: ["folikuler", "ovulasi"],
    dailyFocuses: ["olahraga", "aktivitas_padat"],
    symptoms: ["kembung", "lemas", "butuh_fokus"],
    allergens: ["ayam", "hewani"],
    budget: "menengah",
    warmth: "segar",
    nutritionHighlight: "Protein tanpa lemak, Folat & Serat",
    baseReason:
      "Ayam panggang lembut dan sayuran segar membantu tubuh terasa ringan, tidak begah, dan tetap bertenaga.",
    servingTip:
      "Pilih dressing berbasis minyak zaitun/lemon atau wijen ringan (dipisah) ketimbang saus mayones berat.",
    priceRange: "Rp48.000 – Rp82.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Gerai salad sehat banyak berlokasi di mall dan perkantoran dengan akses parkir mobil mudah.",
    mapsQuery: "salad stop chicken salad",
    keywords: ["western", "salad", "sehat", "segar", "ayam", "ringan", "diet", "gym"],
  },
  {
    id: "poke-bowl-salmon",
    name: "Salmon & Edamame Poke Bowl",
    cuisine: "western_cafe",
    category: "makanan_utama",
    phases: ["folikuler", "ovulasi", "luteal"],
    dailyFocuses: ["olahraga", "aktivitas_padat", "bingung_makan"],
    symptoms: ["lemas", "kembung", "stres_cemas", "lapar_berat", "butuh_fokus"],
    allergens: ["ikan", "seafood", "hewani"],
    budget: "menengah",
    warmth: "segar",
    nutritionHighlight: "Omega-3, Magnesium & Antioksidan",
    baseReason:
      "Kombinasi ikan salmon, edamame, alpukat, dan nasi hangat memberi nutrisi tinggi protein dan lemak sehat dalam satu mangkuk.",
    servingTip:
      "Bila perut kurang cocok makanan mentah, pilih salmon matang (torched/baked) dengan saus shoyu ringan.",
    priceRange: "Rp55.000 – Rp95.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Gerai poke bowl mayoritas berada di pusat perbelanjaan atau area ruko ramah mobil.",
    mapsQuery: "poke bowl salmon",
    keywords: ["healthy", "cafe", "salmon", "ikan", "segar", "sehat", "protein", "fokus"],
  },
  {
    id: "healthy-chicken-grain-bowl",
    name: "Warm Chicken & Sweet Potato Grain Bowl",
    cuisine: "western_cafe",
    category: "makanan_utama",
    phases: ["luteal", "folikuler", "menstruasi"],
    dailyFocuses: ["olahraga", "aktivitas_padat", "bingung_makan"],
    symptoms: ["lapar_berat", "lemas", "kembung", "stres_cemas", "butuh_fokus"],
    allergens: ["ayam", "hewani"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Karbohidrat kompleks, Vitamin B6 & Protein",
    baseReason:
      "Ubi panggang, nasi merah/quinoa, dan ayam panggang menjaga gula darah stabil sehingga efektif meredam rasa lapar berulang.",
    servingTip:
      "Minta saus disajikan terpisah dan tambahkan bayam tumis atau brokoli kukus.",
    priceRange: "Rp45.000 – Rp78.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Kafe healthy bowl umumnya berlokasi di mall atau area komersial yang ramah parkir mobil.",
    mapsQuery: "healthy rice bowl",
    keywords: ["healthy", "cafe", "ubi", "kenyang", "sehat", "hangat", "gym", "protein"],
  },
  {
    id: "creamy-mushroom-pasta",
    name: "Warm Mushroom Pasta (Aglio Olio / Light Cream)",
    cuisine: "western_cafe",
    category: "makanan_utama",
    phases: ["luteal", "menstruasi"],
    dailyFocuses: ["comfort_food", "bingung_makan"],
    symptoms: ["lapar_berat", "stres_cemas", "pengen_hangat"],
    allergens: ["gluten"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Karbohidrat penenang & Vitamin D jamur",
    baseReason:
      "Pasta hangat dengan jamur tumis memberi kenyamanan instan saat stres, penat, atau ingin makanan gurih yang mengenyangkan.",
    servingTip:
      "Pilih versi olive oil/aglio olio tanpa cabai berlebih (atau tambah ayam panggang) agar tidak terasa terlalu berat.",
    priceRange: "Rp42.000 – Rp75.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Kafe dan restoran pasta umumnya memiliki akses parkir mobil di mall atau pelataran kafe.",
    mapsQuery: "pasta mushroom cafe",
    keywords: ["western", "cafe", "pasta", "vegetarian", "kenyang", "hangat"],
  },
  {
    id: "dark-choco-banana-bread",
    name: "Warm Dark Chocolate Banana Bread",
    cuisine: "western_cafe",
    category: "manis_hangat",
    phases: ["luteal", "menstruasi"],
    dailyFocuses: ["comfort_food"],
    symptoms: ["pengen_manis", "stres_cemas", "kram_perut"],
    allergens: ["gluten", "telur"],
    budget: "menengah",
    warmth: "hangat",
    nutritionHighlight: "Magnesium kakao & Kalium pisang",
    baseReason:
      "Cokelat hitam kaya magnesium yang bantu menenangkan mood, dipadukan pisang lembut untuk memuaskan keinginan manis.",
    servingTip:
      "Minta dihangatkan sebentar dan padukan dengan teh herbal atau susu hangat tanpa gula tambahan.",
    priceRange: "Rp25.000 – Rp45.000 / potong",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Bakery dan coffee shop modern umumnya menyediakan area parkir mobil yang nyaman.",
    mapsQuery: "banana bread cafe",
    keywords: ["western", "cafe", "manis", "cokelat", "pisang", "camilan", "vegetarian"],
  },
  {
    id: "egg-avocado-sandwich",
    name: "Wholewheat Egg / Chicken Sandwich",
    cuisine: "western_cafe",
    category: "ringan_segar",
    phases: ["folikuler", "ovulasi", "luteal"],
    dailyFocuses: ["aktivitas_padat", "bingung_makan"],
    symptoms: ["lemas", "lapar_berat", "mual", "butuh_fokus"],
    allergens: ["gluten", "telur"],
    budget: "hemat",
    warmth: "netral",
    nutritionHighlight: "Serat gandum utuh & Protein praktis",
    baseReason:
      "Roti gandum utuh dengan isian telur atau ayam lembut memberi energi praktis yang ramah di perut saat jadwal padat.",
    servingTip:
      "Minta roti dipanggang hangat dan kurangi mayones/saus pedas bila perut sedang terasa kembung.",
    priceRange: "Rp25.000 – Rp48.000 / porsi",
    carParkingStatus: "ramah_mobil",
    carParkingNote:
      "Gerai sandwich & kafe modern umumnya mudah dijangkau dengan mobil di area ruko atau mall.",
    mapsQuery: "sandwich roti gandum",
    keywords: ["western", "cafe", "praktis", "roti", "sarapan", "hemat", "fokus"],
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
  wantsHighProtein: boolean;
  wantsGentleStomach: boolean;
  wantsCarParking: boolean;
  preferredCuisine: CuisineGroup | null;
  noSpicy: boolean;
  customSymptomNutrients: string[];
}

function parseUserIntent(input: CheckInInput): ParsedIntent {
  const excludedAllergens = new Set<AllergenTag>();
  const excludedKeywords: string[] = [];
  const customSymptomNutrients: string[] = [];
  let noSpicy = false;

  const customSymptomsText = (input.customSymptoms ?? []).join(" ").toLowerCase();
  const text = `${input.customInput} ${customSymptomsText}`.toLowerCase();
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

  // Interpretasi gejala custom (radang, maag, masuk angin, olahraga, pusing, sariawan, diare)
  const hasColdOrThroat =
    /(?:radang|batuk|tenggorokan|flu|pilek|masuk angin|meriang|demam|menggigil)/.test(
      customSymptomsText + " " + text
    );
  const hasGerdOrStomach =
    input.symptoms.includes("perut_sensitif") ||
    /(?:maag|gerd|asam lambung|lambung|perih|diare|mencret|sakit perut)/.test(text);
  const hasWorkout =
    input.dailyFocus === "olahraga" ||
    /(?:gym|olahraga|lari|jogging|workout|pegal|otot|fitness|bulking|cutting)/.test(text);
  const hasHeadacheOrTired =
    input.symptoms.includes("butuh_fokus") ||
    /(?:pusing|migrain|sakit kepala|ngantuk|lembur|begadang|kurang tidur|fokus)/.test(text);
  const hasCankerOrHeat = /(?:sariawan|panas dalam|bibir pecah|dehidrasi)/.test(text);

  if (hasColdOrThroat) {
    customSymptomNutrients.push("Kuah Hangat & Vitamin C");
  }
  if (hasGerdOrStomach) {
    noSpicy = true;
    customSymptomNutrients.push("Lembut Ramah Lambung");
  }
  if (hasWorkout) {
    customSymptomNutrients.push("Protein Pemulihan Otot");
  }
  if (hasHeadacheOrTired) {
    customSymptomNutrients.push("Magnesium & Energi Stabil");
  }
  if (hasCankerOrHeat) {
    noSpicy = true;
    customSymptomNutrients.push("Vitamin C & Hidrasi");
  }

  const wantsBudget =
    /(?:hemat|murah|terjangkau|warteg|anak kos|budget|bawah\s*(?:15|20|25|30|35)|(?:15|20|25|30)\s*(?:rb|ribu|k)\b)/.test(
      text
    );
  const wantsWarm =
    input.symptoms.includes("pengen_hangat") ||
    input.dailyFocus === "pemulihan" ||
    hasColdOrThroat ||
    /(?:hujan|dingin|adem|gerimis|hangat|anget|kuah|berkuah|sup|soup)/.test(text);
  const wantsFresh =
    (hasCankerOrHeat ||
      /(?:panas|gerah|segar|seger|salad|buah|dingin-dingin|smoothie)/.test(text)) &&
    !/(?:hujan|kuah|hangat)/.test(text);
  const wantsSweet =
    input.symptoms.includes("pengen_manis") ||
    /(?:manis|cokelat|coklat|dessert|cemilan|camilan|sweet)/.test(text);
  const wantsHeavy =
    input.symptoms.includes("lapar_berat") ||
    /(?:lapar|kenyang|nasi|makan berat|porsi besar)/.test(text);
  const wantsLight =
    input.symptoms.includes("mual") ||
    hasGerdOrStomach ||
    /(?:ringan|mual|enek|tidak nafsu|ga nafsu|nggak nafsu|snack)/.test(text);
  const wantsCarParking = /(?:mobil|parkir|parkiran|nyetir|bawa mobil|keluarga)/.test(text);

  let preferredCuisine: CuisineGroup | null = null;
  if (/(?:jepang|korea|ramen|udon|bento|dimsum|chinese|pho|vietnam|sushi|salmon|hainan)/.test(text)) {
    preferredCuisine = "asia";
  } else if (/(?:western|cafe|kafe|pasta|salad|oat|toast|sandwich|soup|bowl|steak)/.test(text)) {
    preferredCuisine = "western_cafe";
  } else if (/(?:indonesia|nusantara|lokal|warteg|soto|pecel|gado|rawon|bubur|sunda|ayam bakar)/.test(text)) {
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
    wantsHighProtein: hasWorkout,
    wantsGentleStomach: hasGerdOrStomach,
    wantsCarParking,
    preferredCuisine,
    noSpicy,
    customSymptomNutrients,
  };
}

function buildEmpathyNote(
  input: CheckInInput,
  effectivePhase: CyclePhase,
  intent: ParsedIntent
): string {
  const customMention =
    input.customSymptoms.length > 0
      ? ` (termasuk ${input.customSymptoms.slice(0, 2).join(" & ")})`
      : "";

  if (input.profileMode === "cycle") {
    if (effectivePhase === "menstruasi") {
      if (input.symptoms.includes("kram_perut")) {
        return `Saat menstruasi disertai kram${customMention}, wajar banget tubuh butuh rasa hangat dan istirahat. Pilihan ini fokus pada menu lembut kaya zat besi dan magnesium yang ramah di perut.`;
      }
      return `Hari-hari menstruasi butuh perhatian ekstra untuk pulihkan tenaga${customMention}. Ini 3 menu hangat dan bernutrisi yang mudah ditemukan di sekitarmu.`;
    }
    if (effectivePhase === "luteal") {
      if (input.symptoms.includes("pengen_manis") || input.symptoms.includes("stres_cemas")) {
        return `Wajar banget di fase pra-haid mood naik-turun atau ingin sesuatu yang manis dan nyaman${customMention}. Menu berikut bantu stabilkan energi tanpa bikin gula darah cepat drop.`;
      }
      return `Di fase luteal, wajar terasa cepat lapar atau kembung${customMention}. Pilihan ini bantu jaga rasa kenyang dan kenyamanan harianmu.`;
    }
    if (effectivePhase === "folikuler") {
      return `Di fase folikuler energi perlahan naik${customMention}. Ini 3 pilihan menu segar dan kaya protein untuk mendukung aktivitasmu dengan ringan.`;
    }
    if (effectivePhase === "ovulasi") {
      return `Memasuki puncak energi di fase ovulasi${customMention}, makanan kaya antioksidan, serat, dan lemak baik bantu tubuh tetap segar dan nyaman.`;
    }
  } else {
    // Mode Umum (Universal Gender — tanpa bahasan siklus)
    switch (input.dailyFocus) {
      case "aktivitas_padat":
        return `Lagi padat aktivitas dan butuh tenaga stabil${customMention}? Ini 3 pilihan menu seimbang yang bikin kenyang awet tanpa bikin cepat ngantuk.`;
      case "pemulihan":
        return `Saat badan lagi kurang fit${customMention}, utamakan makanan hangat yang lembut dan ramah di perut ya. Ini 3 menu nyaman untuk bantu pulihkan tenagamu.`;
      case "olahraga":
        return `Mantap sudah aktif bergerak${customMention}! Ini 3 menu kaya protein dan karbohidrat seimbang untuk bantu pemulihan otot dan isi ulang stamina.`;
      case "comfort_food":
        return `Lagi butuh makanan enak yang bikin suasana hati lega${customMention}? Ini 3 comfort food nikmat yang tetap nyaman buat badan.`;
      default:
        break;
    }
  }

  if (intent.wantsGentleStomach) {
    return `Saat perut lagi sensitif${customMention}, pilih makanan hangat bertekstur lembut dengan bumbu ringan dulu ya. Semoga 3 menu ini bikin badan lebih nyaman.`;
  }
  if (intent.wantsWarm) {
    return `Lagi cocok banget cari sesuatu yang hangat dan menenangkan${customMention}. Ini 3 pilihan menu praktis yang mudah ditemukan di sekitar areamu.`;
  }
  return `Nggak perlu bingung lagi mau makan apa hari ini${customMention}. Ini 3 pilihan makanan praktis, variatif, dan pas buat kondisimu saat ini.`;
}

function collectFocusNutrients(
  input: CheckInInput,
  effectivePhase: CyclePhase,
  intent: ParsedIntent
): string[] {
  const result: string[] = [];

  for (const n of intent.customSymptomNutrients) {
    if (result.length >= 2) break;
    if (!result.includes(n)) result.push(n);
  }

  for (const s of input.symptoms.slice(0, 2)) {
    if (result.length >= 3) break;
    const nutrient = SYMPTOM_NUTRIENTS[s];
    if (nutrient && !result.includes(nutrient)) {
      result.push(nutrient);
    }
  }

  const baseList =
    input.profileMode === "cycle"
      ? PHASE_NUTRIENTS[effectivePhase]
      : DAILY_FOCUS_NUTRIENTS[input.dailyFocus ?? "bingung_makan"];

  for (const n of baseList) {
    if (result.length >= 3) break;
    if (!result.includes(n)) {
      result.push(n);
    }
  }

  return result.slice(0, 3);
}

/**
 * Engine Rekomendasi Rule-Based Lokal (Offline / Fallback).
 * Mendukung Mode Umum (universal gender) & Mode Siklus, gejala custom,
 * memori adaptif (favorit, history prompt, cooldown jeda anti-bosan), serta excludeFoods.
 */
export function generateLocalRecommendations(
  input: CheckInInput,
  fallbackReason: FallbackReason = "offline"
): RecommendResponse {
  const effectivePhase: CyclePhase =
    input.profileMode === "cycle"
      ? input.cyclePhase === "lewati" && input.cycleDay
        ? estimatePhaseFromDay(input.cycleDay)
        : input.cyclePhase
      : "lewati";

  const intent = parseUserIntent(input);
  const adaptive = input.adaptiveContext;
  const cooldownDays = adaptive?.cooldownDays ?? 14;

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

  const basePool =
    safeDishes.length >= 3
      ? safeDishes
      : CURATED_MENU_CATALOG.filter((d) => d.allergens.length === 0);

  // Jika user meminta alternatif tambahan (excludeFoods), saring menu yang sudah tampil dulu jika masih tersisa >= 3
  const excludeFoods = adaptive?.excludeFoods ?? [];
  const withoutExcluded =
    excludeFoods.length > 0
      ? basePool.filter(
          (dish) => !excludeFoods.some((ex) => areFoodNamesSimilar(dish.name, ex))
        )
      : basePool;

  const pool = withoutExcluded.length >= 3 ? withoutExcluded : basePool;

  // Kata kunci selera dari history prompt sebelumnya (pengaruh ringan adaptif)
  const historyPromptBlob = (adaptive?.recentPromptNotes ?? []).join(" ").toLowerCase();
  const recentSelections = adaptive?.recentSelections ?? [];
  const favoriteFoods = adaptive?.favoriteFoods ?? [];

  // 2. Skor deterministik berbasis profil + gejala + custom gejala + memori adaptif & cooldown
  const scored = pool.map((dish) => {
    let score = 10;

    if (input.profileMode === "cycle") {
      if (effectivePhase !== "lewati" && dish.phases.includes(effectivePhase)) {
        score += 18;
      }
    } else if (input.dailyFocus && input.dailyFocus !== "lewati") {
      if (dish.dailyFocuses.includes(input.dailyFocus)) {
        score += 18;
      }
    }

    for (const sym of input.symptoms) {
      if (dish.symptoms.includes(sym)) {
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
      score += 10;
    }
    if (intent.wantsHighProtein && dish.keywords.includes("protein")) {
      score += 14;
    }
    if (
      intent.wantsGentleStomach &&
      (dish.keywords.includes("maag") ||
        dish.keywords.includes("ringan") ||
        dish.category === "kuah_hangat")
    ) {
      score += 12;
    }
    if (intent.wantsCarParking && dish.carParkingStatus === "ramah_mobil") {
      score += 12;
    }
    if (intent.preferredCuisine && dish.cuisine === intent.preferredCuisine) {
      score += 15;
    }

    // Bonus kata kunci spesifik dari customInput & customSymptoms
    const lowerCombined = `${input.customInput} ${input.customSymptoms.join(" ")}`.toLowerCase();
    for (const kw of dish.keywords) {
      if (kw.length >= 3 && lowerCombined.includes(kw)) {
        score += 11;
      }
    }

    // Pengaruh adaptif dari history prompt sebelumnya (bobot halus agar tidak mengalahkan prompt hari ini)
    if (historyPromptBlob) {
      for (const kw of dish.keywords) {
        if (kw.length >= 4 && historyPromptBlob.includes(kw)) {
          score += 2.5;
          break;
        }
      }
    }

    // Cek cooldown: apakah menu ini baru saja dipilih dalam < cooldownDays?
    const recentMatch = recentSelections.find((sel) =>
      areFoodNamesSimilar(dish.name, sel.name)
    );
    const inCooldown = recentMatch !== undefined && recentMatch.daysAgo < cooldownDays;

    if (inCooldown && recentMatch) {
      // Penalti sangat besar agar tidak bosan mendapat menu sama sebelum jeda berakhir
      score -= recentMatch.daysAgo <= 3 ? 65 : 48;
    } else if (favoriteFoods.some((fav) => areFoodNamesSimilar(dish.name, fav))) {
      // Favorit yang sudah aman (lewat masa jeda) mendapat dorongan halus
      score += 7;
    }

    // Jika terpaksa masuk dari excludeFoods (karena pool terbatas), turunkan skornya
    if (excludeFoods.some((ex) => areFoodNamesSimilar(dish.name, ex))) {
      score -= 80;
    }

    // Tie-breaker halus agar variasi tetap segar tiap kali check-in
    const seed =
      (input.cycleDay ?? new Date().getDate()) +
      input.symptoms.length * 3 +
      input.customSymptoms.length * 5 +
      input.customInput.length +
      excludeFoods.length * 7 +
      dish.id.charCodeAt(0);
    score += (seed % 5) * 0.4;

    return { dish, score };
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

    const maxSameCat = intent.wantsWarm && item.dish.category === "kuah_hangat" ? 2 : 1;
    const maxSameCuisine = intent.preferredCuisine ? 3 : 2;

    if (catCount < maxSameCat && cuiCount < maxSameCuisine) {
      chosen.push(item.dish);
      usedCategories.set(item.dish.category, catCount + 1);
      usedCuisines.set(item.dish.cuisine, cuiCount + 1);
    }
  }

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
      priceRange: dish.priceRange,
      carParkingStatus: dish.carParkingStatus,
      carParkingNote: dish.carParkingNote,
      mapsQuery: dish.mapsQuery,
    };
  });

  return {
    source: "fallback",
    fallbackReason,
    grounded: false,
    empathyNote: buildEmpathyNote(input, effectivePhase, intent),
    focusNutrients: collectFocusNutrients(input, effectivePhase, intent),
    recommendations: recommendations as [
      FoodRecommendation,
      FoodRecommendation,
      FoodRecommendation,
    ],
  };
}
