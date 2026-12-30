import type {
  CarParkingStatus,
  CooldownDays,
  CyclePhase,
  DailyFocus,
  ProfileMode,
  SymptomId,
} from "@/types/nourish";

export interface PhaseOption {
  id: CyclePhase;
  label: string;
  shortDesc: string;
  dayRange: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
}

export const CYCLE_PHASES: PhaseOption[] = [
  {
    id: "menstruasi",
    label: "Menstruasi",
    shortDesc: "Hari haid · butuh hangat & zat besi",
    dayRange: "Hari 1–5",
    accentBg: "bg-[#FDF0EC]",
    accentText: "text-[#B45344]",
    accentBorder: "border-[#C46555]",
  },
  {
    id: "folikuler",
    label: "Folikuler",
    shortDesc: "Energi naik · segar & kaya protein",
    dayRange: "Hari 6–13",
    accentBg: "bg-[#EDF5EF]",
    accentText: "text-[#466B52]",
    accentBorder: "border-[#587D64]",
  },
  {
    id: "ovulasi",
    label: "Ovulasi",
    shortDesc: "Puncak energi · serat & antioksidan",
    dayRange: "Hari 14–16",
    accentBg: "bg-[#FBF4E6]",
    accentText: "text-[#9A6A2C]",
    accentBorder: "border-[#CFA05B]",
  },
  {
    id: "luteal",
    label: "Luteal (Pra-Haid)",
    shortDesc: "PMS / craving · magnesium & karbo kompleks",
    dayRange: "Hari 17–28+",
    accentBg: "bg-[#F4EFF8]",
    accentText: "text-[#6D5486]",
    accentBorder: "border-[#977DB0]",
  },
];

export const VALID_CYCLE_PHASES: CyclePhase[] = [
  "menstruasi",
  "folikuler",
  "ovulasi",
  "luteal",
  "lewati",
];

export interface DailyFocusOption {
  id: Exclude<DailyFocus, "lewati">;
  label: string;
  shortDesc: string;
  badgeText: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
}

export const DAILY_FOCUSES: DailyFocusOption[] = [
  {
    id: "bingung_makan",
    label: "Bingung Mau Makan Apa",
    shortDesc: "Cari ide menu enak, seimbang & nggak membosankan",
    badgeText: "Eksplorasi",
    accentBg: "bg-[#FDF0EC]",
    accentText: "text-[#B45344]",
    accentBorder: "border-[#C46555]",
  },
  {
    id: "aktivitas_padat",
    label: "Kerja / Aktivitas Padat",
    shortDesc: "Butuh fokus stabil, kenyang lama & tidak bikin ngantuk",
    badgeText: "Fokus & Energi",
    accentBg: "bg-[#EDF5EF]",
    accentText: "text-[#466B52]",
    accentBorder: "border-[#587D64]",
  },
  {
    id: "pemulihan",
    label: "Kurang Fit / Pemulihan",
    shortDesc: "Hangat, ramah di lambung & bantu pulihkan stamina",
    badgeText: "Nyaman & Hangat",
    accentBg: "bg-[#FBF4E6]",
    accentText: "text-[#9A6A2C]",
    accentBorder: "border-[#CFA05B]",
  },
  {
    id: "olahraga",
    label: "Aktif / Habis Olahraga",
    shortDesc: "Kaya protein, mineral & karbohidrat untuk pemulihan otot",
    badgeText: "Tinggi Protein",
    accentBg: "bg-[#EEF4FA]",
    accentText: "text-[#3B6285]",
    accentBorder: "border-[#6C93B5]",
  },
  {
    id: "comfort_food",
    label: "Santai / Comfort Food",
    shortDesc: "Pengen makan enak yang menenangkan suasana hati",
    badgeText: "Mood Booster",
    accentBg: "bg-[#F4EFF8]",
    accentText: "text-[#6D5486]",
    accentBorder: "border-[#977DB0]",
  },
];

export const VALID_DAILY_FOCUSES: DailyFocus[] = [
  "bingung_makan",
  "aktivitas_padat",
  "pemulihan",
  "olahraga",
  "comfort_food",
  "lewati",
];

export interface SymptomOption {
  id: SymptomId;
  label: string;
  emoji: string;
  modes: ProfileMode[];
}

