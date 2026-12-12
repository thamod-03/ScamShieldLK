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
  composerDisabled: string;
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
    composerDisabled: "Questions can't be sent yet because answers are turned off. Use the recovery steps on this page or check a message instead.",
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
    composerDisabled: "පිළිතුරු අක්‍රිය නිසා තවම ප්‍රශ්න යැවිය නොහැක. මෙම පිටුවේ ප්‍රතිසාධන පියවර භාවිත කරන්න, නැතහොත් පණිවිඩයක් පරීක්ෂා කරන්න.",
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
    composerDisabled: "பதில்கள் முடக்கப்பட்டிருப்பதால் இன்னும் கேள்விகளை அனுப்ப முடியாது. இந்தப் பக்கத்திலுள்ள மீட்பு நடவடிக்கைகளைப் பயன்படுத்துங்கள் அல்லது செய்தியைச் சரிபார்க்கவும்.",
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
  },
};
