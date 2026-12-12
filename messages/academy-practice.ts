import type { Locale } from "../lib/i18n/catalog";
import type { AcademyLessonId } from "../lib/api/academy";

/**
 * Extra practice content for the lesson screen (UI-09): a short description per warning
 * sign, one distractor that is not a warning sign on its own, and a hint. Kept beside
 * messages/academy.ts so lesson IDs and sign IDs stay in step. Sinhala and Tamil are draft.
 */
export type LessonPractice = {
  /** e.g. "Simulated SMS". Always labelled as simulated. */
  channel: string;
  signDescriptions: Record<string, string>;
  distractors: { id: string; label: string; description: string; explanation: string }[];
  hint: string;
  /** Show an inert "[Link disabled in practice mode]" placeholder in the simulated message. */
  disabledLink?: boolean;
};

export type LessonScreenCopy = {
  backToAcademy: string;
  textSize: string;
  textSmaller: string;
  textDefault: string;
  textLarger: string;
  skipLesson: string;
  lessonOf: string;
  stepOf: string;
  steps: [string, string, string];
  practicePill: string;
  practiceNote: string;
  fictionalSender: string;
  simulatedLabel: string;
  disabledLink: string;
  spotSigns: string;
  showHint: string;
  hideHint: string;
  submit: string;
  selectOne: string;
  tryAgain: string;
  allFound: string;
  someFound: string;
  distractorPicked: string;
  found: string;
  missed: string;
  notASign: string;
  safeNextSteps: string;
  checkRealMessage: string;
  takeQuiz: string;
  nextLesson: string;
  notFoundTitle: string;
  notFoundBody: string;
};