export const SYMPTOM_OPTIONS: SymptomOption[] = [
  { id: "kram_perut", label: "Kram perut", emoji: "🫧", modes: ["cycle"] },
  {
    id: "perut_sensitif",
    label: "Perut sensitif / maag",
    emoji: "🫖",
    modes: ["general", "cycle"],
  },
  { id: "kembung", label: "Kembung / begah", emoji: "🌬️", modes: ["general", "cycle"] },
  { id: "lemas", label: "Lemas / capek", emoji: "🔋", modes: ["general", "cycle"] },
  {
    id: "butuh_fokus",
    label: "Ngantuk / butuh fokus",
    emoji: "⚡",
    modes: ["general", "cycle"],
  },
  { id: "stres_cemas", label: "Stres / suntuk", emoji: "🌿", modes: ["general", "cycle"] },
  { id: "mual", label: "Mual / kurang nafsu", emoji: "🍵", modes: ["general", "cycle"] },
  { id: "pengen_manis", label: "Pengen manis", emoji: "🍫", modes: ["general", "cycle"] },
  {
    id: "pengen_hangat",
    label: "Pengen hangat / berkuah",
    emoji: "🥣",
    modes: ["general", "cycle"],
  },
  { id: "lapar_berat", label: "Lapar berat", emoji: "🍽️", modes: ["general", "cycle"] },
];

export function getSymptomsForMode(mode: ProfileMode): SymptomOption[] {
  return SYMPTOM_OPTIONS.filter((s) => s.modes.includes(mode));
}

export const VALID_SYMPTOMS: SymptomId[] = SYMPTOM_OPTIONS.map((s) => s.id);

export const COOLDOWN_OPTIONS: { days: CooldownDays; label: string; desc: string }[] = [
  { days: 7, label: "7 Hari", desc: "1 minggu" },
  { days: 14, label: "14 Hari", desc: "2 minggu (Default)" },
  { days: 30, label: "30 Hari", desc: "1 bulan" },
];

export const CAR_PARKING_META: Record<
  CarParkingStatus,
  { label: string; badgeClass: string; shortLabel: string }
> = {
  ramah_mobil: {
    label: "Parkir Mobil Friendly",
    shortLabel: "Ramah Mobil",
    badgeClass: "border-[#CBE0D1] bg-[#EDF5EF] text-[#3F634A]",
  },
  terbatas: {
    label: "Parkir Mobil Terbatas",
    shortLabel: "Parkir Terbatas",
    badgeClass: "border-[#EED9B3] bg-[#FBF4E6] text-[#8F6024]",
  },
  kurang_ramah: {
    label: "Kurang Ramah Mobil",
    shortLabel: "Kurang Ramah Mobil",
    badgeClass: "border-[#F1C4BA] bg-[#FDF0EC] text-[#B44637]",
  },
  perlu_cek: {
    label: "Cek Parkir di Lokasi",
    shortLabel: "Cek Parkir",
    badgeClass: "border-[#E6DDD4] bg-[#F8F4F0] text-[#6E5D57]",
  },
};

export const COMMON_ALLERGIES: { id: string; label: string }[] = [
  { id: "udang", label: "Udang / Seafood" },
  { id: "kacang", label: "Kacang-kacangan" },
  { id: "susu", label: "Susu / Laktosa" },
  { id: "telur", label: "Telur" },
  { id: "gluten", label: "Gluten / Terigu" },
  { id: "pedas", label: "Tidak mau pedas" },
  { id: "daging_merah", label: "Tanpa daging merah" },
  { id: "vegetarian", label: "Vegetarian" },
];

export const LOADING_MESSAGES: string[] = [
  "Sebentar ya, lagi memilihkan menu yang paling pas buat kondisimu hari ini...",
  "Menyesuaikan selera, riwayat makan, serta info tempat & kisaran harga...",
  "Mencari pilihan makanan yang segar, nggak bikin bosan, dan mudah dijangkau...",
];

export interface GuideCardContent {
  id: string;
  title: string;
  subtitleBadge: string;
  tagline: string;
  bodySummary: string;
  keyNutrients: string[];
  recommendedFoods: string[];
  gentleLimits: string[];
  badgeClass: string;
}

