import type { Locale } from "../lib/i18n/catalog";

/** Quiz question and completion screens (UI-10). Sinhala and Tamil are draft. */
export type QuizScreenCopy = {
  questionOf: string;
  chooseOne: string;
  completeBadge: string;
  completedHeading: string;
  encouragement: string;
  percentSummary: string;
  badgeLabel: string;
  badgeName: string;
  badgeNote: string;
  progressLabel: string;
  progressNote: string;
  correctTitle: string;
  correctEmpty: string;
  missedTitle: string;
  missedIntro: string;
  correctAnswer: string;
  missedReassure: string;
  tip: string;
  nextStepTitle: string;
  allDoneTitle: string;
  allDoneBody: string;
  retry: string;
  continueNext: string;
  browseLessons: string;
  disclaimer: string;
  checkMessage: string;
};

export const quizScreenCopy: Record<Locale, QuizScreenCopy> = {
  en: {
    questionOf: "Question {current} of {total}",
    chooseOne: "Choose one answer to continue.",
    completeBadge: "Quiz complete",
    completedHeading: "Well done — you completed the quiz for “{lesson}”",
    encouragement: "Every practice scenario helps you spot warning signs faster in real life.",
    percentSummary: "{score} out of {total} answers correct",
    badgeLabel: "Practice badge",
    badgeName: "{category} spotter",
    badgeNote: "Shown on this screen only. It is not saved or shared.",
    progressLabel: "Lessons completed on this device",
    progressNote: "Your learning progress is saved privately on this device: {done} of {total} lessons completed.",
    correctTitle: "Answered correctly",
    correctEmpty: "None this time. That is fine — the explanations below are the most useful part.",
    missedTitle: "Worth another look",
    missedIntro: "These are easy to miss. Here is what to remember.",
    correctAnswer: "A safer answer:",
    missedReassure: "No worries — practising like this is exactly how these signs become easier to spot.",
    tip: "Tip: when in doubt, pause and verify through an official app, website or phone number you find yourself.",
    nextStepTitle: "Recommended next step",
    allDoneTitle: "You have completed every lesson",
    allDoneBody: "Review any lesson again whenever you like, or check a real message you are unsure about.",
    retry: "Retry this quiz",
    continueNext: "Continue to next lesson",
    browseLessons: "Back to all lessons",
    disclaimer: "Educational purposes only: quiz results help build awareness and do not guarantee that you will recognise every real scam. If you are unsure about a real message, use the message checker or contact the organisation through its official channel.",
    checkMessage: "Check a message",
  },
  si: {
    questionOf: "ප්‍රශ්නය {total}න් {current}",
    chooseOne: "ඉදිරියට යාමට එක් පිළිතුරක් තෝරන්න.",
    completeBadge: "ප්‍රශ්නාවලිය සම්පූර්ණයි",
    completedHeading: "ඉතා හොඳයි — ඔබ “{lesson}” සඳහා ප්‍රශ්නාවලිය සම්පූර්ණ කළා",
    encouragement: "සෑම පුහුණු අවස්ථාවක්ම සැබෑ ජීවිතයේදී අනතුරු ලකුණු ඉක්මනින් හඳුනා ගැනීමට උපකාරී වේ.",
    percentSummary: "පිළිතුරු {total}න් {score}ක් නිවැරදියි",
    badgeLabel: "පුහුණු ලාංඡනය",
    badgeName: "{category} හඳුනාගන්නා",
    badgeNote: "මෙම තිරයේ පමණක් පෙන්වයි. එය සුරැකෙන්නේ හෝ බෙදා ගැනෙන්නේ නැත.",
    progressLabel: "මෙම උපාංගයේ සම්පූර්ණ කළ පාඩම්",
    progressNote: "ඔබේ ඉගෙනුම් ප්‍රගතිය මෙම උපාංගයේ පුද්ගලිකව සුරැකේ: පාඩම් {total}න් {done}ක් සම්පූර්ණයි.",
    correctTitle: "නිවැරදිව පිළිතුරු දුන්",
    correctEmpty: "මෙවර කිසිවක් නැත. කමක් නැත — පහත පැහැදිලි කිරීම් වඩාත්ම ප්‍රයෝජනවත් කොටසයි.",
    missedTitle: "නැවත බැලීමට වටින",
    missedIntro: "මේවා පහසුවෙන් මඟ හැරේ. මතක තබා ගත යුතු දේ මෙන්න.",
    correctAnswer: "වඩා ආරක්ෂිත පිළිතුර:",
    missedReassure: "කරදර වෙන්න එපා — මෙලෙස පුහුණු වීමෙන් මෙම ලකුණු හඳුනා ගැනීම පහසු වේ.",
    tip: "ඉඟිය: සැකයක් ඇත්නම්, නවතා ඔබම සොයාගත් නිල යෙදුමක්, වෙබ් අඩවියක් හෝ දුරකථන අංකයක් හරහා තහවුරු කරන්න.",
    nextStepTitle: "නිර්දේශිත ඊළඟ පියවර",
    allDoneTitle: "ඔබ සියලු පාඩම් සම්පූර්ණ කර ඇත",
    allDoneBody: "ඕනෑම විටෙක ඕනෑම පාඩමක් නැවත බලන්න, නැතහොත් ඔබට සැක සහිත සැබෑ පණිවිඩයක් පරීක්ෂා කරන්න.",
    retry: "මෙම ප්‍රශ්නාවලිය නැවත කරන්න",
    continueNext: "ඊළඟ පාඩමට යන්න",
    browseLessons: "සියලු පාඩම් වෙත ආපසු",
    disclaimer: "අධ්‍යාපනික අරමුණු සඳහා පමණි: ප්‍රශ්නාවලි ප්‍රතිඵල දැනුවත්භාවය වැඩි කරන නමුත් සෑම සැබෑ වංචාවක්ම හඳුනා ගන්නා බවට සහතික නොවේ. සැබෑ පණිවිඩයක් ගැන සැක නම්, පණිවිඩ පරීක්ෂකය භාවිත කරන්න හෝ ආයතනය එහි නිල මාර්ගයෙන් අමතන්න.",
    checkMessage: "පණිවිඩයක් පරීක්ෂා කරන්න",
  },
  ta: {
    questionOf: "கேள்வி {current} / {total}",
    chooseOne: "தொடர ஒரு பதிலைத் தேர்ந்தெடுக்கவும்.",
    completeBadge: "வினாடி வினா முடிந்தது",
    completedHeading: "அருமை — “{lesson}” வினாடி வினாவை முடித்தீர்கள்",
    encouragement: "ஒவ்வொரு பயிற்சிச் சூழலும் உண்மை வாழ்க்கையில் எச்சரிக்கை அறிகுறிகளை விரைவாகக் கண்டறிய உதவுகிறது.",
    percentSummary: "{total} பதில்களில் {score} சரி",
    badgeLabel: "பயிற்சி அடையாளம்",
    badgeName: "{category} கண்டறிபவர்",
    badgeNote: "இந்தத் திரையில் மட்டுமே காட்டப்படும். இது சேமிக்கப்படவோ பகிரப்படவோ இல்லை.",
    progressLabel: "இந்தச் சாதனத்தில் முடித்த பாடங்கள்",
    progressNote: "உங்கள் கற்றல் முன்னேற்றம் இந்தச் சாதனத்தில் தனிப்பட்ட முறையில் சேமிக்கப்படுகிறது: {total} பாடங்களில் {done} முடிந்தது.",
    correctTitle: "சரியாகப் பதிலளித்தவை",
    correctEmpty: "இம்முறை எதுவும் இல்லை. பரவாயில்லை — கீழே உள்ள விளக்கங்களே மிகவும் பயனுள்ளவை.",
    missedTitle: "மீண்டும் பார்க்கத் தகுந்தவை",
    missedIntro: "இவற்றைத் தவறவிடுவது எளிது. நினைவில் கொள்ள வேண்டியவை இதோ.",
    correctAnswer: "பாதுகாப்பான பதில்:",
    missedReassure: "கவலை வேண்டாம் — இப்படிப் பயிற்சி செய்வதால்தான் இந்த அறிகுறிகளைக் கண்டறிவது எளிதாகிறது.",
    tip: "குறிப்பு: சந்தேகம் இருந்தால், நின்று, நீங்களே கண்டறிந்த அதிகாரப்பூர்வ செயலி, இணையதளம் அல்லது தொலைபேசி எண் மூலம் சரிபார்க்கவும்.",
    nextStepTitle: "பரிந்துரைக்கப்பட்ட அடுத்த படி",
    allDoneTitle: "அனைத்துப் பாடங்களையும் முடித்துவிட்டீர்கள்",
    allDoneBody: "எந்தப் பாடத்தையும் எப்போது வேண்டுமானாலும் மீளாய்வு செய்யுங்கள், அல்லது சந்தேகமான உண்மையான செய்தியைச் சரிபார்க்கவும்.",
    retry: "இந்த வினாடி வினாவை மீண்டும் எழுதவும்",
    continueNext: "அடுத்த பாடத்துக்குச் செல்லவும்",
    browseLessons: "அனைத்துப் பாடங்களுக்கும் திரும்பு",
    disclaimer: "கல்வி நோக்கங்களுக்கு மட்டுமே: வினாடி வினா முடிவுகள் விழிப்புணர்வை வளர்க்கின்றன; ஒவ்வொரு உண்மையான மோசடியையும் அடையாளம் காண்பீர்கள் என்பதற்கு உத்தரவாதம் அல்ல. உண்மையான செய்தி பற்றிச் சந்தேகம் இருந்தால், செய்திச் சரிபார்ப்பைப் பயன்படுத்துங்கள் அல்லது நிறுவனத்தை அதன் அதிகாரப்பூர்வ வழியில் தொடர்புகொள்ளுங்கள்.",
    checkMessage: "செய்தியைச் சரிபார்க்கவும்",
  },
};
