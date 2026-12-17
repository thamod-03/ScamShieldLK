import type { Locale } from "../lib/i18n/catalog";

/** Browser-tab title pieces not already in other catalogs. Sinhala and Tamil are draft. */
export type PageTitleCopy = {
  detectorResult: string;
  /** `{lesson}` is replaced with the lesson title. */
  academyQuiz: string;
  reportDemo: string;
};

export const pageTitleCopy: Record<Locale, PageTitleCopy> = {
  en: {
    detectorResult: "Check result",
    academyQuiz: "Quiz: {lesson}",
    reportDemo: "Report form demo",
  },
  si: {
    detectorResult: "පරීක්ෂණ ප්‍රතිඵලය",
    academyQuiz: "ප්‍රශ්නාවලිය: {lesson}",
    reportDemo: "වාර්තා පෝරම ආදර්ශනය",
  },
  ta: {
    detectorResult: "சரிபார்ப்பு முடிவு",
    academyQuiz: "வினாடி வினா: {lesson}",
    reportDemo: "புகார் படிவ மாதிரி",
  },
};