export const lessonScreenCopy: Record<Locale, LessonScreenCopy> = {
  en: {
    backToAcademy: "Back to Scam Academy",
    textSize: "Text size",
    textSmaller: "Smaller text",
    textDefault: "Default text size",
    textLarger: "Larger text",
    skipLesson: "Skip lesson",
    lessonOf: "Lesson {current} of {total} • {category}",
    stepOf: "Step {current} of {total}: {step}",
    steps: ["Spot the warning signs", "Review the feedback", "Take the quiz"],
    practicePill: "Practice scenario — not a real offer",
    practiceNote: "This is a safe, fictional example for learning. No links work or can be clicked.",
    fictionalSender: "Fictional sender (example only)",
    simulatedLabel: "Simulated example",
    disabledLink: "[Link disabled in practice mode]",
    spotSigns: "Which warning signs do you spot in this practice message? Select all that apply.",
    showHint: "Show hint",
    hideHint: "Hide hint",
    submit: "Submit answer",
    selectOne: "Select at least one option to submit.",
    tryAgain: "Try again",
    allFound: "Great job — you spotted all {total} warning signs.",
    someFound: "You spotted {found} of {total} warning signs. Review the ones you missed below.",
    distractorPicked: "One option you chose is not a warning sign on its own. See why below.",
    found: "You spotted this",
    missed: "You missed this",
    notASign: "Not a warning sign on its own",
    safeNextSteps: "Safe next steps",
    checkRealMessage: "Unsure about a real message? Check it with the message checker.",
    takeQuiz: "Take the 3-question quiz",
    nextLesson: "Next lesson",
    notFoundTitle: "This lesson could not be found",
    notFoundBody: "It may have moved. Choose a lesson from the Scam Academy.",
  },
  si: {
    backToAcademy: "Scam Academy වෙත ආපසු",
    textSize: "අකුරු ප්‍රමාණය",
    textSmaller: "කුඩා අකුරු",
    textDefault: "සාමාන්‍ය අකුරු ප්‍රමාණය",
    textLarger: "විශාල අකුරු",
    skipLesson: "පාඩම මඟ හරින්න",
    lessonOf: "පාඩම {total}න් {current} • {category}",
    stepOf: "පියවර {total}න් {current}: {step}",
    steps: ["අනතුරු ඇඟවීමේ ලකුණු හඳුනාගන්න", "ප්‍රතිචාරය සමාලෝචනය කරන්න", "ප්‍රශ්නාවලිය කරන්න"],
    practicePill: "පුහුණු අවස්ථාවකි — සැබෑ දීමනාවක් නොවේ",
    practiceNote: "මෙය ඉගෙනීම සඳහා ආරක්ෂිත, කල්පිත උදාහරණයකි. කිසිදු සබැඳියක් ක්‍රියා නොකරයි, ක්ලික් කළ නොහැක.",
    fictionalSender: "කල්පිත යවන්නා (උදාහරණයක් පමණි)",
    simulatedLabel: "අනුකරණය කළ උදාහරණය",
    disabledLink: "[පුහුණු මාදිලියේ සබැඳිය අක්‍රියයි]",
    spotSigns: "මෙම පුහුණු පණිවිඩයේ ඔබ දකින අනතුරු ඇඟවීමේ ලකුණු මොනවාද? අදාළ සියල්ල තෝරන්න.",
    showHint: "ඉඟිය පෙන්වන්න",
    hideHint: "ඉඟිය සඟවන්න",
    submit: "පිළිතුර ඉදිරිපත් කරන්න",
    selectOne: "ඉදිරිපත් කිරීමට අවම වශයෙන් එක් විකල්පයක් තෝරන්න.",
    tryAgain: "නැවත උත්සාහ කරන්න",
    allFound: "ඉතා හොඳයි — ඔබ අනතුරු ඇඟවීමේ ලකුණු {total}ම හඳුනා ගත්තා.",
    someFound: "ඔබ අනතුරු ඇඟවීමේ ලකුණු {total}න් {found}ක් හඳුනා ගත්තා. මඟ හැරුණු ඒවා පහතින් බලන්න.",
    distractorPicked: "ඔබ තෝරාගත් එක් විකල්පයක් තනිවම අනතුරු ලකුණක් නොවේ. හේතුව පහතින් බලන්න.",
    found: "ඔබ මෙය හඳුනා ගත්තා",
    missed: "ඔබට මෙය මඟ හැරුණා",
    notASign: "තනිවම අනතුරු ලකුණක් නොවේ",
    safeNextSteps: "ආරක්ෂිත ඊළඟ පියවර",
    checkRealMessage: "සැබෑ පණිවිඩයක් ගැන සැක සහිතද? පණිවිඩ පරීක්ෂකයෙන් එය පරීක්ෂා කරන්න.",
    takeQuiz: "ප්‍රශ්න 3ක ප්‍රශ්නාවලිය කරන්න",
    nextLesson: "ඊළඟ පාඩම",
    notFoundTitle: "මෙම පාඩම සොයාගත නොහැකි විය",
    notFoundBody: "එය වෙනත් තැනකට ගෙන ගොස් තිබිය හැකිය. Scam Academy වෙතින් පාඩමක් තෝරන්න.",
  },
  ta: {
    backToAcademy: "Scam Academy-க்குத் திரும்பு",
    textSize: "எழுத்து அளவு",
    textSmaller: "சிறிய எழுத்து",
    textDefault: "இயல்பான எழுத்து அளவு",
    textLarger: "பெரிய எழுத்து",
    skipLesson: "பாடத்தைத் தவிர்",
    lessonOf: "பாடம் {current} / {total} • {category}",
    stepOf: "படி {current} / {total}: {step}",
    steps: ["எச்சரிக்கை அறிகுறிகளைக் கண்டறியவும்", "கருத்தை மீளாய்வு செய்யவும்", "வினாடி வினாவை எழுதவும்"],
    practicePill: "பயிற்சிச் சூழல் — உண்மையான சலுகை அல்ல",
    practiceNote: "இது கற்றலுக்கான பாதுகாப்பான, கற்பனை உதாரணம். எந்த இணைப்பும் வேலை செய்யாது, கிளிக் செய்ய முடியாது.",
    fictionalSender: "கற்பனை அனுப்புநர் (உதாரணம் மட்டும்)",
    simulatedLabel: "உருவகப்படுத்தப்பட்ட உதாரணம்",
    disabledLink: "[பயிற்சி முறையில் இணைப்பு முடக்கப்பட்டுள்ளது]",
    spotSigns: "இந்தப் பயிற்சிச் செய்தியில் எந்த எச்சரிக்கை அறிகுறிகளைக் காண்கிறீர்கள்? பொருந்தும் அனைத்தையும் தேர்ந்தெடுக்கவும்.",
    showHint: "குறிப்பைக் காட்டு",
    hideHint: "குறிப்பை மறை",
    submit: "பதிலைச் சமர்ப்பி",
    selectOne: "சமர்ப்பிக்க குறைந்தது ஒரு விருப்பத்தைத் தேர்ந்தெடுக்கவும்.",
    tryAgain: "மீண்டும் முயற்சி செய்",
    allFound: "அருமை — {total} எச்சரிக்கை அறிகுறிகளையும் கண்டறிந்தீர்கள்.",
    someFound: "{total} எச்சரிக்கை அறிகுறிகளில் {found} கண்டறிந்தீர்கள். தவறவிட்டவற்றைக் கீழே பாருங்கள்.",
    distractorPicked: "நீங்கள் தேர்ந்தெடுத்த ஒரு விருப்பம் தனியாக எச்சரிக்கை அறிகுறி அல்ல. காரணத்தைக் கீழே பாருங்கள்.",
    found: "இதைக் கண்டறிந்தீர்கள்",
    missed: "இதைத் தவறவிட்டீர்கள்",
    notASign: "தனியாக எச்சரிக்கை அறிகுறி அல்ல",
    safeNextSteps: "பாதுகாப்பான அடுத்த படிகள்",
    checkRealMessage: "உண்மையான செய்தி பற்றிச் சந்தேகமா? செய்திச் சரிபார்ப்பில் அதைச் சரிபார்க்கவும்.",
    takeQuiz: "3 கேள்வி வினாடி வினாவை எழுதவும்",
    nextLesson: "அடுத்த பாடம்",
    notFoundTitle: "இந்தப் பாடத்தைக் கண்டறிய முடியவில்லை",
    notFoundBody: "அது இடம் மாறியிருக்கலாம். Scam Academy-இலிருந்து ஒரு பாடத்தைத் தேர்ந்தெடுக்கவும்.",
  },
};

