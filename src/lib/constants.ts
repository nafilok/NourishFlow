import type { CyclePhase, SymptomId } from "@/types/nourish";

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

export interface SymptomOption {
  id: SymptomId;
  label: string;
  emoji: string;
}

export const SYMPTOM_OPTIONS: SymptomOption[] = [
  { id: "kram_perut", label: "Kram perut", emoji: "🫧" },
  { id: "kembung", label: "Kembung", emoji: "🌬️" },
  { id: "lemas", label: "Lemas / capek", emoji: "🔋" },
  { id: "stres_cemas", label: "Stres / cemas", emoji: "🌿" },
  { id: "mual", label: "Mual", emoji: "🍵" },
  { id: "pengen_manis", label: "Pengen manis", emoji: "🍫" },
  { id: "pengen_hangat", label: "Pengen hangat / berkuah", emoji: "🥣" },
  { id: "lapar_berat", label: "Lapar berat", emoji: "🍽️" },
];

export const VALID_SYMPTOMS: SymptomId[] = SYMPTOM_OPTIONS.map((s) => s.id);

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
  "Sebentar ya, lagi memilihkan menu yang paling nyaman buat tubuhmu hari ini...",
  "Menyesuaikan kebutuhan nutrisi dengan kondisi dan seleramu...",
  "Mencari pilihan makanan yang mudah ditemukan di sekitarmu...",
];

export interface PhaseGuideContent {
  id: Exclude<CyclePhase, "lewati">;
  title: string;
  dayRange: string;
  tagline: string;
  bodySummary: string;
  keyNutrients: string[];
  recommendedFoods: string[];
  gentleLimits: string[];
  badgeClass: string;
}

export const PHASE_GUIDES: PhaseGuideContent[] = [
  {
    id: "menstruasi",
    title: "Fase Menstruasi",
    dayRange: "Sekitar Hari 1–5",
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
    dayRange: "Sekitar Hari 6–13",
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
    dayRange: "Sekitar Hari 14–16",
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
    dayRange: "Sekitar Hari 17–28+",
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

export function getSymptomLabel(id: SymptomId): string {
  return SYMPTOM_OPTIONS.find((s) => s.id === id)?.label ?? id;
}