export const GENERAL_NUTRITION_GUIDES: GuideCardContent[] = [
  {
    id: "aktivitas_padat",
    title: "Hari Kerja & Aktivitas Padat",
    subtitleBadge: "Fokus & Stamina",
    tagline: "Jaga fokus tetap tajam tanpa cepat mengantuk setelah makan.",
    bodySummary:
      "Saat jadwal padat atau lembur, lonjakan gula dari karbohidrat sederhana tanpa protein sering membuat energi cepat drop. Kombinasi protein, serat, dan karbohidrat kompleks bantu konsentrasi lebih stabil.",
    keyNutrients: [
      "Protein Berkualitas (menjaga kenyang lebih lama & kestabilan gula darah)",
      "Karbohidrat Kompleks & Serat (energi lepas lambat tanpa bikin kantuk berat)",
      "Vitamin B Kompleks & Hidrasi (mendukung metabolisme energi dan fokus)",
    ],
    recommendedFoods: [
      "Nasi bakar ayam kemangi, gado-gado tahu tempe, atau pecel sayur + telur",
      "Salmon teriyaki bento, bibimbap sayur & telur, atau healthy chicken grain bowl",
      "Avocado toast roti gandum, pepes ikan tahu, atau sandwich gandum utuh",
    ],
    gentleLimits: [
      "Porsi karbohidrat berlebih dengan sedikit protein/sayur saat jam makan siang",
      "Minuman tinggi gula & kafein pekat saat perut masih kosong",
    ],
    badgeClass: "bg-[#EDF5EF] text-[#466B52] border-[#CBE0D1]",
  },
  {
    id: "pemulihan",
    title: "Kurang Fit, Masuk Angin & Pemulihan",
    subtitleBadge: "Hangat & Ringan",
    tagline: "Pilih kuah hangat, rempah alami, dan tekstur lembut ramah lambung.",
    bodySummary:
      "Ketika badan meriang, masuk angin, radang tenggorokan, atau perut kurang nyaman, sistem pencernaan butuh asupan yang ringan dicerna sekaligus menghangatkan tubuh dan menjaga cairan.",
    keyNutrients: [
      "Kaldu Hangat & Elektrolit Alami (menjaga hidrasi dan kenyamanan tenggorokan)",
      "Rempah Hangat (jahe, kunyit, bawang putih untuk rasa lega alami)",
      "Protein Lembut & Vitamin C (mendukung daya tahan dan pemulihan tenaga)",
    ],
    recommendedFoods: [
      "Soto ayam bening, sop daging / iga bening, atau pho kuah hangat",
      "Bubur ayam hangat, congee ayam jahe, nasi tim ayam, atau udon kuah dashi",
      "Wedang jahe rempah, capcay kuah sayur, atau sup labu kuning hangat",
    ],
    gentleLimits: [
      "Gorengan terlalu berminyak, minuman terlalu dingin, atau makanan ekstra pedas",
      "Makan terburu-buru dalam porsi sangat besar saat perut sensitif",
    ],
    badgeClass: "bg-[#FBF4E6] text-[#9A6A2C] border-[#EED9B3]",
  },
  {
    id: "olahraga",
    title: "Mode Aktif & Setelah Olahraga",
    subtitleBadge: "Pemulihan Otot",
    tagline: "Isi ulang protein, mineral, dan glikogen agar badan cepat pulih.",
    bodySummary:
      "Setelah lari, gym, bersepeda, atau aktivitas fisik intens, tubuh memerlukan asupan protein yang cukup serta karbohidrat dan mineral (kalium, magnesium) untuk membantu pemulihan otot dan energi.",
    keyNutrients: [
      "Protein Lengkap (ayam, ikan, daging tanpa lemak, telur, tahu/tempe)",
      "Karbohidrat Seimbang (membantu isi ulang cadangan tenaga otot)",
      "Kalium & Omega-3 (mengurangi rasa pegal dan mendukung hidrasi)",
    ],
    recommendedFoods: [
      "Salmon teriyaki / poke bowl, gyudon beef bowl, atau grilled chicken salad",
      "Warm chicken & sweet potato grain bowl, pepes ikan tahu, atau sop daging",
      "Oatmeal pisang madu, greek yogurt granola, atau jus alpukat tanpa gula berlebih",
    ],
    gentleLimits: [
      "Menunda makan terlalu lama setelah olahraga berat hingga tubuh lemas",
      "Kurang minum air putih setelah banyak berkeringat",
    ],
    badgeClass: "bg-[#EEF4FA] text-[#3B6285] border-[#C9DCEF]",
  },
  {
    id: "stres_comfort",
    title: "Stres, Penat & Butuh Comfort Food",
    subtitleBadge: "Tenangkan Mood",
    tagline: "Nikmati makanan yang bikin hati lega tanpa bikin tubuh terasa berat.",
    bodySummary:
      "Hari yang melelahkan wajar memicu keinginan makan sesuatu yang gurih atau manis. Memilih comfort food hangat yang tetap punya protein, magnesium, atau lemak baik membantu mood membaik lebih lama.",
    keyNutrients: [
      "Magnesium & Triptofan (pisang, oat, tahu/tempe, cokelat hitam, kacang)",
      "L-Theanine & Lemak Sehat (matcha hangat, alpukat, ikan salmon)",
      "Karbohidrat Hangat Lembut (memberi rasa nyaman dan kenyang seimbang)",
    ],
    recommendedFoods: [
      "Ramen shoyu ringan, sundubu jjigae hangat, atau mushroom cream soup",
      "Bubur kacang hijau jahe, pisang bakar cokelat hangat, atau warm banana bread",
      "Warm matcha oat latte, bakso kuah bening, atau warm mushroom pasta",
    ],
    gentleLimits: [
      "Camilan manis tinggi gula sendirian saat stres berat yang memicu cepat lapar lagi",
      "Makanan terlalu asin/instan larut malam yang bikin badan terasa begah esok hari",
    ],
    badgeClass: "bg-[#F4EFF8] text-[#6D5486] border-[#DFD2EC]",
  },
];