export const lessonPractice: Record<Locale, Record<AcademyLessonId, LessonPractice>> = {
  en: {
    "fake-job": {
      channel: "Simulated WhatsApp message",
      signDescriptions: {
        fee: "Asking you to pay Rs. 1,500 before you start.",
        income: "Promising Rs. 25,000 every day for remote work.",
        otp: "Asking you to send a one-time code to “confirm”.",
      },
      distractors: [{ id: "greeting", label: "A friendly congratulations", description: "Telling you that you were selected.", explanation: "A friendly or polite tone is not a warning sign by itself. Scammers and real employers can both sound friendly; focus on what is being asked of you." }],
      hint: "Look at what the sender wants you to pay or share, and how realistic the daily pay sounds.",
    },
    "bank-impersonation": {
      channel: "Simulated phone call",
      signDescriptions: {
        otp: "Asking you to read out the code you just received.",
        urgency: "Saying there is an urgent problem that must be fixed now.",
        unverified: "You have no proof the caller really works for your bank.",
      },
      distractors: [{ id: "bank-name", label: "The caller knows your bank's name", description: "Mentioning the bank you use.", explanation: "Knowing which bank you use does not prove anything. That information can be guessed or found elsewhere." }],
      hint: "Think about what a real bank would never ask for on a call, and whether you can confirm who is calling.",
    },
    "delivery-fee": {
      channel: "Simulated SMS",
      signDescriptions: {
        fee: "Asking for a release fee you did not expect.",
        urgency: "Saying the parcel will be returned unless you pay today.",
        unverified: "You have not confirmed the parcel or sender through the seller or courier.",
      },
      distractors: [{ id: "parcel-word", label: "The message mentions a parcel", description: "Talking about a delivery.", explanation: "Many genuine messages mention parcels. The topic alone is not the warning sign; the unexpected fee and pressure are." }],
      hint: "Ask yourself whether you expected a fee, how much time you are given, and how you could check the parcel yourself.",
    },
    "investment-promise": {
      channel: "Simulated group chat",
      signDescriptions: {
        guarantee: "Promising a certain 15% return every week.",
        recruit: "Asking you to invite friends to unlock withdrawals.",
        "personal-account": "Asking you to transfer money to an individual's account.",
      },
      distractors: [{ id: "small-withdrawal", label: "A member says a small withdrawal worked", description: "Sharing a success story.", explanation: "A small early payout can be used to build trust. It does not show the scheme is genuine, so it should not reassure you." }],
      hint: "Look at how certain the returns sound, where the money is sent, and what you must do to get your money out.",
    },
    "prize-fee": {
      channel: "Simulated SMS",
      signDescriptions: {
        unexpected: "Claiming you won a draw you do not remember entering.",
        fee: "Asking for a release fee before you get the prize.",
        details: "Asking for personal and bank details.",
      },
      distractors: [{ id: "currency", label: "The prize is in foreign currency", description: "Naming the prize amount in another currency.", explanation: "The currency itself is not the warning sign. Focus on the unexpected win, the fee and the request for details." }],
      hint: "Did you enter this draw? And would a real prize ask you to pay or share bank details first?",
    },
    "phishing-link": {
      channel: "Simulated SMS",
      signDescriptions: {
        urgency: "Threatening to restrict your account today.",
        link: "Asking you to open a link to sign in.",
        credentials: "Asking for your sign-in details and a one-time code.",
      },
      distractors: [{ id: "bank-mention", label: "The message names a bank", description: "Saying it is about your bank account.", explanation: "Naming a bank does not make a message genuine or fake. What matters is the threat, the link and the request for sign-in details." }],
      hint: "Notice the deadline, where the message wants you to go, and what it wants you to type there.",
      disabledLink: true,
    },
  },
  si: {
    "fake-job": {
      channel: "අනුකරණය කළ WhatsApp පණිවිඩය",
      signDescriptions: {
        fee: "වැඩ ආරම්භ කිරීමට පෙර රු. 1,500ක් ගෙවන්නැයි ඉල්ලයි.",
        income: "දුරස්ථ රැකියාවකට දිනකට රු. 25,000ක් පොරොන්දු වෙයි.",
        otp: "“තහවුරු කිරීමට” එක්වර කේතයක් එවන්නැයි ඉල්ලයි.",
      },
      distractors: [{ id: "greeting", label: "මිත්‍රශීලී සුබපැතුමක්", description: "ඔබ තෝරාගෙන ඇති බව කියයි.", explanation: "මිත්‍රශීලී හෝ ආචාරශීලී ස්වරය තනිවම අනතුරු ලකුණක් නොවේ. ඔබෙන් ඉල්ලන දේ ගැන අවධානය යොමු කරන්න." }],
      hint: "යවන්නා ඔබෙන් ගෙවීමට හෝ බෙදා ගැනීමට ඉල්ලන දේ සහ දෛනික වැටුප කෙතරම් යථාර්ථවාදීද යන්න බලන්න.",
    },
    "bank-impersonation": {
      channel: "අනුකරණය කළ දුරකථන ඇමතුම",
      signDescriptions: {
        otp: "ඔබට දැන් ලැබුණු කේතය කියවන්නැයි ඉල්ලයි.",
        urgency: "වහාම විසඳිය යුතු හදිසි ගැටලුවක් ඇති බව කියයි.",
        unverified: "ඇමතුම්කරු ඇත්තටම ඔබේ බැංකුවේ බවට සාක්ෂියක් නැත.",
      },
      distractors: [{ id: "bank-name", label: "ඇමතුම්කරු ඔබේ බැංකුවේ නම දනී", description: "ඔබ භාවිත කරන බැංකුව සඳහන් කරයි.", explanation: "ඔබ භාවිත කරන බැංකුව දැනීමෙන් කිසිවක් ඔප්පු නොවේ. එම තොරතුරු අනුමාන කිරීමට හෝ වෙනත් තැනකින් සොයාගැනීමට හැකිය." }],
      hint: "සැබෑ බැංකුවක් ඇමතුමකදී කිසිවිටෙක නොඉල්ලන දේ සහ ඇමතුම්කරු කවුදැයි ඔබට තහවුරු කළ හැකිද යන්න සිතන්න.",
    },
    "delivery-fee": {
      channel: "අනුකරණය කළ SMS",
      signDescriptions: {
        fee: "ඔබ බලාපොරොත්තු නොවූ නිදහස් කිරීමේ ගාස්තුවක් ඉල්ලයි.",
        urgency: "අද ගෙවන්නේ නැත්නම් පාර්සලය ආපසු යවන බව කියයි.",
        unverified: "විකුණුම්කරු හෝ කුරියර් සේවාව හරහා පාර්සලය හෝ යවන්නා ඔබ තහවුරු කර නැත.",
      },
      distractors: [{ id: "parcel-word", label: "පණිවිඩයේ පාර්සලයක් ගැන සඳහන් වේ", description: "බෙදාහැරීමක් ගැන කතා කරයි.", explanation: "බොහෝ සැබෑ පණිවිඩවල පාර්සල ගැන සඳහන් වේ. මාතෘකාව තනිවම අනතුරු ලකුණ නොවේ; අනපේක්ෂිත ගාස්තුව සහ පීඩනයයි." }],
      hint: "ඔබ ගාස්තුවක් බලාපොරොත්තු වූවාද, ඔබට දී ඇති කාලය කොපමණද, පාර්සලය ඔබම පරීක්ෂා කළ හැක්කේ කෙසේද යන්න අසන්න.",
    },
    "investment-promise": {
      channel: "අනුකරණය කළ කණ්ඩායම් කතාබස",
      signDescriptions: {
        guarantee: "සෑම සතියකම 15%ක නිශ්චිත ලාභයක් පොරොන්දු වෙයි.",
        recruit: "මුදල් ආපසු ගැනීමට මිතුරන්ට ආරාධනා කරන්නැයි ඉල්ලයි.",
        "personal-account": "පුද්ගලයෙකුගේ ගිණුමකට මුදල් යවන්නැයි ඉල්ලයි.",
      },
      distractors: [{ id: "small-withdrawal", label: "කුඩා මුදලක් ආපසු ලැබුණු බව සාමාජිකයෙක් කියයි", description: "සාර්ථක කතාවක් බෙදා ගනී.", explanation: "මුලදී ලැබෙන කුඩා ගෙවීමක් විශ්වාසය ගොඩනැගීමට භාවිත කළ හැකිය. එයින් යෝජනාව සැබෑ බව නොපෙන්වයි." }],
      hint: "ලාභය කෙතරම් නිශ්චිත ලෙස කියනවාද, මුදල් යවන්නේ කොතැනටද, ඔබේ මුදල් ආපසු ගැනීමට කුමක් කළ යුතුද යන්න බලන්න.",
    },
    "prize-fee": {
      channel: "අනුකරණය කළ SMS",
      signDescriptions: {
        unexpected: "ඔබ ඇතුළත් වූ බව මතක නැති දිනුම් ඇදීමක් දිනූ බව කියයි.",
        fee: "ත්‍යාගය ලැබීමට පෙර නිදහස් කිරීමේ ගාස්තුවක් ඉල්ලයි.",
        details: "පුද්ගලික සහ බැංකු විස්තර ඉල්ලයි.",
      },
      distractors: [{ id: "currency", label: "ත්‍යාගය විදේශ මුදලින් ය", description: "ත්‍යාග මුදල වෙනත් මුදල් ඒකකයකින් සඳහන් කරයි.", explanation: "මුදල් ඒකකය තනිවම අනතුරු ලකුණ නොවේ. අනපේක්ෂිත ජයග්‍රහණය, ගාස්තුව සහ විස්තර ඉල්ලීම ගැන අවධානය යොමු කරන්න." }],
      hint: "ඔබ මෙම දිනුම් ඇදීමට ඇතුළත් වූවාද? සැබෑ ත්‍යාගයක් මුලින්ම ගෙවීමක් හෝ බැංකු විස්තර ඉල්ලයිද?",
    },
    "phishing-link": {
      channel: "අනුකරණය කළ SMS",
      signDescriptions: {
        urgency: "අදම ඔබේ ගිණුම සීමා කරන බවට තර්ජනය කරයි.",
        link: "පුරනය වීමට සබැඳියක් විවෘත කරන්නැයි ඉල්ලයි.",
        credentials: "ඔබේ පිවිසුම් විස්තර සහ එක්වර කේතයක් ඉල්ලයි.",
      },
      distractors: [{ id: "bank-mention", label: "පණිවිඩයේ බැංකුවක නම සඳහන් වේ", description: "එය ඔබේ බැංකු ගිණුම ගැන බව කියයි.", explanation: "බැංකුවක නම සඳහන් කිරීමෙන් පණිවිඩයක් සැබෑ හෝ ව්‍යාජ නොවේ. වැදගත් වන්නේ තර්ජනය, සබැඳිය සහ පිවිසුම් විස්තර ඉල්ලීමයි." }],
      hint: "කාල සීමාව, පණිවිඩය ඔබව යැවීමට උත්සාහ කරන තැන සහ එහි ඔබට ටයිප් කිරීමට කියන දේ ගැන අවධානය යොමු කරන්න.",
      disabledLink: true,
    },
  },
  ta: {
    "fake-job": {
      channel: "உருவகப்படுத்தப்பட்ட WhatsApp செய்தி",
      signDescriptions: {
        fee: "வேலை தொடங்கும் முன் ரூ. 1,500 செலுத்தச் சொல்கிறது.",
        income: "தொலைவேலைக்கு தினமும் ரூ. 25,000 வாக்குறுதி அளிக்கிறது.",
        otp: "“உறுதிப்படுத்த” ஒருமுறைக் குறியீட்டை அனுப்பச் சொல்கிறது.",
      },
      distractors: [{ id: "greeting", label: "நட்பான வாழ்த்து", description: "நீங்கள் தேர்ந்தெடுக்கப்பட்டதாகக் கூறுகிறது.", explanation: "நட்பான அல்லது மரியாதையான தொனி தனியாக எச்சரிக்கை அறிகுறி அல்ல. உங்களிடம் என்ன கேட்கப்படுகிறது என்பதில் கவனம் செலுத்துங்கள்." }],
      hint: "அனுப்புநர் உங்களை எதைச் செலுத்த அல்லது பகிரச் சொல்கிறார், தினசரி சம்பளம் எவ்வளவு நம்பத்தகுந்தது என்பதைப் பாருங்கள்.",
    },
    "bank-impersonation": {
      channel: "உருவகப்படுத்தப்பட்ட தொலைபேசி அழைப்பு",
      signDescriptions: {
        otp: "நீங்கள் இப்போது பெற்ற குறியீட்டைப் படிக்கச் சொல்கிறார்.",
        urgency: "உடனே சரிசெய்ய வேண்டிய அவசரப் பிரச்சினை இருப்பதாகக் கூறுகிறார்.",
        unverified: "அழைப்பாளர் உண்மையில் உங்கள் வங்கியைச் சேர்ந்தவர் என்பதற்குச் சான்று இல்லை.",
      },
      distractors: [{ id: "bank-name", label: "அழைப்பாளருக்கு உங்கள் வங்கியின் பெயர் தெரியும்", description: "நீங்கள் பயன்படுத்தும் வங்கியைக் குறிப்பிடுகிறார்.", explanation: "நீங்கள் பயன்படுத்தும் வங்கியைத் தெரிந்திருப்பது எதையும் நிரூபிக்காது. அந்தத் தகவலை ஊகிக்கலாம் அல்லது வேறு இடத்தில் கண்டறியலாம்." }],
      hint: "உண்மையான வங்கி அழைப்பில் ஒருபோதும் கேட்காதது எது, அழைப்பவர் யார் என்பதை உறுதிப்படுத்த முடியுமா என்று சிந்தியுங்கள்.",
    },
    "delivery-fee": {
      channel: "உருவகப்படுத்தப்பட்ட SMS",
      signDescriptions: {
        fee: "நீங்கள் எதிர்பார்க்காத விடுவிப்புக் கட்டணத்தைக் கேட்கிறது.",
        urgency: "இன்று செலுத்தாவிட்டால் பார்சல் திருப்பி அனுப்பப்படும் என்கிறது.",
        unverified: "விற்பனையாளர் அல்லது கூரியர் மூலம் பார்சலையோ அனுப்புநரையோ நீங்கள் உறுதிப்படுத்தவில்லை.",
      },
      distractors: [{ id: "parcel-word", label: "செய்தி ஒரு பார்சலைக் குறிப்பிடுகிறது", description: "ஒரு விநியோகம் பற்றிப் பேசுகிறது.", explanation: "பல உண்மையான செய்திகள் பார்சல்களைக் குறிப்பிடுகின்றன. தலைப்பு தனியாக எச்சரிக்கை அறிகுறி அல்ல; எதிர்பாராத கட்டணமும் அழுத்தமுமே." }],
      hint: "நீங்கள் கட்டணத்தை எதிர்பார்த்தீர்களா, எவ்வளவு நேரம் தரப்படுகிறது, பார்சலை நீங்களே எப்படிச் சரிபார்க்கலாம் என்று கேளுங்கள்.",
    },
    "investment-promise": {
      channel: "உருவகப்படுத்தப்பட்ட குழு உரையாடல்",
      signDescriptions: {
        guarantee: "ஒவ்வொரு வாரமும் உறுதியான 15% வருமானத்தை வாக்குறுதி அளிக்கிறது.",
        recruit: "பணம் எடுக்க நண்பர்களை அழைக்கச் சொல்கிறது.",
        "personal-account": "ஒரு தனிநபரின் கணக்குக்குப் பணம் அனுப்பச் சொல்கிறது.",
      },
      distractors: [{ id: "small-withdrawal", label: "சிறிய தொகையை எடுக்க முடிந்ததாக ஒரு உறுப்பினர் கூறுகிறார்", description: "வெற்றிக் கதையைப் பகிர்கிறார்.", explanation: "ஆரம்பத்தில் கிடைக்கும் சிறிய தொகை நம்பிக்கையை உருவாக்கப் பயன்படலாம். திட்டம் உண்மையானது என்பதை அது காட்டாது." }],
      hint: "வருமானம் எவ்வளவு உறுதியாகச் சொல்லப்படுகிறது, பணம் எங்கு அனுப்பப்படுகிறது, உங்கள் பணத்தை எடுக்க என்ன செய்ய வேண்டும் என்பதைப் பாருங்கள்.",
    },
    "prize-fee": {
      channel: "உருவகப்படுத்தப்பட்ட SMS",
      signDescriptions: {
        unexpected: "நீங்கள் பங்கேற்றதாக நினைவில்லாத குலுக்கலில் வென்றதாகக் கூறுகிறது.",
        fee: "பரிசைப் பெறும் முன் விடுவிப்புக் கட்டணம் கேட்கிறது.",
        details: "தனிப்பட்ட மற்றும் வங்கி விவரங்களைக் கேட்கிறது.",
      },
      distractors: [{ id: "currency", label: "பரிசு வெளிநாட்டு நாணயத்தில் உள்ளது", description: "பரிசுத் தொகையை வேறு நாணயத்தில் குறிப்பிடுகிறது.", explanation: "நாணயம் தனியாக எச்சரிக்கை அறிகுறி அல்ல. எதிர்பாராத வெற்றி, கட்டணம், விவரக் கோரிக்கை ஆகியவற்றில் கவனம் செலுத்துங்கள்." }],
      hint: "இந்தக் குலுக்கலில் நீங்கள் பங்கேற்றீர்களா? உண்மையான பரிசு முதலில் பணம் அல்லது வங்கி விவரங்களைக் கேட்குமா?",
    },
    "phishing-link": {
      channel: "உருவகப்படுத்தப்பட்ட SMS",
      signDescriptions: {
        urgency: "இன்றே உங்கள் கணக்கைக் கட்டுப்படுத்துவதாக அச்சுறுத்துகிறது.",
        link: "உள்நுழைய ஒரு இணைப்பைத் திறக்கச் சொல்கிறது.",
        credentials: "உங்கள் உள்நுழைவு விவரங்களையும் ஒருமுறைக் குறியீட்டையும் கேட்கிறது.",
      },
      distractors: [{ id: "bank-mention", label: "செய்தி ஒரு வங்கியின் பெயரைக் குறிப்பிடுகிறது", description: "இது உங்கள் வங்கிக் கணக்கு பற்றியது என்கிறது.", explanation: "வங்கியின் பெயரைக் குறிப்பிடுவது செய்தியை உண்மையானதாகவோ போலியானதாகவோ ஆக்காது. அச்சுறுத்தல், இணைப்பு, உள்நுழைவு விவரக் கோரிக்கையே முக்கியம்." }],
      hint: "காலக்கெடு, செய்தி உங்களை எங்கு அனுப்ப விரும்புகிறது, அங்கு என்ன தட்டச்சு செய்யச் சொல்கிறது என்பதைக் கவனியுங்கள்.",
      disabledLink: true,
    },
  },
};
