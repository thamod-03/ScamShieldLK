import type { SecondOpinionAssessment, SecondOpinionIndicator } from "../lib/api/analyses";
import type { Locale } from "../lib/i18n/catalog";

// Sinhala and Tamil copy is an unreviewed draft until the D19 language reviewers sign it off.
export type SecondOpinionCopy = {
  consentLabel: string;
  disclosure: string;
  title: string;
  experimental: string;
  note: string;
  assessment: Record<SecondOpinionAssessment, string>;
  indicatorsTitle: string;
  indicators: Record<SecondOpinionIndicator, string>;
  caution: string;
  unavailable: string;
  retention: string;
};

export const secondOpinionCopy: Record<Locale, SecondOpinionCopy> = {
  en: {
    consentLabel: "If the rules find nothing, ask AI for a second opinion",
    disclosure: "If selected and no warning patterns match, a copy of your message is sent to a third-party AI service provider in the United States after phone numbers, emails, links, codes and long numbers are removed. Names and other details you typed may remain, so remove anything personal first. ScamShield does not store it; the provider may keep it for up to 30 days for reliability or abuse checks. This choice applies to this check only.",
    title: "AI second opinion",
    experimental: "Experimental",
    note: "Written by an AI model from a redacted copy of your message. It can be wrong, has not been tested on Sinhala or Tamil messages, and does not change the result above.",
    assessment: {
      possible_scam_signs: "The AI noticed possible scam signs",
      no_clear_signs: "The AI did not notice clear scam signs. This does not mean the message is safe.",
      unsure: "The AI could not tell either way",
    },
    indicatorsTitle: "Signs the AI pointed to",
    indicators: {
      impersonation: "Pretends to be a known person, company or official body",
      unexpected_prize_or_refund: "Unexpected prize, gift or refund",
      payment_or_fee_request: "Asks for money or a fee",
      personal_details_request: "Asks for personal or account details",
      urgency_or_threat: "Rushes you or makes threats",
      too_good_to_be_true: "Offer seems too good to be true",
      link_or_app_install: "Asks you to open a link or install an app",
      move_to_private_chat: "Asks you to move to another app or private chat",
      emotional_pressure: "Uses emotion, fear or sympathy to push you",
      secrecy_request: "Asks you to keep it secret",
    },
    caution: "Do not reply, pay or share details until you have checked through a phone number or website you already know is official.",
    unavailable: "An AI second opinion was requested but is not available right now. The rules-only result above still applies.",
    retention: "A redacted copy of your message was sent to the AI service provider for the optional second opinion. ScamShield did not store it.",
  },
  si: {
    consentLabel: "නීතිවලට කිසිවක් හමු නොවුණොත්, AI ගෙන් දෙවන මතයක් ඉල්ලන්න",
    disclosure: "තෝරාගෙන කිසිදු අනතුරු ඇඟවීමේ රටාවක් නොගැළපුණහොත්, දුරකථන අංක, ඊමේල්, සබැඳි, කේත සහ දිගු අංක ඉවත් කළ පසු ඔබේ පණිවිඩයේ පිටපතක් එක්සත් ජනපදයේ තෙවන පාර්ශ්ව AI සේවා සපයන්නෙකු වෙත යවනු ලැබේ. ඔබ ටයිප් කළ නම් සහ වෙනත් විස්තර ඉතිරි විය හැකි බැවින්, පෞද්ගලික දේ පළමුව ඉවත් කරන්න. ScamShield එය ගබඩා නොකරයි; විශ්වසනීයත්වය හෝ අනිසි භාවිත පරීක්ෂාව සඳහා සපයන්නා දින 30ක් දක්වා එය තබා ගත හැක. මෙම තේරීම මෙම පරීක්ෂාවට පමණි.",
    title: "AI දෙවන මතය",
    experimental: "පර්යේෂණාත්මක",
    note: "ඔබේ පණිවිඩයේ සංස්කරණය කළ පිටපතකින් AI ආකෘතියක් ලියූ මතයකි. එය වැරදි විය හැකි අතර, සිංහල හෝ දෙමළ පණිවිඩ මත තවම පරීක්ෂා කර නැත. එය ඉහත ප්‍රතිඵලය වෙනස් නොකරයි.",
    assessment: {
      possible_scam_signs: "AI හට වංචාවක විය හැකි ලකුණු පෙනුණි",
      no_clear_signs: "AI හට පැහැදිලි වංචා ලකුණු නොපෙනුණි. මෙයින් පණිවිඩය ආරක්ෂිත බව අදහස් නොවේ.",
      unsure: "AI හට කිසිදු පැත්තකට තීරණය කළ නොහැකි විය",
    },
    indicatorsTitle: "AI පෙන්වා දුන් ලකුණු",
    indicators: {
      impersonation: "දන්නා පුද්ගලයෙකු, සමාගමක් හෝ නිල ආයතනයක් ලෙස පෙනී සිටී",
      unexpected_prize_or_refund: "අනපේක්ෂිත ත්‍යාගයක්, තෑග්ගක් හෝ මුදල් ආපසු ගෙවීමක්",
      payment_or_fee_request: "මුදල් හෝ ගාස්තුවක් ඉල්ලයි",
      personal_details_request: "පෞද්ගලික හෝ ගිණුම් විස්තර ඉල්ලයි",
      urgency_or_threat: "ඉක්මන් කරයි හෝ තර්ජනය කරයි",
      too_good_to_be_true: "විශ්වාස කළ නොහැකි තරම් හොඳ දීමනාවක්",
      link_or_app_install: "සබැඳියක් විවෘත කිරීමට හෝ යෙදුමක් ස්ථාපනය කිරීමට ඉල්ලයි",
      move_to_private_chat: "වෙනත් යෙදුමකට හෝ පෞද්ගලික කතාබහකට යාමට ඉල්ලයි",
      emotional_pressure: "හැඟීම්, බිය හෝ අනුකම්පාව භාවිතයෙන් බලපෑම් කරයි",
      secrecy_request: "රහසිගතව තබා ගැනීමට ඉල්ලයි",
    },
    caution: "ඔබ දැනටමත් නිල බව දන්නා දුරකථන අංකයක් හෝ වෙබ් අඩවියක් හරහා පරීක්ෂා කරන තුරු පිළිතුරු දීම, මුදල් ගෙවීම හෝ විස්තර බෙදා ගැනීම නොකරන්න.",
    unavailable: "AI දෙවන මතයක් ඉල්ලූ නමුත් දැනට ලබාගත නොහැක. ඉහත නීති පමණක් මත වූ ප්‍රතිඵලය තවමත් අදාළ වේ.",
    retention: "විකල්ප දෙවන මතය සඳහා ඔබේ පණිවිඩයේ සංස්කරණය කළ පිටපතක් AI සේවා සපයන්නා වෙත යවන ලදී. ScamShield එය ගබඩා කළේ නැත.",
  },
  ta: {
    consentLabel: "விதிகள் எதையும் கண்டறியாவிட்டால், AI-யிடம் இரண்டாவது கருத்தைக் கேட்கவும்",
    disclosure: "தேர்ந்தெடுத்து எந்த எச்சரிக்கை வடிவமும் பொருந்தாவிட்டால், தொலைபேசி எண்கள், மின்னஞ்சல்கள், இணைப்புகள், குறியீடுகள் மற்றும் நீண்ட எண்கள் நீக்கப்பட்ட பின் உங்கள் செய்தியின் நகல் அமெரிக்காவில் உள்ள மூன்றாம் தரப்பு AI சேவை வழங்குநருக்கு அனுப்பப்படும். நீங்கள் தட்டச்சு செய்த பெயர்களும் பிற விவரங்களும் இருக்கக்கூடும், எனவே தனிப்பட்டவற்றை முதலில் நீக்கவும். ScamShield அதைச் சேமிக்காது; நம்பகத்தன்மை அல்லது தவறான பயன்பாட்டுச் சோதனைகளுக்காக வழங்குநர் 30 நாட்கள் வரை வைத்திருக்கலாம். இந்தத் தேர்வு இந்தச் சரிபார்ப்புக்கு மட்டும்.",
    title: "AI இரண்டாவது கருத்து",
    experimental: "சோதனை நிலை",
    note: "உங்கள் செய்தியின் திருத்தப்பட்ட நகலிலிருந்து AI மாதிரி எழுதியது. இது தவறாக இருக்கலாம், சிங்களம் அல்லது தமிழ்ச் செய்திகளில் இன்னும் சோதிக்கப்படவில்லை, மேலும் மேலே உள்ள முடிவை மாற்றாது.",
    assessment: {
      possible_scam_signs: "AI சாத்தியமான மோசடி அறிகுறிகளைக் கவனித்தது",
      no_clear_signs: "AI தெளிவான மோசடி அறிகுறிகளைக் கவனிக்கவில்லை. இதனால் செய்தி பாதுகாப்பானது என்று பொருளல்ல.",
      unsure: "AI-ஆல் எந்தப் பக்கமும் தீர்மானிக்க முடியவில்லை",
    },
    indicatorsTitle: "AI சுட்டிக்காட்டிய அறிகுறிகள்",
    indicators: {
      impersonation: "தெரிந்த நபர், நிறுவனம் அல்லது அதிகாரப்பூர்வ அமைப்பாக நடிக்கிறது",
      unexpected_prize_or_refund: "எதிர்பாராத பரிசு, அன்பளிப்பு அல்லது பணத்திருப்பம்",
      payment_or_fee_request: "பணம் அல்லது கட்டணம் கேட்கிறது",
      personal_details_request: "தனிப்பட்ட அல்லது கணக்கு விவரங்களைக் கேட்கிறது",
      urgency_or_threat: "அவசரப்படுத்துகிறது அல்லது அச்சுறுத்துகிறது",
      too_good_to_be_true: "நம்ப முடியாத அளவுக்கு நல்ல சலுகை",
      link_or_app_install: "இணைப்பைத் திறக்க அல்லது செயலியை நிறுவக் கேட்கிறது",
      move_to_private_chat: "வேறு செயலி அல்லது தனிப்பட்ட உரையாடலுக்கு மாறக் கேட்கிறது",
      emotional_pressure: "உணர்ச்சி, பயம் அல்லது அனுதாபத்தால் அழுத்தம் கொடுக்கிறது",
      secrecy_request: "இரகசியமாக வைத்திருக்கக் கேட்கிறது",
    },
    caution: "அதிகாரப்பூர்வமானது என்று ஏற்கனவே தெரிந்த தொலைபேசி எண் அல்லது இணையதளம் மூலம் சரிபார்க்கும் வரை பதிலளிக்கவோ, பணம் செலுத்தவோ, விவரங்களைப் பகிரவோ வேண்டாம்.",
    unavailable: "AI இரண்டாவது கருத்து கோரப்பட்டது, ஆனால் இப்போது கிடைக்கவில்லை. மேலே உள்ள விதிகள் மட்டும் அடிப்படையிலான முடிவு தொடர்ந்து பொருந்தும்.",
    retention: "விருப்ப இரண்டாவது கருத்துக்காக உங்கள் செய்தியின் திருத்தப்பட்ட நகல் AI சேவை வழங்குநருக்கு அனுப்பப்பட்டது. ScamShield அதைச் சேமிக்கவில்லை.",
  },
};
