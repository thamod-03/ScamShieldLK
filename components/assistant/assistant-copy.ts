import type { UrgentIntent } from "../../lib/api/assistant";
import type { Locale } from "../../lib/i18n/catalog";

type Channel = { name: string; hint: string };

export type AssistantPageCopy = {
  eyebrow: string;
  title: string;
  intro: string;
  checking: string;
  reviewStatus: string;
  offlineStatus: string;
  offline: string;
  detail: string;
  composerOff: string;
  checkUrgent: string;
  urgentChecking: string;
  urgentPrivacy: string;
  urgentSuggestions: string[];
  urgentHeading: string;
  urgentBadge: string;
  urgentIntro: string;
  urgentNote: string;
  urgentTemplates: Record<UrgentIntent, { title: string; steps: string[] }>;
  notUrgentOff: string;
  urgentCheckError: string;
  conversationLabel: string;
  yourQuestion: string;
  assistantName: string;
  generalGuidance: string;
  reviewedPrefix: string;
  sourceExcerpts: string;
  opensNewTab: string;
  composerLabel: string;
  suggestionsLabel: string;
  suggestions: string[];
  placeholder: string;
  send: string;
  reminder: string;
  recoveryTitle: string;
  recoveryIntro: string;
  recoverySteps: string[];
  channelsTitle: string;
  channelsIntro: string;
  channels: Channel[];
  checkMessage: string;
  pastedTitle: string;
  pastedBody: string;
  pastedAction: string;
};

