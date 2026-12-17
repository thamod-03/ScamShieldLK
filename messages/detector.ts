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
  imagePrivacyNotice: string;
  imageUploadHint: string;
  imageSelect: string;
  imageSelected: string;
  imageRemove: string;
  modeHeadingMessage: string;
  modeHeadingLink: string;
  modeHeadingScreenshot: string;
  advisoryNote: string;
  helperLinkTitle: string;
  helperLinkBody: string;
  helperLinkAction: string;
  helperScreenshotTitle: string;
  helperScreenshotBody: string;
  helperScreenshotAction: string;
  imageTooLarge: string;
  imageInvalid: string;
  imageRateLimited: string;
  imageBusy: string;
  ocrUnavailable: string;
  ocrUnsupported: string;
  ocrUnreadable: string;
  ocrCompleted: string;
  aiConsentLabel: string;
  aiDisclosure: string;
  aiExplanationTitle: string;
  aiExplanationNote: string;
  loading: string;
  unavailable: string;
  invalidUrl: string;
  risk: Record<AnalysisRisk, string>;
  advisoryDisclaimer: string;
  signalsTitle: string;
  signals: Record<SignalCode, string>;
  signalTitles: Record<SignalCode, string>;
  signalWhy: Record<SignalCode, string>;
  signalWhatSaid: string;
  signalWhyRisky: string;
  nextStepsTitle: string;
  nextSteps: Record<NextStepCode, string>;
  limitationsTitle: string;
  limitations: Record<LimitationCode, string>;
  resultNotStored: string;
  imageResultNotStored: string;
  resultWithAi: string;
};

