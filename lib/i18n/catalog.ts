import { en } from "../../messages/en";
import { si } from "../../messages/si";
import { ta } from "../../messages/ta";

export type Locale = "en" | "si" | "ta";

export const localeNames: Record<Locale, string> = {
  en: "English",
  si: "සිංහල",
  ta: "தமிழ்",
};

export const dictionaries = { en, si, ta };