// Official channels are named generically: phone numbers and links stay out until FX-06
// verifies them from each organization's own official source.
export const assistantPageCopy: Record<Locale, AssistantPageCopy> = {
  en: {
    eyebrow: "Civic safety guidance",
    title: "Safety Assistant",
    intro: "Ask about suspicious calls, messages or offers. This is general safety guidance only. It does not replace your bank, the police or Sri Lanka CERT.",
    checking: "Checking assistant availability…",
    reviewStatus: "Source review in progress",
    offlineStatus: "Assistant status unavailable",
    offline: "Assistant availability could not be checked. No answers are available right now.",
    detail: "Answers stay turned off until reviewed sources and the answer service are ready. The recovery steps on this page are always available.",
    composerOff: "General answers are turned off for now. If you already shared details, paid, or let someone into your phone or computer, describe what happened and you'll see steps to take straight away.",
    checkUrgent: "See what to do",
    urgentChecking: "Checking your question…",
    urgentPrivacy: "Your question is checked with fixed rules on ScamShield's server. It isn't sent to an AI provider or stored.",
    urgentSuggestions: [
      "I already shared my OTP. What should I do now?",
      "I paid a fee to claim a prize.",
      "A caller made me install AnyDesk.",
    ],
    urgentHeading: "Take these steps now",
    urgentBadge: "Fixed safety steps",
    urgentIntro: "You're not to blame. Acting quickly can limit the harm.",
    urgentNote: "These are fixed safety steps prepared by ScamShield LK, not an AI-generated answer. They can't guarantee that money will be recovered. Find official contact details using the channels listed on this page.",
    urgentTemplates: {
      credentials_shared: {
        title: "You shared a code, PIN or password",
        steps: [
          "Call your bank now using the number on the back of your card or in its official app. Tell them which details you shared and ask them to block your card or online banking.",
          "Change the password or PIN you shared, using the official app or website. Change it anywhere else you used the same one.",
          "Stop replying to the person who asked. If someone calls back saying they are from the bank, hang up and call the bank yourself.",
          "Check your recent transactions and keep screenshots of the messages.",
        ],
      },
      remote_access_given: {
        title: "You let someone into your phone or computer",
        steps: [
          "Disconnect the device from the internet now: turn off Wi-Fi and mobile data.",
          "Close and uninstall any app the caller asked you to install, such as a screen-sharing app.",
          "From a different device you trust, contact your bank using its official number and change your banking and email passwords.",
          "If you are not sure the device is safe, ask a trusted technician to check it before you use banking apps on it again.",
        ],
      },
      money_sent: {
        title: "You sent money or paid a fee",
        steps: [
          "Contact your bank or payment provider now using its official number. Give them the transaction reference and ask whether the payment can be stopped or disputed.",
          "Do not send any more money, even if you are promised a refund, a prize or the release of your first payment.",
          "Be careful of anyone who offers to get your money back for a fee. That is a common second scam.",
          "Keep receipts, transaction references and messages, and report what happened through the official channels on this page.",
        ],
      },
    },
    notUrgentOff: "We couldn't tell that this is an urgent situation, and general answers are turned off for now. If you shared details or paid, follow the steps under \"Already shared details or paid?\" on this page.",
    urgentCheckError: "We couldn't check your question right now. If you already shared details or paid, follow the recovery steps on this page.",
    conversationLabel: "Your question and answer",
    yourQuestion: "Your question",
    assistantName: "ScamShield Assistant",
    generalGuidance: "General safety guidance",
    reviewedPrefix: "Reviewed:",
    sourceExcerpts: "Show the source excerpts used",
    opensNewTab: "opens in a new tab",
    composerLabel: "Ask a safety question",
    suggestionsLabel: "Try a question",
    suggestions: [
      "How do I check if a bank SMS is real?",
      "I clicked a suspicious link. What should I do now?",
      "Someone asked for my mobile wallet PIN. What should I do?",
    ],
    placeholder: "Describe what happened without OTPs, passwords, PINs or card numbers.",
    send: "Send",
    reminder: "Never paste OTPs, passwords or PINs. Guidance is advisory and does not replace your bank, the police or Sri Lanka CERT.",
    recoveryTitle: "Already shared details or paid?",
    recoveryIntro: "Take these general steps as soon as you can. You are not to blame, and they cannot guarantee that money will be recovered.",
    recoverySteps: [
      "Stop replying to the suspicious person. Do not send more money or share any codes.",
      "Contact your bank using its official app or the number printed on your card. Ask how to secure the affected account or card and review recent transactions.",
      "If you shared a password, change it through the official website or app. Change it anywhere else you reused it.",
      "Keep transaction references, screenshots and messages. You may need them when you report what happened.",
    ],
    channelsTitle: "Official reporting and support channels",
    channelsIntro: "Find contact details on each organization's own website or app, never in the suspicious message.",
    channels: [
      { name: "Your bank's official fraud line", hint: "See the back of your card or the bank's official app." },
      { name: "Sri Lanka CERT", hint: "Use the reporting option on its official website." },
      { name: "Sri Lanka Police cyber crime unit", hint: "Use the official police reporting channel." },
    ],
    checkMessage: "Check a message instead",
    pastedTitle: "This looks like a message you received",
    pastedBody: "The assistant answers questions about what to do. To check a message itself for warning signs, use the message checker. Your text will be filled in for you.",
    pastedAction: "Check this message",
  },
  si: {
    eyebrow: "පුරවැසි ආරක්ෂණ මඟ පෙන්වීම",
    title: "ආරක්ෂක සහකාරයා",
    intro: "සැක සහිත ඇමතුම්, පණිවිඩ හෝ දීමනා ගැන අසන්න. මෙය සාමාන්‍ය ආරක්ෂණ මඟ පෙන්වීමක් පමණි. එය ඔබේ බැංකුව, පොලිසිය හෝ Sri Lanka CERT වෙනුවට නොවේ.",
    checking: "සහකාරයාගේ තත්ත්වය පරීක්ෂා කරමින්…",
    reviewStatus: "මූලාශ්‍ර සමාලෝචනය වෙමින් පවතී",
    offlineStatus: "සහකාරයාගේ තත්ත්වය පරීක්ෂා කළ නොහැක",
    offline: "සහකාරයාගේ තත්ත්වය පරීක්ෂා කළ නොහැකි විය. මේ අවස්ථාවේ පිළිතුරු ලබාගත නොහැක.",
    detail: "සමාලෝචනය කළ මූලාශ්‍ර සහ පිළිතුරු සේවාව සූදානම් වන තුරු පිළිතුරු අක්‍රියව පවතී. මෙම පිටුවේ ප්‍රතිසාධන පියවර සැමවිටම ලබාගත හැකිය.",
    composerOff: "සාමාන්‍ය පිළිතුරු දැනට අක්‍රියයි. ඔබ දැනටමත් විස්තර බෙදාගත්තා නම්, මුදල් ගෙව්වා නම් හෝ කෙනෙකුට ඔබේ දුරකථනයට හෝ පරිගණකයට ඇතුළු වීමට ඉඩ දුන්නා නම්, සිදු වූ දේ ලියන්න. වහාම ගත යුතු පියවර පෙන්වනු ඇත.",
    checkUrgent: "කළ යුතු දේ බලන්න",
    urgentChecking: "ඔබේ ප්‍රශ්නය පරීක්ෂා කරමින්…",
    urgentPrivacy: "ඔබේ ප්‍රශ්නය ScamShield සේවාදායකයේ ස්ථාවර නීති මගින් පමණක් පරීක්ෂා කෙරේ. එය AI සේවාවකට යවන්නේවත් ගබඩා කරන්නේවත් නැත.",
    urgentSuggestions: [
      "මම OTP එක දුන්නා. දැන් මොකද කරන්න ඕනේ?",
      "ත්‍යාගයක් ලබාගන්න මම ගාස්තුව ගෙව්වා.",
      "ඇමතූ කෙනා කියපු නිසා මම ඇප් එක ඉන්ස්ටෝල් කළා.",
    ],
    urgentHeading: "දැන්ම මෙම පියවර ගන්න",
    urgentBadge: "ස්ථාවර ආරක්ෂණ පියවර",
    urgentIntro: "මෙය ඔබේ වරදක් නොවේ. ඉක්මනින් ක්‍රියා කිරීමෙන් හානිය අඩු කරගත හැකිය.",
    urgentNote: "මේවා ScamShield LK සකස් කළ ස්ථාවර ආරක්ෂණ පියවර මිස AI මගින් ජනනය කළ පිළිතුරක් නොවේ. මුදල් ආපසු ලැබීම සහතික කළ නොහැක. නිල සම්බන්ධතා විස්තර සඳහා මෙම පිටුවේ නිල මාර්ග ලැයිස්තුව බලන්න.",
    urgentTemplates: {
      credentials_shared: {
        title: "ඔබ කේතයක්, PIN එකක් හෝ මුරපදයක් බෙදාගත්තා",
        steps: [
          "ඔබේ කාඩ්පතේ පිටුපස ඇති අංකය හෝ බැංකුවේ නිල යෙදුම භාවිත කර දැන්ම බැංකුව අමතන්න. ඔබ බෙදාගත් විස්තර මොනවාදැයි කියා, කාඩ්පත හෝ ඔන්ලයින් බැංකු ප්‍රවේශය අවහිර කරන ලෙස ඉල්ලන්න.",
          "නිල යෙදුමෙන් හෝ වෙබ් අඩවියෙන් ඔබ බෙදාගත් මුරපදය හෝ PIN එක වෙනස් කරන්න. එම මුරපදයම භාවිත කළ අනෙක් තැන්වලද එය වෙනස් කරන්න.",
          "ඉල්ලූ පුද්ගලයාට පිළිතුරු දීම නවත්වන්න. කෙනෙක් බැංකුවෙන් යැයි කියමින් නැවත ඇමතුවොත්, ඇමතුම විසන්ධි කර ඔබම බැංකුව අමතන්න.",
          "මෑත ගනුදෙනු පරීක්ෂා කර, පණිවිඩවල තිර රූ තබාගන්න.",
        ],
      },
      remote_access_given: {
        title: "ඔබ කෙනෙකුට ඔබේ දුරකථනයට හෝ පරිගණකයට ඇතුළු වීමට ඉඩ දුන්නා",
        steps: [
          "දැන්ම උපාංගය අන්තර්ජාලයෙන් විසන්ධි කරන්න: Wi-Fi සහ ජංගම දත්ත අක්‍රිය කරන්න.",
          "ඇමතුම්කරු ස්ථාපනය කරන්න කියූ ඕනෑම යෙදුමක්, උදාහරණයක් ලෙස තිරය බෙදාගැනීමේ යෙදුමක්, වසා ඉවත් කරන්න.",
          "ඔබ විශ්වාස කරන වෙනත් උපාංගයකින් බැංකුවේ නිල අංකය භාවිත කර බැංකුව අමතා, ඔබේ බැංකු සහ ඊමේල් මුරපද වෙනස් කරන්න.",
          "උපාංගය ආරක්ෂිතදැයි සැක නම්, නැවත බැංකු යෙදුම් භාවිත කිරීමට පෙර විශ්වාසවන්ත කාර්මිකයෙකු ලවා පරීක්ෂා කරවා ගන්න.",
        ],
      },
      money_sent: {
        title: "ඔබ මුදල් යැව්වා හෝ ගාස්තුවක් ගෙව්වා",
        steps: [
          "ඔබේ බැංකුව හෝ ගෙවීම් සේවාව ඔවුන්ගේ නිල අංකයෙන් දැන්ම අමතන්න. ගනුදෙනු අංකය දී, ගෙවීම නැවැත්විය හෝ විරෝධතා දැක්විය හැකිදැයි අසන්න.",
          "මුදල් ආපසු ලබාදීම, ත්‍යාගයක් හෝ ඔබේ පළමු ගෙවීම නිදහස් කිරීම පොරොන්දු වුවත් තවත් මුදල් යවන්න එපා.",
          "ගාස්තුවකට ඔබේ මුදල් ආපසු ලබාදෙන බව කියන අයගෙන් ප්‍රවේශම් වන්න. එය බොහෝ විට දෙවන වංචාවකි.",
          "රිසිට්පත්, ගනුදෙනු අංක සහ පණිවිඩ තබාගෙන, මෙම පිටුවේ ඇති නිල මාර්ග හරහා සිදු වූ දේ වාර්තා කරන්න.",
        ],
      },
    },
    notUrgentOff: "මෙය හදිසි තත්ත්වයක් බව අපට හඳුනාගත නොහැකි වූ අතර සාමාන්‍ය පිළිතුරු දැනට අක්‍රියයි. ඔබ විස්තර බෙදාගත්තා නම් හෝ ගෙව්වා නම්, මෙම පිටුවේ ප්‍රතිසාධන පියවර අනුගමනය කරන්න.",
    urgentCheckError: "ඔබේ ප්‍රශ්නය මේ මොහොතේ පරීක්ෂා කළ නොහැකි විය. ඔබ දැනටමත් විස්තර බෙදාගත්තා නම් හෝ ගෙව්වා නම්, මෙම පිටුවේ ප්‍රතිසාධන පියවර අනුගමනය කරන්න.",
    conversationLabel: "ඔබේ ප්‍රශ්නය සහ පිළිතුර",
    yourQuestion: "ඔබේ ප්‍රශ්නය",
    assistantName: "ScamShield සහකාරයා",
    generalGuidance: "සාමාන්‍ය ආරක්ෂණ මඟ පෙන්වීම",
    reviewedPrefix: "සමාලෝචිත:",
    sourceExcerpts: "භාවිත කළ මූලාශ්‍ර උපුටා ගැනීම් පෙන්වන්න",
    opensNewTab: "නව ටැබයක විවෘත වේ",
    composerLabel: "ආරක්ෂණ ප්‍රශ්නයක් අසන්න",
    suggestionsLabel: "ප්‍රශ්නයක් උත්සාහ කරන්න",
    suggestions: [
      "බැංකු SMS එකක් සැබෑදැයි පරීක්ෂා කරන්නේ කෙසේද?",
      "මම සැක සහිත සබැඳියක් ක්ලික් කළා. දැන් කුමක් කළ යුතුද?",
      "කෙනෙක් මගේ ජංගම පසුම්බියේ PIN එක ඉල්ලුවා. මම කුමක් කළ යුතුද?",
    ],
    placeholder: "OTP, මුරපද, PIN හෝ කාඩ්පත් අංක නොමැතිව සිදු වූ දේ විස්තර කරන්න.",
    send: "යවන්න",
    reminder: "OTP, මුරපද හෝ PIN කිසිවිටෙක අලවන්න එපා. මඟ පෙන්වීම උපදෙස් පමණක් වන අතර ඔබේ බැංකුව, පොලිසිය හෝ Sri Lanka CERT වෙනුවට නොවේ.",
    recoveryTitle: "දැනටමත් විස්තර බෙදාගෙන හෝ මුදල් ගෙවා තිබේද?",
    recoveryIntro: "හැකි ඉක්මනින් මෙම සාමාන්‍ය පියවර ගන්න. මෙය ඔබේ වරදක් නොවේ. මුදල් ආපසු ලබාගැනීම සහතික කළ නොහැක.",
    recoverySteps: [
      "සැක සහිත පුද්ගලයාට පිළිතුරු දීම නවත්වන්න. තවත් මුදල් හෝ කේත යවන්න එපා.",
      "ඔබේ බැංකුවේ නිල යෙදුම හෝ කාඩ්පතේ මුද්‍රිත අංකය භාවිත කර බැංකුව අමතන්න. අදාළ ගිණුම හෝ කාඩ්පත ආරක්ෂා කර ගනුදෙනු පරීක්ෂා කරන ලෙස ඉල්ලන්න.",
      "මුරපදයක් බෙදාගෙන ඇත්නම් නිල වෙබ් අඩවියෙන් හෝ යෙදුමෙන් එය වෙනස් කරන්න. නැවත භාවිත කළ වෙනත් තැන්වලද වෙනස් කරන්න.",
      "ගනුදෙනු අංක, තිර රූ සහ පණිවිඩ තබාගන්න. සිදු වූ දේ වාර්තා කිරීමේදී ඒවා අවශ්‍ය විය හැකිය.",
    ],
    channelsTitle: "නිල වාර්තා කිරීමේ සහ සහාය මාර්ග",
    channelsIntro: "සම්බන්ධතා විස්තර එක් එක් ආයතනයේ නිල වෙබ් අඩවියෙන් හෝ යෙදුමෙන් සොයන්න; සැක සහිත පණිවිඩයෙන් කිසිවිටෙක නොවේ.",
    channels: [
      { name: "ඔබේ බැංකුවේ නිල වංචා දුරකථන අංකය", hint: "ඔබේ කාඩ්පතේ පිටුපස හෝ බැංකුවේ නිල යෙදුම බලන්න." },
      { name: "Sri Lanka CERT", hint: "එහි නිල වෙබ් අඩවියේ වාර්තා කිරීමේ විකල්පය භාවිත කරන්න." },
      { name: "ශ්‍රී ලංකා පොලිසියේ සයිබර් අපරාධ ඒකකය", hint: "නිල පොලිස් වාර්තා කිරීමේ මාර්ගය භාවිත කරන්න." },
    ],
    checkMessage: "ඒ වෙනුවට පණිවිඩයක් පරීක්ෂා කරන්න",
    pastedTitle: "මෙය ඔබට ලැබුණු පණිවිඩයක් ලෙස පෙනේ",
    pastedBody: "සහායක කළ යුතු දේ පිළිබඳ ප්‍රශ්නවලට පිළිතුරු දෙයි. පණිවිඩයක අනතුරු ඇඟවීම් ලකුණු පරීක්ෂා කිරීමට, පණිවිඩ පරීක්ෂකය භාවිත කරන්න. ඔබේ පෙළ ස්වයංක්‍රීයව ඇතුළත් වේ.",
    pastedAction: "මෙම පණිවිඩය පරීක්ෂා කරන්න",
  },
  ta: {
    eyebrow: "குடிமக்கள் பாதுகாப்பு வழிகாட்டல்",
    title: "பாதுகாப்பு உதவியாளர்",
    intro: "சந்தேகமான அழைப்புகள், செய்திகள் அல்லது சலுகைகள் பற்றி கேளுங்கள். இது பொதுவான பாதுகாப்பு வழிகாட்டல் மட்டுமே. இது உங்கள் வங்கி, காவல்துறை அல்லது Sri Lanka CERT-க்கு மாற்றாகாது.",
    checking: "உதவியாளரின் நிலையைச் சரிபார்க்கிறது…",
    reviewStatus: "ஆதாரங்கள் மதிப்பாய்வில் உள்ளன",
    offlineStatus: "உதவியாளர் நிலை கிடைக்கவில்லை",
    offline: "உதவியாளரின் நிலையைச் சரிபார்க்க முடியவில்லை. தற்போது பதில்கள் கிடைக்காது.",
    detail: "மதிப்பாய்வு செய்யப்பட்ட ஆதாரங்களும் பதில் சேவையும் தயாராகும் வரை பதில்கள் முடக்கப்பட்டிருக்கும். இந்தப் பக்கத்திலுள்ள மீட்பு நடவடிக்கைகள் எப்போதும் கிடைக்கும்.",
    composerOff: "பொதுவான பதில்கள் தற்போது முடக்கப்பட்டுள்ளன. நீங்கள் ஏற்கனவே விவரங்களைப் பகிர்ந்திருந்தால், பணம் செலுத்தியிருந்தால் அல்லது ஒருவரை உங்கள் தொலைபேசி அல்லது கணினியில் நுழைய அனுமதித்திருந்தால், என்ன நடந்தது என்று எழுதுங்கள். உடனடியாக எடுக்க வேண்டிய நடவடிக்கைகள் காட்டப்படும்.",
    checkUrgent: "என்ன செய்வது என்று பார்க்கவும்",
    urgentChecking: "உங்கள் கேள்வியைச் சரிபார்க்கிறது…",
    urgentPrivacy: "உங்கள் கேள்வி ScamShield சேவையகத்தில் நிலையான விதிகளால் மட்டுமே சரிபார்க்கப்படும். அது AI சேவைக்கு அனுப்பப்படுவதோ சேமிக்கப்படுவதோ இல்லை.",
    urgentSuggestions: [
      "நான் OTP-ஐ கொடுத்தேன். இப்போது என்ன செய்வது?",
      "பரிசைப் பெற நான் கட்டணம் செலுத்தினேன்.",
      "அழைத்தவர் சொன்னதால் நான் செயலியை நிறுவினேன்.",
    ],
    urgentHeading: "இந்த நடவடிக்கைகளை இப்போதே எடுங்கள்",
    urgentBadge: "நிலையான பாதுகாப்பு நடவடிக்கைகள்",
    urgentIntro: "இது உங்கள் தவறு அல்ல. விரைவாகச் செயல்படுவது பாதிப்பைக் குறைக்க உதவும்.",
    urgentNote: "இவை ScamShield LK தயாரித்த நிலையான பாதுகாப்பு நடவடிக்கைகள்; AI உருவாக்கிய பதில் அல்ல. பணம் திரும்பக் கிடைக்கும் என உறுதியளிக்க முடியாது. அதிகாரப்பூர்வ தொடர்பு விவரங்களுக்கு இந்தப் பக்கத்திலுள்ள அதிகாரப்பூர்வ வழிகளைப் பாருங்கள்.",
    urgentTemplates: {
      credentials_shared: {
        title: "நீங்கள் குறியீடு, PIN அல்லது கடவுச்சொல்லைப் பகிர்ந்தீர்கள்",
        steps: [
          "உங்கள் அட்டையின் பின்புறமுள்ள எண் அல்லது வங்கியின் அதிகாரப்பூர்வ செயலி மூலம் இப்போதே வங்கியைத் தொடர்புகொள்ளுங்கள். நீங்கள் பகிர்ந்த விவரங்களைக் கூறி, அட்டை அல்லது இணைய வங்கி அணுகலைத் தடுக்கச் சொல்லுங்கள்.",
          "அதிகாரப்பூர்வ செயலி அல்லது இணையதளம் மூலம் நீங்கள் பகிர்ந்த கடவுச்சொல் அல்லது PIN-ஐ மாற்றுங்கள். அதையே பயன்படுத்திய மற்ற இடங்களிலும் மாற்றுங்கள்.",
          "கேட்ட நபருக்குப் பதிலளிப்பதை நிறுத்துங்கள். வங்கியிலிருந்து என்று கூறி யாராவது மீண்டும் அழைத்தால், அழைப்பைத் துண்டித்து நீங்களே வங்கியை அழையுங்கள்.",
          "அண்மைய பரிவர்த்தனைகளைச் சரிபார்த்து, செய்திகளின் திரைப்பிடிப்புகளை வைத்திருங்கள்.",
        ],
      },
      remote_access_given: {
        title: "உங்கள் தொலைபேசி அல்லது கணினியில் ஒருவரை நுழைய அனுமதித்தீர்கள்",
        steps: [
          "இப்போதே சாதனத்தை இணையத்திலிருந்து துண்டியுங்கள்: Wi-Fi மற்றும் மொபைல் டேட்டாவை அணையுங்கள்.",
          "அழைத்தவர் நிறுவச் சொன்ன எந்தச் செயலியையும், உதாரணமாக திரைப் பகிர்வு செயலியை, மூடி நீக்குங்கள்.",
          "நீங்கள் நம்பும் வேறொரு சாதனத்திலிருந்து வங்கியின் அதிகாரப்பூர்வ எண் மூலம் வங்கியைத் தொடர்புகொண்டு, உங்கள் வங்கி மற்றும் மின்னஞ்சல் கடவுச்சொற்களை மாற்றுங்கள்.",
          "சாதனம் பாதுகாப்பானதா என்று உறுதியில்லையெனில், மீண்டும் வங்கிச் செயலிகளைப் பயன்படுத்தும் முன் நம்பகமான தொழில்நுட்பவியலாளரிடம் சரிபார்க்கச் சொல்லுங்கள்.",
        ],
      },
      money_sent: {
        title: "நீங்கள் பணம் அனுப்பினீர்கள் அல்லது கட்டணம் செலுத்தினீர்கள்",
        steps: [
          "உங்கள் வங்கி அல்லது கட்டணச் சேவையை அதன் அதிகாரப்பூர்வ எண் மூலம் இப்போதே தொடர்புகொள்ளுங்கள். பரிவர்த்தனைக் குறிப்பைக் கொடுத்து, கட்டணத்தை நிறுத்தவோ மறுப்புத் தெரிவிக்கவோ முடியுமா என்று கேளுங்கள்.",
          "பணம் திரும்பத் தருவதாக, பரிசு தருவதாக அல்லது உங்கள் முதல் கட்டணத்தை விடுவிப்பதாக உறுதியளித்தாலும் மேலும் பணம் அனுப்ப வேண்டாம்.",
          "கட்டணத்திற்கு உங்கள் பணத்தை மீட்டுத் தருவதாகச் சொல்பவர்களிடம் கவனமாக இருங்கள். அது பொதுவான இரண்டாவது மோசடி.",
          "ரசீதுகள், பரிவர்த்தனைக் குறிப்புகள் மற்றும் செய்திகளை வைத்திருந்து, இந்தப் பக்கத்திலுள்ள அதிகாரப்பூர்வ வழிகள் மூலம் நடந்ததைப் புகாரளியுங்கள்.",
        ],
      },
    },
    notUrgentOff: "இது அவசர நிலை என்று எங்களால் கண்டறிய முடியவில்லை, மேலும் பொதுவான பதில்கள் தற்போது முடக்கப்பட்டுள்ளன. நீங்கள் விவரங்களைப் பகிர்ந்திருந்தால் அல்லது பணம் செலுத்தியிருந்தால், இந்தப் பக்கத்திலுள்ள மீட்பு நடவடிக்கைகளைப் பின்பற்றுங்கள்.",
    urgentCheckError: "உங்கள் கேள்வியை இப்போது சரிபார்க்க முடியவில்லை. நீங்கள் ஏற்கனவே விவரங்களைப் பகிர்ந்திருந்தால் அல்லது பணம் செலுத்தியிருந்தால், இந்தப் பக்கத்திலுள்ள மீட்பு நடவடிக்கைகளைப் பின்பற்றுங்கள்.",
    conversationLabel: "உங்கள் கேள்வியும் பதிலும்",
    yourQuestion: "உங்கள் கேள்வி",
    assistantName: "ScamShield உதவியாளர்",
    generalGuidance: "பொதுவான பாதுகாப்பு வழிகாட்டல்",
    reviewedPrefix: "மதிப்பாய்வு செய்யப்பட்டது:",
    sourceExcerpts: "பயன்படுத்திய ஆதாரப் பகுதிகளைக் காட்டு",
    opensNewTab: "புதிய தாவலில் திறக்கும்",
    composerLabel: "பாதுகாப்புக் கேள்வியைக் கேளுங்கள்",
    suggestionsLabel: "ஒரு கேள்வியை முயற்சிக்கவும்",
    suggestions: [
      "வங்கி SMS உண்மையானதா என்பதை எப்படிச் சரிபார்ப்பது?",
      "நான் சந்தேகமான இணைப்பைக் கிளிக் செய்தேன். இப்போது என்ன செய்வது?",
      "ஒருவர் எனது மொபைல் வாலட் PIN-ஐக் கேட்டார். நான் என்ன செய்ய வேண்டும்?",
    ],
    placeholder: "OTP, கடவுச்சொல், PIN அல்லது அட்டை எண்கள் இல்லாமல் என்ன நடந்தது என்பதை விவரிக்கவும்.",
    send: "அனுப்பு",
    reminder: "OTP, கடவுச்சொற்கள் அல்லது PIN-ஐ ஒருபோதும் ஒட்ட வேண்டாம். வழிகாட்டல் ஆலோசனை மட்டுமே; உங்கள் வங்கி, காவல்துறை அல்லது Sri Lanka CERT-க்கு மாற்றாகாது.",
    recoveryTitle: "ஏற்கனவே விவரங்களைப் பகிர்ந்தீர்களா அல்லது பணம் செலுத்தினீர்களா?",
    recoveryIntro: "முடிந்தவரை விரைவாக இந்தப் பொதுவான நடவடிக்கைகளை எடுக்கவும். இது உங்கள் தவறு அல்ல; பணம் திரும்பக் கிடைக்கும் என இவை உறுதி செய்யாது.",
    recoverySteps: [
      "சந்தேகமான நபருடன் தொடர்பை நிறுத்துங்கள். மேலும் பணம் அனுப்பவோ குறியீடுகளைப் பகிரவோ வேண்டாம்.",
      "உங்கள் வங்கியின் அதிகாரப்பூர்வ செயலி அல்லது அட்டையில் அச்சிடப்பட்ட எண்ணைப் பயன்படுத்தி வங்கியைத் தொடர்புகொள்ளுங்கள். பாதிக்கப்பட்ட கணக்கு அல்லது அட்டையைப் பாதுகாத்து அண்மைய பரிவர்த்தனைகளைப் பார்க்கச் சொல்லுங்கள்.",
      "கடவுச்சொல்லைப் பகிர்ந்திருந்தால், அதிகாரப்பூர்வ இணையதளம் அல்லது செயலி மூலம் அதை மாற்றுங்கள். அதே கடவுச்சொல்லைப் பயன்படுத்திய மற்ற இடங்களிலும் மாற்றுங்கள்.",
      "பரிவர்த்தனை குறிப்புகள், திரைப்பிடிப்புகள் மற்றும் செய்திகளை வைத்திருங்கள். நடந்ததைப் புகாரளிக்கும்போது அவை தேவைப்படலாம்.",
    ],
    channelsTitle: "அதிகாரப்பூர்வ புகாரளிப்பு மற்றும் ஆதரவு வழிகள்",
    channelsIntro: "தொடர்பு விவரங்களை ஒவ்வொரு நிறுவனத்தின் அதிகாரப்பூர்வ இணையதளம் அல்லது செயலியில் தேடுங்கள்; சந்தேகமான செய்தியில் ஒருபோதும் அல்ல.",
    channels: [
      { name: "உங்கள் வங்கியின் அதிகாரப்பூர்வ மோசடி தொலைபேசி இலக்கம்", hint: "உங்கள் அட்டையின் பின்புறம் அல்லது வங்கியின் அதிகாரப்பூர்வ செயலியைப் பாருங்கள்." },
      { name: "Sri Lanka CERT", hint: "அதன் அதிகாரப்பூர்வ இணையதளத்திலுள்ள புகாரளிப்பு வசதியைப் பயன்படுத்துங்கள்." },
      { name: "இலங்கை பொலிஸ் இணையக் குற்றப் பிரிவு", hint: "அதிகாரப்பூர்வ பொலிஸ் புகாரளிப்பு வழியைப் பயன்படுத்துங்கள்." },
    ],
    checkMessage: "அதற்குப் பதிலாக செய்தியைச் சரிபார்க்கவும்",
    pastedTitle: "இது நீங்கள் பெற்ற செய்தியாகத் தெரிகிறது",
    pastedBody: "உதவியாளர் என்ன செய்வது என்ற கேள்விகளுக்குப் பதிலளிக்கிறது. ஒரு செய்தியில் எச்சரிக்கை அறிகுறிகளைச் சரிபார்க்க, செய்தி சரிபார்ப்பைப் பயன்படுத்தவும். உங்கள் உரை தானாக நிரப்பப்படும்.",
    pastedAction: "இந்தச் செய்தியைச் சரிபார்க்கவும்",
  },
};
