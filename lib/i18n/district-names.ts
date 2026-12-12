import type { RadarDistrict } from "../api/radar";
import type { Locale } from "./catalog";

// Sinhala and Tamil names follow the Department of Census and Statistics,
// Statistical Handbook 2026: https://www.statistics.gov.lk/Publication/PocketBook2026Si_Ta
const names: Record<RadarDistrict, Record<Locale, string>> = {
  ampara: { en: "Ampara", si: "අම්පාර", ta: "அம்பாறை" },
  anuradhapura: { en: "Anuradhapura", si: "අනුරාධපුර", ta: "அனுராதபுரம்" },
  badulla: { en: "Badulla", si: "බදුල්ල", ta: "பதுளை" },
  batticaloa: { en: "Batticaloa", si: "මඩකලපුව", ta: "மட்டக்களப்பு" },
  colombo: { en: "Colombo", si: "කොළඹ", ta: "கொழும்பு" },
  galle: { en: "Galle", si: "ගාල්ල", ta: "காலி" },
  gampaha: { en: "Gampaha", si: "ගම්පහ", ta: "கம்பஹா" },
  hambantota: { en: "Hambantota", si: "හම්බන්තොට", ta: "அம்பாந்தோட்டை" },
  jaffna: { en: "Jaffna", si: "යාපනය", ta: "யாழ்ப்பாணம்" },
  kalutara: { en: "Kalutara", si: "කළුතර", ta: "களுத்துறை" },
  kandy: { en: "Kandy", si: "මහනුවර", ta: "கண்டி" },
  kegalle: { en: "Kegalle", si: "කෑගල්ල", ta: "கேகாலை" },
  kilinochchi: { en: "Kilinochchi", si: "කිලිනොච්චි", ta: "கிளிநொச்சி" },
  kurunegala: { en: "Kurunegala", si: "කුරුණෑගල", ta: "குருநாகல்" },
  mannar: { en: "Mannar", si: "මන්නාරම", ta: "மன்னார்" },
  matale: { en: "Matale", si: "මාතලේ", ta: "மாத்தளை" },
  matara: { en: "Matara", si: "මාතර", ta: "மாத்தறை" },
  monaragala: { en: "Monaragala", si: "මොනරාගල", ta: "மொனராகலை" },
  mullaitivu: { en: "Mullaitivu", si: "මුලතිව්", ta: "முல்லைத்தீவு" },
  nuwara_eliya: { en: "Nuwara Eliya", si: "නුවර එළිය", ta: "நுவரெலியா" },
  polonnaruwa: { en: "Polonnaruwa", si: "පොළොන්නරුව", ta: "பொலன்னறுவை" },
  puttalam: { en: "Puttalam", si: "පුත්තලම", ta: "புத்தளம்" },
  ratnapura: { en: "Ratnapura", si: "රත්නපුර", ta: "இரத்தினபுரி" },
  trincomalee: { en: "Trincomalee", si: "ත්‍රිකුණාමලය", ta: "திருகோணமலை" },
  vavuniya: { en: "Vavuniya", si: "වව්නියාව", ta: "வவுனியா" },
};

export function districtName(district: RadarDistrict, locale: Locale): string {
  return names[district][locale];
}