export const detectorCopy: Record<Locale, DetectorCopy> = {
  en: {
    privacyNotice: "Your text is sent to ScamShield for rules-only analysis and is not stored. Never paste OTPs, passwords, or PINs.",
    urlPrivacyNotice: "The URL is sent to ScamShield for structural checks only. We do not open it, look it up online, or store it. Do not submit private or authenticated links.",
    imagePrivacyNotice: "Your screenshot is sent to the ScamShield API for local OCR and advisory rules only. We do not store it or send it to an external AI provider. Crop or redact personal details first.",
    imageUploadHint: "Choose one JPEG, PNG, or WebP image up to 5 MiB. OCR quality has not yet been validated across languages; do not rely on this check alone.",
    imageSelect: "Choose screenshot",
    imageSelected: "Screenshot selected. It will be sent only after you choose Analyze safely.",
    imageRemove: "Remove selected screenshot",
    modeHeadingMessage: "Paste the SMS, WhatsApp or email text you received.",
    modeHeadingLink: "Paste the full link you want to check. Do not open it first.",
    modeHeadingScreenshot: "Upload a screenshot of the message or offer.",
    advisoryNote: "Results are advisory and help you spot warning signs. They are not a guarantee.",
    helperLinkTitle: "Checking a link?",
    helperLinkBody: "Paste the full website link to check its structure. Do not click it first.",
    helperLinkAction: "Switch to Link",
    helperScreenshotTitle: "Have a screenshot?",
    helperScreenshotBody: "Upload one image of the message or offer. Blur or crop out personal details first.",
    helperScreenshotAction: "Switch to Screenshot",
    imageTooLarge: "This image is larger than 5 MiB. Choose a smaller image.",
    imageInvalid: "This image could not be read. Choose a valid, single-page JPEG, PNG, or WebP image.",
    imageRateLimited: "Too many image checks were requested. Wait a minute and try again.",
    imageBusy: "Screenshot analysis is busy or unavailable. No result was produced; please try again later.",
    ocrUnavailable: "Local OCR is not configured on this server. No screenshot text was analyzed.",
    ocrUnsupported: "The server does not have the selected language data. No screenshot text was analyzed.",
    ocrUnreadable: "No readable text was extracted. This is inconclusive, not a low-risk result.",
    ocrCompleted: "Text was extracted locally. OCR quality has not been validated, so review the advisory result carefully.",
    aiConsentLabel: "Also request an optional AI explanation",
    aiDisclosure: "If selected, only the risk category, detected signal codes, and language are sent to Groq (United States), not your message or URL. Groq may temporarily retain inputs and outputs for up to 30 days for reliability or abuse monitoring unless Zero Data Retention is enabled for this account. This choice applies to this check only. If AI is unavailable, you will still get the rules-only result.",
    aiExplanationTitle: "Optional AI explanation",
    aiExplanationNote: "Written by an AI model from the warning signs above. It can contain mistakes and does not change the result.",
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
    signalTitles: {
      credential_request: "Request for a code or password",
      advance_payment_request: "Upfront payment or fee",
      guaranteed_income: "Unusually high or guaranteed income",
      urgency_pressure: "Urgency or pressure",
      shortened_url: "Shortened link",
      plain_http_url: "Link without HTTPS",
      punycode_host: "Disguised international domain",
      ip_literal_host: "Link to a numeric IP address",
      url_embedded_credentials: "Sign-in details inside the link",
    },
    signalWhy: {
      credential_request: "Banks, employers and delivery companies do not ask you to share OTPs, PINs or passwords. Anyone with these codes can take over your account or approve payments.",
      advance_payment_request: "Legitimate employers and prize organizers do not ask you to pay before you receive a job, parcel or reward. Fees are often followed by more demands.",
      guaranteed_income: "Unrealistic pay or guaranteed returns for little effort are common hooks in job and investment scams.",
      urgency_pressure: "A short deadline is used to rush you before you can stop and check the offer through a separate, official channel.",
      shortened_url: "A shortened link hides the real website address, so you cannot see where it leads before you open it.",
      plain_http_url: "Without HTTPS, information you enter on the page can be read or changed in transit. Official banking and payment sites use HTTPS.",
      punycode_host: "Encoded international characters can make a fake address look like a familiar website.",
      ip_literal_host: "Official organizations normally use a named website address, not a string of numbers.",
      url_embedded_credentials: "Embedding sign-in details in a link is unusual and can be used to make an address look trustworthy or to hide where it leads.",
    },
    signalWhatSaid: "What the message said",
    signalWhyRisky: "Why this may be risky",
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
      ocr_quality_unvalidated: "Screenshot text extraction quality has not been validated for every language and image type.",
      ocr_text_truncated: "Only the first 5,000 extracted characters were checked.",
      ocr_engine_unavailable: "Local OCR could not run, so screenshot text was not analyzed.",
      ocr_language_unsupported: "OCR language data for this selection is unavailable, so screenshot text was not analyzed.",
      ocr_no_text_extracted: "OCR extracted no readable text; the result is inconclusive.",
    },
    resultNotStored: "Your submitted text or URL was processed for this result and is not stored.",
    imageResultNotStored: "Your screenshot and extracted text were processed by the ScamShield API and are not stored or sent to an external AI provider.",
    resultWithAi: "Your submitted text or URL was not sent to Groq. The optional explanation uses only the risk category, detected signal codes, and language.",
  },
  si: {
    privacyNotice: "ඔබේ පෙළ නීතිමය පරීක්ෂාව සඳහා ScamShield වෙත යවනු ලබන අතර සුරැකෙන්නේ නැත. OTP, මුරපද හෝ PIN අලවන්න එපා.",
    urlPrivacyNotice: "URL ව්‍යුහය පමණක් පරීක්ෂා කිරීමට එය ScamShield වෙත යවනු ලැබේ. අපි එය විවෘත කිරීමක්, මාර්ගගතව සෙවීමක් හෝ සුරැකීමක් සිදු නොකරමු. පුද්ගලික හෝ පිවිසුම් අවශ්‍ය සබැඳි යවන්න එපා.",
    imagePrivacyNotice: "ඔබේ තිර රුව දේශීය OCR සහ උපදෙස්මය නීති පරීක්ෂාව සඳහා පමණක් ScamShield API වෙත යවනු ලැබේ. එය සුරැකීමක් හෝ බාහිර AI සේවාවකට යැවීමක් සිදු නොවේ. පෞද්ගලික තොරතුරු කලින් කපා හෝ වසා දමන්න.",
    imageUploadHint: "5 MiB දක්වා JPEG, PNG හෝ WebP රූපයක් තෝරන්න. භාෂා අනුව OCR ගුණාත්මකභාවය තවම තහවුරු කර නැත; මෙම පරීක්ෂාව පමණක් විශ්වාස නොකරන්න.",
    imageSelect: "තිර රුව තෝරන්න",
    imageSelected: "තිර රුව තෝරා ඇත. ආරක්ෂිතව විශ්ලේෂණය කරන්න තෝරාගත් පසුව පමණක් එය යවනු ලැබේ.",
    imageRemove: "තෝරාගත් තිර රුව ඉවත් කරන්න",
    modeHeadingMessage: "ඔබට ලැබුණු SMS, WhatsApp හෝ ඊමේල් පණිවිඩය මෙහි අලවන්න.",
    modeHeadingLink: "පරීක්ෂා කිරීමට අවශ්‍ය සම්පූර්ණ සබැඳිය අලවන්න. පළමුව එය විවෘත නොකරන්න.",
    modeHeadingScreenshot: "පණිවිඩයේ හෝ දීමනාවේ තිර රුවක් උඩුගත කරන්න.",
    advisoryNote: "ප්‍රතිඵල උපදෙස් පමණි; අනතුරු ඇඟවීමේ ලකුණු හඳුනා ගැනීමට උපකාරී වේ. ඒවා සහතිකයක් නොවේ.",
    helperLinkTitle: "සබැඳියක් පරීක්ෂා කරනවාද?",
    helperLinkBody: "සම්පූර්ණ වෙබ් සබැඳිය අලවා එහි ව්‍යුහය පරීක්ෂා කරන්න. පළමුව එය ක්ලික් නොකරන්න.",
    helperLinkAction: "සබැඳි වෙත මාරු වන්න",
    helperScreenshotTitle: "තිර රුවක් තිබේද?",
    helperScreenshotBody: "පණිවිඩයේ හෝ දීමනාවේ එක් රූපයක් උඩුගත කරන්න. පළමුව පුද්ගලික විස්තර අඳුරු කරන්න හෝ කපා ඉවත් කරන්න.",
    helperScreenshotAction: "තිර රුව වෙත මාරු වන්න",
    imageTooLarge: "මෙම රූපය 5 MiB සීමාවට වඩා විශාලයි. කුඩා රූපයක් තෝරන්න.",
    imageInvalid: "මෙම රූපය කියවිය නොහැක. වලංගු තනි JPEG, PNG හෝ WebP රූපයක් තෝරන්න.",
    imageRateLimited: "රූප පරීක්ෂා බොහොමයක් ඉල්ලා ඇත. මිනිත්තුවක් රැඳී නැවත උත්සාහ කරන්න.",
    imageBusy: "තිර රූ විශ්ලේෂණය කාර්යබහුල හෝ ලබාගත නොහැක. ප්‍රතිඵලයක් ලබා දී නැත; පසුව උත්සාහ කරන්න.",
    ocrUnavailable: "මෙම සේවාදායකයේ දේශීය OCR සකසා නැත. තිර රුවෙන් පෙළ විශ්ලේෂණය කළේ නැත.",
    ocrUnsupported: "සේවාදායකයේ තෝරාගත් භාෂා දත්ත නොමැත. තිර රුවෙන් පෙළ විශ්ලේෂණය කළේ නැත.",
    ocrUnreadable: "කියවිය හැකි පෙළක් ලබාගත නොහැකි විය. මෙය නිශ්චිත නොවන ප්‍රතිඵලයකි; අඩු අවදානමක් නොවේ.",
    ocrCompleted: "පෙළ දේශීයව ලබාගත්තා. OCR ගුණාත්මකභාවය තවම තහවුරු කර නැති නිසා උපදෙස්මය ප්‍රතිඵලය සැලකිල්ලෙන් බලන්න.",
    aiConsentLabel: "විකල්ප AI පැහැදිලි කිරීමක්ද ඉල්ලන්න",
    aiDisclosure: "තෝරාගතහොත්, අවදානම් කාණ්ඩය, හඳුනාගත් සංඥා කේත සහ භාෂාව පමණක් එක්සත් ජනපදයේ Groq වෙත යවනු ලැබේ; ඔබේ පණිවිඩය හෝ URL නොවේ. මෙම ගිණුමට Zero Data Retention සක්‍රිය කර නොමැති නම්, විශ්වසනීයත්වය හෝ අනිසි භාවිත පරීක්ෂාව සඳහා Groq විසින් දත්ත දින 30ක් දක්වා තාවකාලිකව රඳවාගත හැක. මෙම තේරීම මෙම පරීක්ෂාවට පමණි.",
    aiExplanationTitle: "විකල්ප AI පැහැදිලි කිරීම",
    aiExplanationNote: "ඉහත අනතුරු ඇඟවීම් ලකුණු මත AI ආකෘතියක් ලියූ පැහැදිලි කිරීමකි. එහි වැරදි තිබිය හැකි අතර එය ප්‍රතිඵලය වෙනස් නොකරයි.",
    loading: "උපදෙස්මය නීති මඟින් පරීක්ෂා කරමින්…",
    unavailable: "විශ්ලේෂණ සේවාව සම්බන්ධ කරගත නොහැකි විය. ප්‍රතිඵලයක් ලබා දී නැත. පසුව නැවත උත්සාහ කරන්න.",
    invalidUrl: "example.com වැනි වලංගු HTTP හෝ HTTPS වෙබ් ලිපිනයක් ඇතුළත් කරන්න.",
    risk: {
      high_risk: "ඉහළ අවදානම් ලකුණු හමු විය",
      suspicious: "සැක සහිත ලකුණු හමු විය",
      low_risk: "මෙම පරීක්ෂාවලින් ප්‍රබල අනතුරු ලකුණු හමු නොවීය",
      inconclusive: "නිශ්චිත නොවේ — ගැළපෙන අනතුරු ලකුණු හමු නොවීය",
    },
    advisoryDisclaimer: "මෙම උපදෙස්මය නීති මත පදනම් වූ ප්‍රතිඵලය සාක්ෂියක් නොවේ. වංචා මෙම පරීක්ෂාවන් මඟ හැරිය හැක.",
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
    signalTitles: {
      credential_request: "කේතයක් හෝ මුරපදයක් ඉල්ලීම",
      advance_payment_request: "කලින් ගෙවීමක් හෝ ගාස්තුවක්",
      guaranteed_income: "අසාමාන්‍ය ලෙස ඉහළ හෝ සහතික ආදායමක්",
      urgency_pressure: "හදිසිය හෝ පීඩනය",
      shortened_url: "කෙටි කළ සබැඳියක්",
      plain_http_url: "HTTPS නොමැති සබැඳියක්",
      punycode_host: "වෙස්වළාගත් ජාත්‍යන්තර වසමක්",
      ip_literal_host: "සංඛ්‍යාත්මක IP ලිපිනයකට සබැඳියක්",
      url_embedded_credentials: "සබැඳිය තුළ පිවිසුම් විස්තර",
    },
    signalWhy: {
      credential_request: "බැංකු, සේවා යෝජකයින් සහ බෙදාහැරීමේ සමාගම් OTP, PIN හෝ මුරපද බෙදා ගන්නා ලෙස ඉල්ලන්නේ නැත. මෙම කේත ඇති ඕනෑම අයෙකුට ඔබේ ගිණුම පාලනය කිරීමට හෝ ගෙවීම් අනුමත කිරීමට හැකිය.",
      advance_payment_request: "නීත්‍යනුකූල සේවා යෝජකයින් සහ ත්‍යාග සංවිධායකයින් රැකියාවක්, පාර්සලයක් හෝ ත්‍යාගයක් ලැබීමට පෙර ගෙවීමක් ඉල්ලන්නේ නැත. ගාස්තුවකින් පසු බොහෝ විට තවත් ඉල්ලීම් එයි.",
      guaranteed_income: "සුළු උත්සාහයකට අසාමාන්‍ය වැටුප් හෝ සහතික ප්‍රතිලාභ රැකියා සහ ආයෝජන වංචාවල පොදු ඇමක් වේ.",
      urgency_pressure: "නිල, වෙනම මාර්ගයකින් දීමනාව පරීක්ෂා කිරීමට පෙර ඔබව ඉක්මන් කිරීමට කෙටි කාල සීමාවක් භාවිත කෙරේ.",
      shortened_url: "කෙටි කළ සබැඳියක් සැබෑ වෙබ් ලිපිනය සඟවයි, එබැවින් විවෘත කිරීමට පෙර එය යන්නේ කොතැනටදැයි ඔබට නොපෙනේ.",
      plain_http_url: "HTTPS නොමැතිව, පිටුවේ ඔබ ඇතුළත් කරන තොරතුරු සම්ප්‍රේෂණයේදී කියවීමට හෝ වෙනස් කිරීමට හැකිය. නිල බැංකු සහ ගෙවීම් අඩවි HTTPS භාවිත කරයි.",
      punycode_host: "කේතනය කළ ජාත්‍යන්තර අක්ෂර මඟින් ව්‍යාජ ලිපිනයක් හුරුපුරුදු වෙබ් අඩවියක් ලෙස පෙනෙන්නට සැලැස්විය හැකිය.",
      ip_literal_host: "නිල ආයතන සාමාන්‍යයෙන් අංක පෙළක් නොව නමක් සහිත වෙබ් ලිපිනයක් භාවිත කරයි.",
      url_embedded_credentials: "සබැඳියක් තුළ පිවිසුම් විස්තර ඇතුළත් කිරීම අසාමාන්‍ය වන අතර ලිපිනයක් විශ්වාසදායක ලෙස පෙන්වීමට හෝ එය යන තැන සැඟවීමට භාවිත කළ හැකිය.",
    },
    signalWhatSaid: "පණිවිඩයේ සඳහන් වූ දේ",
    signalWhyRisky: "මෙය අවදානම් විය හැක්කේ ඇයි",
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
      ocr_quality_unvalidated: "සියලු භාෂා සහ රූප වර්ග සඳහා තිර රූ පෙළ ලබාගැනීමේ ගුණාත්මකභාවය තවම තහවුරු කර නැත.",
      ocr_text_truncated: "ලබාගත් පළමු අක්ෂර 5,000 පමණක් පරීක්ෂා කළා.",
      ocr_engine_unavailable: "දේශීය OCR ක්‍රියාත්මක කළ නොහැකි වූ නිසා තිර රුවේ පෙළ විශ්ලේෂණය කළේ නැත.",
      ocr_language_unsupported: "තෝරාගත් භාෂාව සඳහා OCR දත්ත නොමැති නිසා තිර රුවේ පෙළ විශ්ලේෂණය කළේ නැත.",
      ocr_no_text_extracted: "කියවිය හැකි පෙළක් OCR මඟින් ලබාගත නොහැකි විය; ප්‍රතිඵලය නිශ්චිත නොවේ.",
    },
    resultNotStored: "ඔබේ පෙළ හෝ URL මෙම ප්‍රතිඵලය සඳහා සැකසූ අතර සුරැකෙන්නේ නැත.",
    imageResultNotStored: "ඔබේ තිර රුව සහ ලබාගත් පෙළ ScamShield API මඟින් සැකසූ අතර සුරැකීමක් හෝ බාහිර AI සේවාවකට යැවීමක් සිදු නොවේ.",
    resultWithAi: "ඔබේ පෙළ හෝ URL Groq වෙත යවන්නේ නැත. විකල්ප පැහැදිලි කිරීම සඳහා අවදානම් කාණ්ඩය, හඳුනාගත් සංඥා කේත සහ භාෂාව පමණක් භාවිත කරයි.",
  },
  ta: {
    privacyNotice: "விதி அடிப்படையிலான ஆய்வுக்காக உங்கள் உரை ScamShield-க்கு அனுப்பப்படும்; அது சேமிக்கப்படாது. OTP, கடவுச்சொல் அல்லது PIN-ஐ ஒட்ட வேண்டாம்.",
    urlPrivacyNotice: "URL அமைப்பை மட்டும் ஆய்வு செய்ய அது ScamShield-க்கு அனுப்பப்படும். அதைத் திறக்கவோ இணையத்தில் தேடவோ சேமிக்கவோ மாட்டோம். தனிப்பட்ட அல்லது உள்நுழைவு தேவைப்படும் இணைப்புகளைச் சமர்ப்பிக்க வேண்டாம்.",
    imagePrivacyNotice: "உங்கள் திரைப்பிடிப்பு உள்ளூர் OCR மற்றும் ஆலோசனை விதிகளுக்காக மட்டும் ScamShield API-க்கு அனுப்பப்படும். அது சேமிக்கப்படாது; வெளிப்புற AI வழங்குநருக்கும் அனுப்பப்படாது. தனிப்பட்ட விவரங்களை முன்பே வெட்டவோ மறைக்கவோ செய்யவும்.",
    imageUploadHint: "5 MiB வரை JPEG, PNG அல்லது WebP படத்தைத் தேர்ந்தெடுக்கவும். மொழிகளுக்கிடையிலான OCR தரம் இன்னும் சரிபார்க்கப்படவில்லை; இதை மட்டும் நம்ப வேண்டாம்.",
    imageSelect: "திரைப்பிடிப்பைத் தேர்ந்தெடுக்கவும்",
    imageSelected: "திரைப்பிடிப்பு தேர்ந்தெடுக்கப்பட்டது. பாதுகாப்பாகப் பகுப்பாய்வு என்பதைத் தேர்ந்தெடுத்த பிறகே அது அனுப்பப்படும்.",
    imageRemove: "தேர்ந்தெடுத்த திரைப்பிடிப்பை அகற்று",
    modeHeadingMessage: "நீங்கள் பெற்ற SMS, WhatsApp அல்லது மின்னஞ்சல் உரையை இங்கே ஒட்டவும்.",
    modeHeadingLink: "சரிபார்க்க வேண்டிய முழு இணைப்பை ஒட்டவும். முதலில் அதைத் திறக்க வேண்டாம்.",
    modeHeadingScreenshot: "செய்தி அல்லது சலுகையின் திரைப்பிடிப்பைப் பதிவேற்றவும்.",
    advisoryNote: "முடிவுகள் ஆலோசனை மட்டுமே; எச்சரிக்கை அறிகுறிகளைக் கண்டறிய உதவும். அவை உத்தரவாதம் அல்ல.",
    helperLinkTitle: "இணைப்பைச் சரிபார்க்கிறீர்களா?",
    helperLinkBody: "முழு இணையதள இணைப்பை ஒட்டி அதன் அமைப்பைச் சரிபார்க்கவும். முதலில் அதைக் கிளிக் செய்ய வேண்டாம்.",
    helperLinkAction: "இணைப்புக்கு மாறவும்",
    helperScreenshotTitle: "திரைப்பிடிப்பு உள்ளதா?",
    helperScreenshotBody: "செய்தி அல்லது சலுகையின் ஒரு படத்தைப் பதிவேற்றவும். முதலில் தனிப்பட்ட விவரங்களை மங்கலாக்கவும் அல்லது வெட்டி அகற்றவும்.",
    helperScreenshotAction: "திரைப்பிடிப்புக்கு மாறவும்",
    imageTooLarge: "இந்தப் படம் 5 MiB வரம்பை விடப் பெரியது. சிறிய படத்தைத் தேர்ந்தெடுக்கவும்.",
    imageInvalid: "இந்தப் படத்தைப் படிக்க முடியவில்லை. சரியான ஒற்றை JPEG, PNG அல்லது WebP படத்தைத் தேர்ந்தெடுக்கவும்.",
    imageRateLimited: "பல படச் சரிபார்ப்புகள் கோரப்பட்டுள்ளன. ஒரு நிமிடம் காத்திருந்து மீண்டும் முயற்சிக்கவும்.",
    imageBusy: "திரைப்பிடிப்பு பகுப்பாய்வு இப்போது கிடைக்கவில்லை. முடிவு உருவாக்கப்படவில்லை; பின்னர் மீண்டும் முயற்சிக்கவும்.",
    ocrUnavailable: "இந்தச் சேவையகத்தில் உள்ளூர் OCR அமைக்கப்படவில்லை. திரைப்பிடிப்பு உரை ஆய்வு செய்யப்படவில்லை.",
    ocrUnsupported: "தேர்ந்தெடுத்த மொழிக்கான தரவு சேவையகத்தில் இல்லை. திரைப்பிடிப்பு உரை ஆய்வு செய்யப்படவில்லை.",
    ocrUnreadable: "படிக்கக்கூடிய உரை எதுவும் எடுக்கப்படவில்லை. இது தெளிவற்ற முடிவு; குறைந்த அபாய முடிவு அல்ல.",
    ocrCompleted: "உரை உள்ளூரில் எடுக்கப்பட்டது. OCR தரம் இன்னும் சரிபார்க்கப்படவில்லை; ஆலோசனை முடிவை கவனமாகப் பார்க்கவும்.",
    aiConsentLabel: "விருப்ப AI விளக்கத்தையும் கோரவும்",
    aiDisclosure: "தேர்ந்தெடுத்தால், ஆபத்து வகை, கண்டறியப்பட்ட அறிகுறிக் குறியீடுகள் மற்றும் மொழி மட்டும் அமெரிக்காவில் உள்ள Groq-க்கு அனுப்பப்படும்; உங்கள் செய்தி அல்லது URL அனுப்பப்படாது. இந்தக் கணக்கில் Zero Data Retention இயக்கப்படாவிட்டால், நம்பகத்தன்மை அல்லது தவறான பயன்பாட்டைக் கண்காணிக்க Groq உள்ளீடுகளையும் வெளியீடுகளையும் 30 நாட்கள் வரை தற்காலிகமாக வைத்திருக்கலாம். இந்தத் தேர்வு இந்தச் சரிபார்ப்புக்கு மட்டும்.",
    aiExplanationTitle: "விருப்ப AI விளக்கம்",
    aiExplanationNote: "மேலே உள்ள எச்சரிக்கை அறிகுறிகளிலிருந்து AI மாதிரி எழுதியது. இதில் பிழைகள் இருக்கலாம்; இது முடிவை மாற்றாது.",
    loading: "ScamShield ஆலோசனை விதிகள் மூலம் சரிபார்க்கிறது…",
    unavailable: "பகுப்பாய்வு சேவையை அணுக முடியவில்லை; முடிவு உருவாக்கப்படவில்லை. பின்னர் மீண்டும் முயற்சிக்கவும்.",
    invalidUrl: "example.com போன்ற சரியான HTTP அல்லது HTTPS இணைய முகவரியை உள்ளிடவும்.",
    risk: {
      high_risk: "உயர் அபாய அறிகுறிகள் கண்டறியப்பட்டன",
      suspicious: "சந்தேகத்திற்குரிய அறிகுறிகள் கண்டறியப்பட்டன",
      low_risk: "இந்தச் சரிபார்ப்பில் வலுவான எச்சரிக்கை அறிகுறிகள் இல்லை",
      inconclusive: "தெளிவற்ற முடிவு — பொருந்தும் எச்சரிக்கை அறிகுறிகள் இல்லை",
    },
    advisoryDisclaimer: "இந்த விதி அடிப்படையிலான ஆலோசனை முடிவு ஆதாரம் அல்ல. மோசடிகள் இந்தச் சோதனைகளைத் தாண்டிச் செல்லலாம்.",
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
    signalTitles: {
      credential_request: "குறியீடு அல்லது கடவுச்சொல் கோரிக்கை",
      advance_payment_request: "முன்பணம் அல்லது கட்டணம்",
      guaranteed_income: "அசாதாரணமாக அதிகமான அல்லது உத்தரவாதமான வருமானம்",
      urgency_pressure: "அவசரம் அல்லது அழுத்தம்",
      shortened_url: "சுருக்கப்பட்ட இணைப்பு",
      plain_http_url: "HTTPS இல்லாத இணைப்பு",
      punycode_host: "மறைக்கப்பட்ட சர்வதேச டொமைன்",
      ip_literal_host: "எண் IP முகவரிக்கான இணைப்பு",
      url_embedded_credentials: "இணைப்பினுள் உள்நுழைவு விவரங்கள்",
    },
    signalWhy: {
      credential_request: "வங்கிகள், முதலாளிகள் மற்றும் விநியோக நிறுவனங்கள் OTP, PIN அல்லது கடவுச்சொற்களைப் பகிருமாறு கேட்பதில்லை. இந்தக் குறியீடுகளை வைத்திருக்கும் எவரும் உங்கள் கணக்கைக் கைப்பற்றலாம் அல்லது பணம் செலுத்துதலை அங்கீகரிக்கலாம்.",
      advance_payment_request: "முறையான முதலாளிகளும் பரிசு ஏற்பாட்டாளர்களும் வேலை, பொதி அல்லது பரிசைப் பெறுவதற்கு முன் பணம் கேட்பதில்லை. கட்டணத்தைத் தொடர்ந்து அடிக்கடி மேலும் கோரிக்கைகள் வரும்.",
      guaranteed_income: "சிறிய முயற்சிக்கு நம்பமுடியாத சம்பளம் அல்லது உத்தரவாத வருமானம் வேலை மற்றும் முதலீட்டு மோசடிகளில் பொதுவான தூண்டில் ஆகும்.",
      urgency_pressure: "தனியான, அதிகாரப்பூர்வ வழியில் சலுகையைச் சரிபார்க்கும் முன் உங்களை அவசரப்படுத்த குறுகிய காலக்கெடு பயன்படுத்தப்படுகிறது.",
      shortened_url: "சுருக்கப்பட்ட இணைப்பு உண்மையான இணையதள முகவரியை மறைக்கிறது; திறப்பதற்கு முன் அது எங்கு செல்கிறது என்பதை நீங்கள் பார்க்க முடியாது.",
      plain_http_url: "HTTPS இல்லாமல், பக்கத்தில் நீங்கள் உள்ளிடும் தகவல்களைப் பரிமாற்றத்தின்போது படிக்கவோ மாற்றவோ முடியும். அதிகாரப்பூர்வ வங்கி மற்றும் கட்டணத் தளங்கள் HTTPS பயன்படுத்துகின்றன.",
      punycode_host: "குறியாக்கப்பட்ட சர்வதேச எழுத்துகள் போலி முகவரியை பழக்கமான இணையதளம் போலத் தோன்றச் செய்யலாம்.",
      ip_literal_host: "அதிகாரப்பூர்வ நிறுவனங்கள் பொதுவாக எண்களின் வரிசையை அல்ல, பெயருள்ள இணையதள முகவரியைப் பயன்படுத்துகின்றன.",
      url_embedded_credentials: "இணைப்பினுள் உள்நுழைவு விவரங்களைச் சேர்ப்பது அசாதாரணமானது; ஒரு முகவரியை நம்பகமானதாகக் காட்ட அல்லது அது செல்லும் இடத்தை மறைக்க இது பயன்படுத்தப்படலாம்.",
    },
    signalWhatSaid: "செய்தியில் கூறப்பட்டது",
    signalWhyRisky: "இது ஏன் ஆபத்தாக இருக்கலாம்",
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
      ocr_quality_unvalidated: "எல்லா மொழிகளிலும் பட வகைகளிலும் திரைப்பிடிப்பு உரை எடுக்கும் தரம் இன்னும் சரிபார்க்கப்படவில்லை.",
      ocr_text_truncated: "எடுக்கப்பட்ட முதல் 5,000 எழுத்துகள் மட்டும் சரிபார்க்கப்பட்டன.",
      ocr_engine_unavailable: "உள்ளூர் OCR இயங்க முடியாததால் திரைப்பிடிப்பு உரை ஆய்வு செய்யப்படவில்லை.",
      ocr_language_unsupported: "தேர்ந்தெடுத்த மொழிக்கான OCR தரவு இல்லாததால் திரைப்பிடிப்பு உரை ஆய்வு செய்யப்படவில்லை.",
      ocr_no_text_extracted: "OCR-ல் படிக்கக்கூடிய உரை எதுவும் கிடைக்கவில்லை; முடிவு தெளிவற்றது.",
    },
    resultNotStored: "உங்கள் உரை அல்லது URL இந்த முடிவுக்காகச் செயலாக்கப்பட்டது; அது சேமிக்கப்படவில்லை.",
    imageResultNotStored: "உங்கள் திரைப்பிடிப்பும் எடுக்கப்பட்ட உரையும் ScamShield API-யால் செயலாக்கப்பட்டன; அவை சேமிக்கப்படவோ வெளிப்புற AI வழங்குநருக்கு அனுப்பப்படவோ இல்லை.",
    resultWithAi: "உங்கள் உரை அல்லது URL Groq-க்கு அனுப்பப்படாது. விருப்ப விளக்கத்திற்கு ஆபத்து வகை, அறிகுறிக் குறியீடுகள் மற்றும் மொழி மட்டும் பயன்படுத்தப்படும்.",
  },
};
