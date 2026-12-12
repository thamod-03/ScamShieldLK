"use client";

import { ArrowRight, Bot, Landmark, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { DetectorChecker } from "./detector/detector-checker";
import { useLocale } from "./localization/locale-provider";
import { TranslationNotice } from "./localization/translation-notice";
import { Callout, Card, PageHeader } from "./ui";

const pageCopy = {
  en: {
    eyebrow: "Free & private check",
    title: "Check something suspicious",
    intro: "Paste a message, check a link, or upload a screenshot to look for common scam warning signs.",
    privacyTitle: "Never submit OTPs, passwords, PINs, full card numbers, or bank account details.",
    privacyBody: "Your checked content is used only to produce this result and is not stored by ScamShield.",
    helpTitle: "Need more help?",
    assistantTitle: "Ask the Safety Assistant",
    assistantBody: "Get plain-language guidance on what to do next.",
    assistantAction: "Open the assistant",
    officialTitle: "Official help and reporting",
    officialBody: "Contact your bank's official fraud line, Sri Lanka CERT, or the Sri Lanka Police cyber crime unit. Use contact details from their official websites or the back of your card, not from the suspicious message.",
  },
  si: {
    eyebrow: "නොමිලේ සහ පුද්ගලික පරීක්ෂාව",
    title: "සැක සහිත දෙයක් පරීක්ෂා කරන්න",
    intro: "පොදු වංචා අනතුරු ඇඟවීමේ ලකුණු සොයා බැලීමට පණිවිඩයක් අලවන්න, සබැඳියක් පරීක්ෂා කරන්න, නැතහොත් තිර රුවක් උඩුගත කරන්න.",
    privacyTitle: "OTP, මුරපද, PIN, සම්පූර්ණ කාඩ්පත් අංක හෝ බැංකු ගිණුම් විස්තර කිසිවිටෙක ඇතුළත් නොකරන්න.",
    privacyBody: "ඔබ පරීක්ෂා කරන අන්තර්ගතය මෙම ප්‍රතිඵලය සඳහා පමණක් භාවිත වන අතර ScamShield විසින් ගබඩා නොකෙරේ.",
    helpTitle: "තවත් උදව් අවශ්‍යද?",
    assistantTitle: "ආරක්ෂණ සහායකගෙන් අසන්න",
    assistantBody: "ඊළඟට කළ යුතු දේ ගැන සරල භාෂාවෙන් මඟ පෙන්වීමක් ලබා ගන්න.",
    assistantAction: "සහායක විවෘත කරන්න",
    officialTitle: "නිල උදව් සහ වාර්තා කිරීම",
    officialBody: "ඔබේ බැංකුවේ නිල වංචා දුරකථන අංකය, Sri Lanka CERT, හෝ ශ්‍රී ලංකා පොලිසියේ සයිබර් අපරාධ ඒකකය අමතන්න. සැක සහිත පණිවිඩයේ ඇති විස්තර නොව, ඔවුන්ගේ නිල වෙබ් අඩවි හෝ ඔබේ කාඩ්පතේ පිටුපස ඇති විස්තර භාවිත කරන්න.",
  },
  ta: {
    eyebrow: "இலவச மற்றும் தனிப்பட்ட சரிபார்ப்பு",
    title: "சந்தேகமான ஒன்றைச் சரிபார்க்கவும்",
    intro: "பொதுவான மோசடி எச்சரிக்கை அறிகுறிகளைக் கண்டறிய ஒரு செய்தியை ஒட்டவும், இணைப்பைச் சரிபார்க்கவும் அல்லது திரைப்பிடிப்பைப் பதிவேற்றவும்.",
    privacyTitle: "OTP, கடவுச்சொற்கள், PIN, முழு அட்டை எண்கள் அல்லது வங்கிக் கணக்கு விவரங்களை ஒருபோதும் சமர்ப்பிக்க வேண்டாம்.",
    privacyBody: "நீங்கள் சரிபார்க்கும் உள்ளடக்கம் இந்த முடிவை உருவாக்க மட்டுமே பயன்படுத்தப்படுகிறது; ScamShield அதைச் சேமிப்பதில்லை.",
    helpTitle: "மேலும் உதவி தேவையா?",
    assistantTitle: "பாதுகாப்பு உதவியாளரிடம் கேளுங்கள்",
    assistantBody: "அடுத்து என்ன செய்ய வேண்டும் என்பதற்கான எளிய மொழி வழிகாட்டலைப் பெறுங்கள்.",
    assistantAction: "உதவியாளரைத் திறக்கவும்",
    officialTitle: "அதிகாரப்பூர்வ உதவி மற்றும் புகாரளித்தல்",
    officialBody: "உங்கள் வங்கியின் அதிகாரப்பூர்வ மோசடி தொலைபேசி இலக்கம், Sri Lanka CERT அல்லது இலங்கை பொலிஸ் இணையக் குற்றப் பிரிவைத் தொடர்புகொள்ளுங்கள். சந்தேகமான செய்தியில் உள்ள விவரங்களை அல்ல, அவர்களின் அதிகாரப்பூர்வ இணையதளங்கள் அல்லது உங்கள் அட்டையின் பின்புறத்தில் உள்ள விவரங்களைப் பயன்படுத்துங்கள்.",
  },
} as const;

/**
 * /detector page body (Stitch "detector_input"). Official help names channels generically:
 * phone numbers and links stay out until FX-06 verifies them from official sources.
 */
export function DetectorTool() {
  const { locale } = useLocale();
  const copy = pageCopy[locale];
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 md:px-6 md:py-14">
      <TranslationNotice />
      <PageHeader eyebrow={copy.eyebrow} eyebrowIcon={<ShieldCheck aria-hidden="true" size={16} />} title={copy.title} intro={copy.intro} />
      <Callout tone="privacy" title={copy.privacyTitle} className="mb-6">{copy.privacyBody}</Callout>
      <DetectorChecker variant="page" />

      <section aria-labelledby="detector-help-heading" className="mt-12">
        <h2 id="detector-help-heading" className="m-0 mb-4 text-headline-sm text-on-surface">{copy.helpTitle}</h2>
        <ul className="m-0 grid list-none gap-4 p-0 md:grid-cols-2">
          <li>
            <Card className="flex h-full gap-4">
              <span className="mt-0.5 shrink-0 text-primary-container" aria-hidden="true"><Bot aria-hidden="true" size={24} /></span>
              <div className="min-w-0">
                <h3 className="m-0 text-title-lg text-on-surface">{copy.assistantTitle}</h3>
                <p className="mt-1 mb-3 text-body-md text-on-surface-variant">{copy.assistantBody}</p>
                <Link
                  href="/assistant"
                  className="inline-flex min-h-touch items-center gap-2 font-label text-label-lg text-primary-container underline-offset-4 hover:underline"
                >
                  {copy.assistantAction}<ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </Card>
          </li>
          <li>
            <Card className="flex h-full gap-4">
              <span className="mt-0.5 shrink-0 text-primary-container" aria-hidden="true"><Landmark aria-hidden="true" size={24} /></span>
              <div className="min-w-0">
                <h3 className="m-0 text-title-lg text-on-surface">{copy.officialTitle}</h3>
                <p className="mt-1 mb-0 text-body-md text-on-surface-variant">{copy.officialBody}</p>
              </div>
            </Card>
          </li>
        </ul>
      </section>
    </div>
  );
}
