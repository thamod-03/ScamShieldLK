import type {
  AnalysisRisk,
  LimitationCode,
  NextStepCode,
  SignalCode,
} from "../lib/api/analyses";
import type { Locale } from "../lib/i18n/catalog";

export type DetectorCopy = {
  privacyNotice: string;
  urlPrivacyNotice: string;
  aiConsentLabel: string;
  aiDisclosure: string;
  aiExplanationTitle: string;
  loading: string;
  unavailable: string;
  invalidUrl: string;
  risk: Record<AnalysisRisk, string>;
  advisoryDisclaimer: string;
  signalsTitle: string;
  signals: Record<SignalCode, string>;
  nextStepsTitle: string;
  nextSteps: Record<NextStepCode, string>;
  limitationsTitle: string;
  limitations: Record<LimitationCode, string>;
  resultNotStored: string;
  resultWithAi: string;
};

export const detectorCopy: Record<Locale, DetectorCopy> = {
  en: {
    privacyNotice: "Your text is sent to ScamShield for rules-only analysis and is not stored. Never paste OTPs, passwords, or PINs.",
    urlPrivacyNotice: "The URL is sent to ScamShield for structural checks only. We do not open it, look it up online, or store it. Do not submit private or authenticated links.",
    aiConsentLabel: "Also request an optional AI explanation",
    aiDisclosure: "If selected, only the risk category, detected signal codes, and language are sent to Groq (United States), not your message or URL. Groq may temporarily retain inputs and outputs for up to 30 days for reliability or abuse monitoring unless Zero Data Retention is enabled for this account. This choice applies to this check only. If AI is unavailable, you will still get the rules-only result.",
    aiExplanationTitle: "Optional AI explanation",
    loading: "Checking with advisory rules…",
    unavailable: "The analysis service is unavailable, so no result was produced. Try again later.",
    invalidUrl: "Enter a valid HTTP or HTTPS web address, such as example.com.",
    risk: {
      high_risk: "High-risk indicators found",
      suspicious: "Suspicious signs found",
      low_risk: "No strong warning signs found by these checks",
      inconclusive: "Inconclusive — no matching warning signs found",
    },
    advisoryDisclaimer: "This advisory rules-based result is not proof. Scams can evade these checks.",
    signalsTitle: "Warning signs detected",
    signals: {
      credential_request: "The message appears to request a password, PIN, OTP, or banking code.",
      advance_payment_request: "The message appears to request an advance payment or fee.",
      guaranteed_income: "The message promises unusually high or guaranteed income.",
      urgency_pressure: "The message uses urgency or pressure to act quickly.",
      shortened_url: "The message contains a shortened web link.",
      plain_http_url: "The message contains a web link that does not use HTTPS.",
      punycode_host: "The message contains a link with an encoded international domain name.",
      ip_literal_host: "The message contains a link that uses a numeric IP address.",
      url_embedded_credentials: "The message contains a link with sign-in details embedded in it.",
    },
    nextStepsTitle: "Safer next steps",
    nextSteps: {
      do_not_share_credentials: "Do not share passwords, PINs, OTPs, or banking codes.",
      do_not_pay_upfront: "Do not pay an upfront fee before independently verifying the offer.",
      verify_independently: "Verify the person or organization using contact details you find independently.",
      contact_bank_if_shared: "If you shared a code or banking detail, contact your bank using its official app or the number on your card.",
      treat_as_inconclusive: "No rule matched. This does not mean the message is safe.",
    },
    limitationsTitle: "What these checks did not establish",
    limitations: {
      rules_are_not_proof: "Rules can miss scams or flag legitimate messages.",
      no_live_reputation_check: "No live website or domain reputation check was performed.",
      no_ml_classifier: "No trained classifier or AI model was used.",
      non_english_rules_unreviewed: "Sinhala and Tamil rules are drafts awaiting fluent review.",
    },
    resultNotStored: "Your submitted text or URL was processed for this result and is not stored.",
    resultWithAi: "Your submitted text or URL was not sent to Groq. The optional explanation uses only the risk category, detected signal codes, and language.",
  },
  si: {
    privacyNotice: "ඔබේ පෙළ නීතිමය පරීක්ෂාව සඳහා ScamShield වෙත යවනු ලබන අතර සුරැකෙන්නේ නැත. OTP, මුරපද හෝ PIN අලවන්න එපා.",
    urlPrivacyNotice: "URL ව්‍යුහය පමණක් පරීක්ෂා කිරීමට එය ScamShield වෙත යවනු ලැබේ. අපි එය විවෘත කිරීමක්, මාර්ගගතව සෙවීමක් හෝ සුරැකීමක් සිදු නොකරමු. පුද්ගලික හෝ පිවිසුම් අවශ්‍ය සබැඳි යවන්න එපා.",
    aiConsentLabel: "විකල්ප AI පැහැදිලි කිරීමක්ද ඉල්ලන්න",
    aiDisclosure: "තෝරාගතහොත්, අවදානම් කාණ්ඩය, හඳුනාගත් සංඥා කේත සහ භාෂාව පමණක් එක්සත් ජනපදයේ Groq වෙත යවනු ලැබේ; ඔබේ පණිවිඩය හෝ URL නොවේ. මෙම ගිණුමට Zero Data Retention සක්‍රිය කර නොමැති නම්, විශ්වසනීයත්වය හෝ අනිසි භාවිත පරීක්ෂාව සඳහා Groq විසින් දත්ත දින 30ක් දක්වා තාවකාලිකව රඳවාගත හැක. මෙම තේරීම මෙම පරීක්ෂාවට පමණි.",
    aiExplanationTitle: "විකල්ප AI පැහැදිලි කිරීම",
    loading: "උපදෙස්මය නීති මඟින් පරීක්ෂා කරමින්…",
    unavailable: "විශ්ලේෂණ සේවාව සම්බන්ධ කරගත නොහැකි විය. ප්‍රතිඵලයක් ලබා දී නැත. පසුව නැවත උත්සාහ කරන්න.",
    invalidUrl: "example.com වැනි වලංගු HTTP හෝ HTTPS වෙබ් ලිපිනයක් ඇතුළත් කරන්න.",
    risk: {
      high_risk: "ඉහළ අවදානම් ලකුණු හමු විය",
      suspicious: "සැක සහිත ලකුණු හමු විය",
      low_risk: "මෙම පරීක්ෂාවලින් ප්‍රබල අනතුරු ලකුණු හමු නොවීය",
      inconclusive: "නිශ්චිත නොවේ — ගැළපෙන අනතුරු ලකුණු හමු නොවීය",
    },
    signalsTitle: "හඳුනාගත් අනතුරු ලකුණු",
    signals: {
      credential_request: "පණිවිඩයෙන් මුරපදයක්, PIN, OTP හෝ බැංකු කේතයක් ඉල්ලා සිටින බව පෙනේ.",
      advance_payment_request: "පණිවිඩයෙන් මුල් ගෙවීමක් හෝ ගාස්තුවක් ඉල්ලා සිටින බව පෙනේ.",
      guaranteed_income: "අසාමාන්‍ය ලෙස ඉහළ හෝ සහතික කළ ආදායමක් පණිවිඩයෙන් පොරොන්දු වේ.",
      urgency_pressure: "ඉක්මනින් ක්‍රියා කිරීමට බලපෑමක් හෝ හදිසියක් පණිවිඩයේ ඇත.",
      shortened_url: "පණිවිඩයේ කෙටි කළ වෙබ් සබැඳියක් ඇත.",
      plain_http_url: "HTTPS භාවිත නොකරන වෙබ් සබැඳියක් පණිවිඩයේ ඇත.",
      punycode_host: "සංකේතනය කළ ජාත්‍යන්තර වසම් නාමයක් සහිත සබැඳියක් පණිවිඩයේ ඇත.",
      ip_literal_host: "සංඛ්‍යාත්මක IP ලිපිනයක් භාවිත කරන සබැඳියක් පණිවිඩයේ ඇත.",
      url_embedded_credentials: "පුරනය වීමේ තොරතුරු සබැඳිය තුළම ඇතුළත් කර ඇත.",
    },
    nextStepsTitle: "වඩා ආරක්ෂිත ඊළඟ පියවර",
    nextSteps: {
      do_not_share_credentials: "මුරපද, PIN, OTP හෝ බැංකු කේත බෙදා නොගන්න.",
      do_not_pay_upfront: "ඇරයුම ස්වාධීනව තහවුරු කිරීමට පෙර මුල් ගාස්තුවක් නොගෙවන්න.",
      verify_independently: "ඔබම සොයාගත් සම්බන්ධතා තොරතුරු භාවිතයෙන් පුද්ගලයා හෝ ආයතනය තහවුරු කරන්න.",
      contact_bank_if_shared: "කේතයක් හෝ බැංකු තොරතුරක් බෙදාගත්තේ නම් බැංකුවේ නිල යෙදුමෙන් හෝ කාඩ්පතේ අංකයෙන් සම්බන්ධ වන්න.",
      treat_as_inconclusive: "කිසිදු නීතියක් ගැළපුණේ නැත. එයින් පණිවිඩය ආරක්ෂිත බව අදහස් නොවේ.",
    },
    limitationsTitle: "මෙම පරීක්ෂාවලින් තහවුරු නොකළ දේ",
    limitations: {
      rules_are_not_proof: "නීතිවලට වංචා මඟහැරිය හැකි අතර නීත්‍යානුකූල පණිවිඩ සැක සහිත ලෙස පෙනිය හැක.",
      no_live_reputation_check: "සජීවී වෙබ් අඩවි හෝ වසම් කීර්තිය පරීක්ෂා කළේ නැත.",
      no_ml_classifier: "පුහුණු වර්ගීකාරකයක් හෝ AI ආකෘතියක් භාවිත කළේ නැත.",
      non_english_rules_unreviewed: "සිංහල සහ දෙමළ නීති භාෂා විශාරද සමාලෝචනය බලාපොරොත්තුවෙන් ඇති කෙටුම්පත් වේ.",
    },
    resultNotStored: "ඔබේ පෙළ හෝ URL මෙම ප්‍රතිඵලය සඳහා සැකසූ අතර සුරැකෙන්නේ නැත.",
    resultWithAi: "ඔබේ පෙළ හෝ URL Groq වෙත යවන්නේ නැත. විකල්ප පැහැදිලි කිරීම සඳහා අවදානම් කාණ්ඩය, හඳුනාගත් සංඥා කේත සහ භාෂාව පමණක් භාවිත කරයි.",
  },
  ta: {
    privacyNotice: "விதி அடிப்படையிலான ஆய்வுக்காக உங்கள் உரை ScamShield-க்கு அனுப்பப்படும்; அது சேமிக்கப்படாது. OTP, கடவுச்சொல் அல்லது PIN-ஐ ஒட்ட வேண்டாம்.",
    urlPrivacyNotice: "URL அமைப்பை மட்டும் ஆய்வு செய்ய அது ScamShield-க்கு அனுப்பப்படும். அதைத் திறக்கவோ இணையத்தில் தேடவோ சேமிக்கவோ மாட்டோம். தனிப்பட்ட அல்லது உள்நுழைவு தேவைப்படும் இணைப்புகளைச் சமர்ப்பிக்க வேண்டாம்.",
    aiConsentLabel: "விருப்ப AI விளக்கத்தையும் கோரவும்",
    aiDisclosure: "தேர்ந்தெடுத்தால், ஆபத்து வகை, கண்டறியப்பட்ட அறிகுறிக் குறியீடுகள் மற்றும் மொழி மட்டும் அமெரிக்காவில் உள்ள Groq-க்கு அனுப்பப்படும்; உங்கள் செய்தி அல்லது URL அனுப்பப்படாது. இந்தக் கணக்கில் Zero Data Retention இயக்கப்படாவிட்டால், நம்பகத்தன்மை அல்லது தவறான பயன்பாட்டைக் கண்காணிக்க Groq உள்ளீடுகளையும் வெளியீடுகளையும் 30 நாட்கள் வரை தற்காலிகமாக வைத்திருக்கலாம். இந்தத் தேர்வு இந்தச் சரிபார்ப்புக்கு மட்டும்.",
    aiExplanationTitle: "விருப்ப AI விளக்கம்",
    loading: "ScamShield ஆலோசனை விதிகள் மூலம் சரிபார்க்கிறது…",
    unavailable: "பகுப்பாய்வு சேவையை அணுக முடியவில்லை; முடிவு உருவாக்கப்படவில்லை. பின்னர் மீண்டும் முயற்சிக்கவும்.",
    invalidUrl: "example.com போன்ற சரியான HTTP அல்லது HTTPS இணைய முகவரியை உள்ளிடவும்.",
    risk: {
      high_risk: "உயர் அபாய அறிகுறிகள் கண்டறியப்பட்டன",
      suspicious: "சந்தேகத்திற்குரிய அறிகுறிகள் கண்டறியப்பட்டன",
      low_risk: "இந்தச் சரிபார்ப்பில் வலுவான எச்சரிக்கை அறிகுறிகள் இல்லை",
      inconclusive: "தெளிவற்ற முடிவு — பொருந்தும் எச்சரிக்கை அறிகுறிகள் இல்லை",
    },
    signalsTitle: "கண்டறியப்பட்ட எச்சரிக்கை அறிகுறிகள்",
    signals: {
      credential_request: "செய்தி கடவுச்சொல், PIN, OTP அல்லது வங்கி குறியீட்டைக் கேட்பதாகத் தெரிகிறது.",
      advance_payment_request: "செய்தி முன்பணம் அல்லது கட்டணம் கேட்பதாகத் தெரிகிறது.",
      guaranteed_income: "வழக்கத்திற்கு மாறான அதிக அல்லது உறுதியான வருமானத்தைச் செய்தி வாக்குறுதி அளிக்கிறது.",
      urgency_pressure: "விரைவாகச் செயல்படச் செய்தியில் அழுத்தம் அல்லது அவசரம் உள்ளது.",
      shortened_url: "செய்தியில் சுருக்கப்பட்ட இணைய இணைப்பு உள்ளது.",
      plain_http_url: "HTTPS பயன்படுத்தாத இணைய இணைப்பு செய்தியில் உள்ளது.",
      punycode_host: "குறியாக்கப்பட்ட சர்வதேச டொமைன் பெயரைக் கொண்ட இணைப்பு செய்தியில் உள்ளது.",
      ip_literal_host: "எண் IP முகவரியைப் பயன்படுத்தும் இணைப்பு செய்தியில் உள்ளது.",
      url_embedded_credentials: "உள்நுழைவு விவரங்கள் இணைப்புக்குள் உட்பொதிக்கப்பட்டுள்ளன.",
    },
    nextStepsTitle: "பாதுகாப்பான அடுத்த நடவடிக்கைகள்",
    nextSteps: {
      do_not_share_credentials: "கடவுச்சொல், PIN, OTP அல்லது வங்கி குறியீடுகளைப் பகிர வேண்டாம்.",
      do_not_pay_upfront: "வாய்ப்பை தனியாகச் சரிபார்க்கும் முன் முன்கட்டணம் செலுத்த வேண்டாம்.",
      verify_independently: "நீங்களே கண்டறிந்த தொடர்பு விவரங்கள் மூலம் நபர் அல்லது நிறுவனத்தைச் சரிபார்க்கவும்.",
      contact_bank_if_shared: "குறியீடு அல்லது வங்கி விவரத்தைப் பகிர்ந்திருந்தால், வங்கியின் அதிகாரப்பூர்வ செயலி அல்லது அட்டை எண்ணைப் பயன்படுத்தித் தொடர்புகொள்ளுங்கள்.",
      treat_as_inconclusive: "எந்த விதியும் பொருந்தவில்லை. அதனால் செய்தி பாதுகாப்பானது என்று அர்த்தமில்லை.",
    },
    limitationsTitle: "இந்தச் சரிபார்ப்பு உறுதிப்படுத்தாதவை",
    limitations: {
      rules_are_not_proof: "விதிகள் மோசடிகளைத் தவறவிடலாம் அல்லது உண்மையான செய்திகளையும் சந்தேகமாகக் காட்டலாம்.",
      no_live_reputation_check: "நேரடி இணையதள அல்லது டொமைன் நற்பெயர் சரிபார்ப்பு செய்யப்படவில்லை.",
      no_ml_classifier: "பயிற்றுவிக்கப்பட்ட வகைப்படுத்தி அல்லது AI மாதிரி பயன்படுத்தப்படவில்லை.",
      non_english_rules_unreviewed: "சிங்களம் மற்றும் தமிழ் விதிகள் மொழி நிபுணர் மதிப்பாய்வுக்காகக் காத்திருக்கும் வரைவு.",
    },
    resultNotStored: "உங்கள் உரை அல்லது URL இந்த முடிவுக்காகச் செயலாக்கப்பட்டது; அது சேமிக்கப்படவில்லை.",
    resultWithAi: "உங்கள் உரை அல்லது URL Groq-க்கு அனுப்பப்படாது. விருப்ப விளக்கத்திற்கு ஆபத்து வகை, அறிகுறிக் குறியீடுகள் மற்றும் மொழி மட்டும் பயன்படுத்தப்படும்.",
  },
};
