"use client";

import { DetectorChecker } from "./detector/detector-checker";
import { useLocale } from "./localization/locale-provider";
import { TranslationNotice } from "./localization/translation-notice";
import { PageHeader } from "./ui";

const pageCopy = {
  en: {
    eyebrow: "Private, advisory checks",
    title: "Check something suspicious",
    intro: "Paste a message, check a link’s structure, or select one screenshot. The result can help you decide what to verify next, but it cannot prove whether something is a scam.",
  },
  si: {
    eyebrow: "පුද්ගලික, උපදෙස්මය පරීක්ෂාව",
    title: "සැක සහිත දෙයක් පරීක්ෂා කරන්න",
    intro: "සැක සහිත පණිවිඩයක් අලවන්න, සබැඳියක ව්‍යුහය පරීක්ෂා කරන්න, නැතහොත් තිර රූපයක් තෝරන්න. ඊළඟට පරීක්ෂා කළ යුතු දේ තීරණය කිරීමට ප්‍රතිඵලය උපකාරී විය හැකි නමුත් වංචාවක් බව තහවුරු නොකරයි.",
  },
  ta: {
    eyebrow: "தனிப்பட்ட, ஆலோசனைக்கான சரிபார்ப்பு",
    title: "சந்தேகமான ஒன்றைச் சரிபார்க்கவும்",
    intro: "சந்தேகமான செய்தியை ஒட்டவும், இணைப்பின் அமைப்பைச் சரிபார்க்கவும் அல்லது ஒரு திரைப்பிடிப்பைத் தேர்ந்தெடுக்கவும். அடுத்து எதைச் சரிபார்க்க வேண்டும் என்பதை முடிவுசெய்ய இது உதவும்; ஆனால் மோசடி என்பதை உறுதிப்படுத்தாது.",
  },
} as const;

/** /detector page body. UI-05 adds the privacy panel, helper cards and "Need more help?" section from the Stitch screen. */
export function DetectorTool() {
  const { locale } = useLocale();
  const copy = pageCopy[locale];
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 md:px-6 md:py-14">
      <TranslationNotice />
      <PageHeader eyebrow={copy.eyebrow} title={copy.title} intro={copy.intro} />
      <DetectorChecker variant="page" />
    </div>
  );
}