export const PHASE_GUIDES: GuideCardContent[] = [
  {
    id: "menstruasi",
    title: "Fase Menstruasi",
    subtitleBadge: "Sekitar Hari 1–5",
    tagline: "Hangatkan tubuh, pulihkan zat besi, dan redakan kram.",
    bodySummary:
      "Hormon estrogen dan progesteron berada di titik terendah sehingga tubuh kerap terasa lebih lelah, kram, atau butuh rasa hangat. Ini waktu terbaik untuk makanan berkuah yang mudah dicerna.",
    keyNutrients: [
      "Zat Besi & Vitamin C (bantu pulihkan energi dan penyerapan zat besi)",
      "Magnesium (membantu relaksasi otot perut yang tegang)",
      "Omega-3 & Rempah Hangat (jahe, kunyit untuk kenyamanan harian)",
    ],
    recommendedFoods: [
      "Soto ayam bening, sop daging / iga bening, atau udon kuah hangat",
      "Bubur kacang hijau jahe, rawon bening, atau sundubu jjigae non-pedas",
      "Salmon teriyaki, sayur bayam, wedang jahe, atau pisang cokelat hitam hangat",
    ],
    gentleLimits: [
      "Kopi terlalu pekat saat perut kosong (bisa memperberat rasa kram/cemas)",
      "Makanan terlalu pedas, terlalu dingin, atau gorengan terlalu berminyak bila perut sensitif",
    ],
    badgeClass: "bg-[#FDF0EC] text-[#B45344] border-[#F3D2C9]",
  },
  {
    id: "folikuler",
    title: "Fase Folikuler",
    subtitleBadge: "Sekitar Hari 6–13",
    tagline: "Energi mulai pulih — waktunya menu segar dan protein ringan.",
    bodySummary:
      "Setelah haid selesai, estrogen perlahan meningkat. Tubuh umumnya terasa lebih ringan, nafsu makan kembali stabil, dan pencernaan lebih siap menerima makanan segar kaya serat.",
    keyNutrients: [
      "Protein Berkualitas (mendukung stamina & regenerasi sel)",
      "Vitamin B Kompleks & Folat (menjaga fokus dan energi stabil)",
      "Probiotik & Serat Segar (mendukung metabolisme hormon yang seimbang)",
    ],
    recommendedFoods: [
      "Gado-gado, pecel sayur, pepes ikan tahu, atau chicken salad segar",
      "Bibimbap sayur & telur, avocado toast, atau chicken katsu dengan salad kol",
      "Greek yogurt granola, smoothie bowl, atau tempe panggang / oseng sayur",
    ],
    gentleLimits: [
      "Melewatkan sarapan yang bikin energi cepat drop di siang hari",
      "Gula tambahan berlebihan tanpa pendamping protein/serat",
    ],
    badgeClass: "bg-[#EDF5EF] text-[#466B52] border-[#CBE0D1]",
  },
  {
    id: "ovulasi",
    title: "Fase Ovulasi",
    subtitleBadge: "Sekitar Hari 14–16",
    tagline: "Puncak energi — dukung dengan antioksidan dan hidrasi.",
    bodySummary:
      "Estrogen mencapai puncaknya dan energi sering terasa paling optimal. Makanan berwarna-warni kaya antioksidan, serat, dan lemak baik membantu menjaga tubuh tetap segar dan tidak gampang begah.",
    keyNutrients: [
      "Antioksidan & Vitamin C (dari buah, sayuran hijau, dan tomat)",
      "Serat Alami (membantu tubuh memproses kelebihan hormon dengan nyaman)",
      "Zinc & Lemak Baik (alpukat, ikan, kacang-kacangan, biji-bijian)",
    ],
    recommendedFoods: [
      "Salmon mentai / salmon teriyaki, capcay kuah ringan, atau poke bowl",
      "Asinan/rujak buah ringan, jus alpukat, atau grilled chicken grain bowl",
      "Pho kuah bening, soto bening kaya sayur, atau dimsum ayam kukus",
    ],
    gentleLimits: [
      "Makanan tinggi natrium berlebihan yang memicu retensi cairan/kembung",
      "Kurang minum air putih di tengah aktivitas padat",
    ],
    badgeClass: "bg-[#FBF4E6] text-[#9A6A2C] border-[#EED9B3]",
  },
  {
    id: "luteal",
    title: "Fase Luteal (Pra-Haid / PMS)",
    subtitleBadge: "Sekitar Hari 17–28+",
    tagline: "Stabilkan gula darah, jaga mood, dan atasi craving dengan ramah.",
    bodySummary:
      "Progesteron meningkat lalu perlahan turun menjelang haid. Wajar sekali jika muncul rasa lapar lebih cepat, kembung, sensitif, atau ingin makanan manis dan gurih. Kuncinya bukan menahan diri keras-keras, melainkan memilih karbohidrat kompleks dan nutrisi penenang mood.",
    keyNutrients: [
      "Karbohidrat Kompleks (menjaga gula darah stabil & kenyang lebih lama)",
      "Magnesium & Vitamin B6 (mendukung serotonin dan membantu redakan kembung/PMS)",
      "Kalium & Triptofan (pisang, ubi, oat, tahu/tempe, cokelat hitam)",
    ],
    recommendedFoods: [
      "Oatmeal pisang madu, nasi merah / nasi bakar ayam, atau sup labu / cream soup hangat",
      "Pisang cokelat hitam hangat, ubi panggang/rebus, atau matcha oat latte hangat",
      "Nasi tim ayam, gyudon/beef bowl seimbang, tahu kukus, atau bubur ayam hangat",
    ],
    gentleLimits: [
      "Camilan manis tinggi gula sendirian saat perut kosong (sering bikin energi naik-turun drastis)",
      "Makanan terlalu asin/instan bila tubuh sedang mudah kembung",
    ],
    badgeClass: "bg-[#F4EFF8] text-[#6D5486] border-[#DFD2EC]",
  },
];

export function estimatePhaseFromDay(day: number): Exclude<CyclePhase, "lewati"> {
  if (day <= 5) return "menstruasi";
  if (day <= 13) return "folikuler";
  if (day <= 16) return "ovulasi";
  return "luteal";
}

export function getPhaseLabel(phase: CyclePhase): string {
  if (phase === "lewati") return "Tanpa fase siklus";
  return CYCLE_PHASES.find((p) => p.id === phase)?.label ?? phase;
}

export function getDailyFocusLabel(focus?: DailyFocus): string {
  if (!focus || focus === "lewati") return "Mode Umum";
  return DAILY_FOCUSES.find((f) => f.id === focus)?.label ?? "Mode Umum";
}

export function getSymptomLabel(id: SymptomId): string {
  return SYMPTOM_OPTIONS.find((s) => s.id === id)?.label ?? id;
}

export function formatDaysAgoLabel(daysAgo: number): string {
  if (daysAgo <= 0) return "hari ini";
  if (daysAgo === 1) return "kemarin (1 hari lalu)";
  return `${daysAgo} hari lalu`;
}
