import type { Locale } from "../lib/i18n/catalog";

export type Lesson = {
  id: string;
  categoryId: string;
  category: string;
  title: string;
  duration: string;
  level: string;
  goal: string;
  scenario: string;
  warningSigns: { id: string; label: string; explanation: string }[];
  safeActions: string[];
};

export type QuizQuestion = {
  question: string;
  choices: string[];
  answer: number;
  explanation: string;
};

export type AcademyCopy = {
  title: string;
  intro: string;
  fictional: string;
  practice: string;
  search: string;
  noLessons: string;
  allCategories: string;
  category: string;
  duration: string;
  level: string;
  goal: string;
  start: string;
  back: string;
  spotSigns: string;
  checkAnswer: string;
  correct: string;
  review: string;
  safeActions: string;
  startQuiz: string;
  quizTitle: string;
  questionOf: string;
  nextQuestion: string;
  finishQuiz: string;
  chooseAnswer: string;
  resultTitle: string;
  score: string;
  scoreNote: string;
  retry: string;
  nextLesson: string;
  allLessons: string;
  progress: string;
  progressPrivate: string;
  educationalOnly: string;
  lessons: Lesson[];
  quiz: QuizQuestion[];
};

const copy: Record<Locale, AcademyCopy> = {
  en: {
    title: "Scam Academy",
    intro: "Practice spotting common pressure tactics and choosing a safer next step. Every scenario below is fictional.",
    fictional: "FICTIONAL PRACTICE SCENARIO",
    practice: "Practice",
    search: "Search lessons",
    noLessons: "No lessons match those filters.",
    allCategories: "All topics",
    category: "Topic",
    duration: "min",
    level: "Level",
    goal: "You will learn",
    start: "Start lesson",
    back: "Back to lessons",
    spotSigns: "Which warning signs do you notice? Select all that apply.",
    checkAnswer: "Check my answer",
    correct: "Good work. You spotted the warning signs.",
    review: "Review the signs you missed or selected. A real situation may be more complex.",
    safeActions: "Safer actions",
    startQuiz: "Take the 3-question quiz",
    quizTitle: "Quick knowledge check",
    questionOf: "Question",
    nextQuestion: "Next question",
    finishQuiz: "See my result",
    chooseAnswer: "Choose one answer before continuing.",
    resultTitle: "Lesson complete",
    score: "Your score",
    scoreNote: "Quiz results are for learning. They cannot guarantee that you will identify every scam.",
    retry: "Try quiz again",
    nextLesson: "Next lesson",
    allLessons: "Explore all lessons",
    progress: "Completed this visit",
    progressPrivate: "Progress is held only in this page session. Sign-in and cross-device progress are not connected.",
    educationalOnly: "Educational practice only. Do not use a quiz score as proof that a message or offer is safe.",
    lessons: [
      {
        id: "fake-job",
        categoryId: "fake-jobs",
        category: "Fake jobs",
        title: "A job offer with an upfront fee",
        duration: "4",
        level: "Beginner",
        goal: "Recognize advance-fee and guaranteed-income pressure.",
        scenario: "You are selected for a remote job. Earn Rs. 25,000 every day. Pay a Rs. 1,500 registration fee today to secure your place. Send your OTP to confirm.",
        warningSigns: [
          { id: "fee", label: "A fee is requested before work begins", explanation: "Legitimate employers do not normally require an upfront payment to receive a job." },
          { id: "income", label: "Unusually high daily earnings are guaranteed", explanation: "Guaranteed returns or unusually high pay can be used to make an offer feel irresistible." },
          { id: "otp", label: "An OTP is requested", explanation: "An OTP can authorize access or a transaction. Never share it with a recruiter." },
        ],
        safeActions: ["Do not pay or share an OTP.", "Find the employer's official contact details independently and verify the vacancy."],
      },
      {
        id: "bank-impersonation",
        categoryId: "bank-impersonation",
        category: "Bank impersonation",
        title: "A caller says they are from your bank",
        duration: "3",
        level: "Beginner",
        goal: "Protect one-time codes and verify unexpected requests.",
        scenario: "A caller says there is an urgent problem with your account. They ask you to read out the OTP you just received so they can stop a transaction.",
        warningSigns: [
          { id: "otp", label: "The caller asks you to share an OTP", explanation: "A bank should not ask you to disclose a one-time code over a call." },
          { id: "urgency", label: "The caller pressures you to act immediately", explanation: "Urgency can make it harder to pause and independently verify the caller." },
          { id: "unverified", label: "The caller's identity has not been verified", explanation: "Caller ID and claims of authority can be faked. End the call and contact the bank yourself." },
        ],
        safeActions: ["Do not share the OTP or PIN.", "End the call and contact your bank using its official app or a number you find independently."],
      },
      {
        id: "delivery-fee",
        categoryId: "delivery-messages",
        category: "Delivery messages",
        title: "A parcel is held until you pay",
        duration: "3",
        level: "Beginner",
        goal: "Pause before paying an unexpected delivery fee.",
        scenario: "A message says a parcel is waiting for you. It asks for a small release fee today and says the parcel will be returned if you do not act quickly.",
        warningSigns: [
          { id: "fee", label: "An unexpected fee is requested", explanation: "A small fee can be used to collect payment details or lead to repeated demands." },
          { id: "urgency", label: "There is pressure to pay today", explanation: "A short deadline is a reason to pause and check through a separate official channel." },
          { id: "unverified", label: "The sender and parcel have not been verified", explanation: "Check your order and contact the delivery company using details you find independently." },
        ],
        safeActions: ["Do not pay through an unexpected message.", "Check the order in the seller's app or contact the delivery company independently."],
      },
    ],
    quiz: [
      { question: "How should you verify an unexpected job or bank request?", choices: ["Reply to the sender's number", "Use contact details you find independently", "Trust the caller ID"], answer: 1, explanation: "Use an official app, card, statement, or independently found contact details." },
      { question: "Someone asks for your OTP to stop a problem. What should you do?", choices: ["Share it if they sound official", "Share only the first few digits", "Do not share it; contact your bank independently"], answer: 2, explanation: "Keep OTPs and PINs private. Contact your bank through a trusted channel if worried." },
      { question: "A message demands an unexpected fee and says to act now. What is a safer response?", choices: ["Pause and verify before paying", "Pay quickly to avoid a penalty", "Forward it to friends to ask them to pay"], answer: 0, explanation: "Do not pay under pressure. Verify the claim independently first." },
    ],
  },
  si: {
    title: "වංචා පිළිබඳ පාසල",
    intro: "පොදු බලපෑම් හඳුනාගෙන ආරක්ෂිත ඊළඟ පියවරක් තෝරාගැනීමට පුහුණු වන්න. සියලු අවස්ථා කල්පිත වේ.",
    fictional: "කල්පිත පුහුණු අවස්ථාව",
    practice: "පුහුණුව",
    search: "පාඩම් සොයන්න",
    noLessons: "ඔබගේ පෙරහන්වලට ගැළපෙන පාඩම් නැත.",
    allCategories: "සියලු මාතෘකා",
    category: "මාතෘකාව",
    duration: "මිනිත්තු",
    level: "මට්ටම",
    goal: "ඔබ ඉගෙන ගන්නේ",
    start: "පාඩම අරඹන්න",
    back: "පාඩම් වෙත ආපසු",
    spotSigns: "ඔබට පෙනෙන අනතුරු ලකුණු මොනවාද? අදාළ සියල්ල තෝරන්න.",
    checkAnswer: "පිළිතුර පරීක්ෂා කරන්න",
    correct: "හොඳයි. ඔබ අනතුරු ලකුණු හඳුනාගත්තා.",
    review: "ඔබට මඟහැරුණු හෝ තෝරාගත් ලකුණු නැවත බලන්න. සැබෑ අවස්ථාවක් වඩා සංකීර්ණ විය හැක.",
    safeActions: "ආරක්ෂිත පියවර",
    startQuiz: "ප්‍රශ්න 3ක ප්‍රශ්නාවලිය කරන්න",
    quizTitle: "කෙටි දැනුම් පරීක්ෂාව",
    questionOf: "ප්‍රශ්නය",
    nextQuestion: "ඊළඟ ප්‍රශ්නය",
    finishQuiz: "ප්‍රතිඵලය බලන්න",
    chooseAnswer: "ඉදිරියට යාමට එක් පිළිතුරක් තෝරන්න.",
    resultTitle: "පාඩම සම්පූර්ණයි",
    score: "ඔබේ ලකුණු",
    scoreNote: "ප්‍රශ්නාවලියේ ප්‍රතිඵල ඉගෙනීම සඳහා පමණි. සියලු වංචා හඳුනාගැනීම සහතික නොවේ.",
    retry: "නැවත උත්සාහ කරන්න",
    nextLesson: "ඊළඟ පාඩම",
    allLessons: "සියලු පාඩම් බලන්න",
    progress: "මෙම වාරයේ සම්පූර්ණ කළේ",
    progressPrivate: "ප්‍රගතිය මෙම පිටුවේ සැසිය තුළ පමණක් පවතී. පිවිසුම හෝ උපාංග අතර ප්‍රගතිය සම්බන්ධ කර නැත.",
    educationalOnly: "අධ්‍යාපනික පුහුණුවක් පමණි. පණිවිඩයක් ආරක්ෂිත බව තහවුරු කිරීමට ප්‍රශ්නාවලි ලකුණු භාවිත නොකරන්න.",
    lessons: [
      { id: "fake-job", categoryId: "fake-jobs", category: "ව්‍යාජ රැකියා", title: "පෙර ගාස්තුවක් ඉල්ලන රැකියා යෝජනාවක්", duration: "4", level: "මූලික", goal: "පෙර ගෙවීම් සහ සහතික කළ ආදායම් පොරොන්දු හඳුනාගන්න.", scenario: "දුරස්ථ රැකියාවකට ඔබ තෝරාගෙන ඇත. දිනකට රු. 25,000ක් උපයන්න. තැන තහවුරු කිරීමට අද රු. 1,500ක ලියාපදිංචි ගාස්තුවක් ගෙවා OTP එක එවන්න.", warningSigns: [{ id: "fee", label: "වැඩ ආරම්භයට පෙර ගාස්තුවක් ඉල්ලයි", explanation: "රැකියාවක් ලබාදීමට පෙර ගාස්තුවක් ඉල්ලීම අනතුරු ලකුණකි." }, { id: "income", label: "අසාමාන්‍ය දෛනික ආදායමක් සහතික කරයි", explanation: "ඉහළ ආදායම් පොරොන්දු ඉක්මන් තීරණයකට තල්ලු කළ හැක." }, { id: "otp", label: "OTP එකක් ඉල්ලයි", explanation: "OTP එකකින් ගිණුමකට හෝ ගනුදෙනුවකට ප්‍රවේශ විය හැක. එය බෙදා නොගන්න." }], safeActions: ["ගෙවීමක් හෝ OTP එකක් ලබා නොදෙන්න.", "ඔබම සොයාගත් නිල තොරතුරු භාවිතයෙන් සේවායෝජකයා සහ පුරප්පාඩුව තහවුරු කරන්න."] },
      { id: "bank-impersonation", categoryId: "bank-impersonation", category: "බැංකු ලෙස පෙනී සිටීම", title: "ඔබේ බැංකුවෙන් බව කියන ඇමතුමක්", duration: "3", level: "මූලික", goal: "එක්වර කේත ආරක්ෂා කර අනපේක්ෂිත ඉල්ලීම් තහවුරු කරන්න.", scenario: "ඔබේ ගිණුමේ හදිසි ගැටලුවක් ඇති බව ඇමතුම්කරු කියයි. ගනුදෙනුවක් නවත්වන්න ලැබුණු OTP එක කියන ලෙස ඉල්ලයි.", warningSigns: [{ id: "otp", label: "OTP එක බෙදාගන්නැයි ඉල්ලයි", explanation: "බැංකුවක් දුරකථනයෙන් එක්වර භාවිත කේතයක් හෙළි කරන ලෙස ඉල්ලා නොසිටිය යුතුය." }, { id: "urgency", label: "වහාම ක්‍රියා කිරීමට බල කරයි", explanation: "හදිසිය නිසා ඇමතුම්කරු තහවුරු කිරීමට ඇති කාලය අඩු විය හැක." }, { id: "unverified", label: "ඇමතුම්කරු කවුදැයි තහවුරු කර නැත", explanation: "ඇමතුම්කරුගේ හැඳුනුම ව්‍යාජ කළ හැක. ඇමතුම නවතා බැංකුව අමතන්න." }], safeActions: ["OTP හෝ PIN බෙදා නොගන්න.", "ඇමතුම නවතා බැංකුවේ නිල යෙදුමෙන් හෝ ඔබම සොයාගත් අංකයකින් අමතන්න."] },
      { id: "delivery-fee", categoryId: "delivery-messages", category: "බෙදාහැරීමේ පණිවිඩ", title: "ගෙවීමක් කරන තුරු පාර්සලය රඳවා ඇත", duration: "3", level: "මූලික", goal: "අනපේක්ෂිත බෙදාහැරීමේ ගාස්තුවක් ගෙවීමට පෙර නවතින්න.", scenario: "ඔබේ පාර්සලයක් රඳවා ඇති බව පණිවිඩයක් කියයි. අද කුඩා නිදහස් කිරීමේ ගාස්තුවක් ගෙවන්නැයි සහ ඉක්මන් නොවුණොත් එය ආපසු යවන බව කියයි.", warningSigns: [{ id: "fee", label: "අනපේක්ෂිත ගාස්තුවක් ඉල්ලයි", explanation: "කුඩා ගාස්තුවක් ගෙවීම් තොරතුරු ලබාගැනීමට යොදාගත හැක." }, { id: "urgency", label: "අදම ගෙවීමට බල කරයි", explanation: "කෙටි කාලසීමාවක් තිබේ නම් වෙනත් මාර්ගයකින් තහවුරු කිරීමට නවතින්න." }, { id: "unverified", label: "යවන්නා හෝ පාර්සලය තහවුරු කර නැත", explanation: "ඇණවුම යෙදුමෙන් බලන්න හෝ බෙදාහැරීමේ සමාගම ස්වාධීනව අමතන්න." }], safeActions: ["අනපේක්ෂිත පණිවිඩයකින් ගෙවන්න එපා.", "විකුණුම්කරුගේ යෙදුමෙන් ඇණවුම බලන්න හෝ සමාගම ස්වාධීනව අමතන්න."] },
    ],
    quiz: [
      { question: "අනපේක්ෂිත රැකියා හෝ බැංකු ඉල්ලීමක් තහවුරු කරන්නේ කෙසේද?", choices: ["පණිවිඩයේ අංකයටම පිළිතුරු දීම", "ඔබම සොයාගත් සම්බන්ධතා තොරතුරු භාවිත කිරීම", "ඇමතුම් හැඳුනුම විශ්වාස කිරීම"], answer: 1, explanation: "නිල යෙදුමක්, කාඩ්පතක්, ප්‍රකාශයක් හෝ ඔබම සොයාගත් සම්බන්ධතා තොරතුරු භාවිත කරන්න." },
      { question: "ගැටලුවක් නවත්වන්නැයි කියා කෙනෙක් OTP ඉල්ලුවොත්?", choices: ["නිල ලෙස ඇසෙනවා නම් ලබාදෙන්න", "මුල් ඉලක්කම් කිහිපය ලබාදෙන්න", "ලබා නොදී බැංකුව ස්වාධීනව අමතන්න"], answer: 2, explanation: "OTP සහ PIN රහසිගතව තබන්න. කනස්සල්ලක් ඇත්නම් විශ්වාසදායක මාර්ගයකින් බැංකුව අමතන්න." },
      { question: "අනපේක්ෂිත ගාස්තුවක් අදම ගෙවන්නැයි පණිවිඩයක් කිව්වොත්?", choices: ["නවතා ගෙවීමට පෙර තහවුරු කරන්න", "දඩයක් වළක්වාගැනීමට ඉක්මනින් ගෙවන්න", "මිතුරන්ටත් ගෙවන්නැයි යවන්න"], answer: 0, explanation: "බලපෑම යටතේ ගෙවන්න එපා. පළමුව ඉල්ලීම ස්වාධීනව තහවුරු කරන්න." },
    ],
  },
  ta: {
    title: "மோசடி விழிப்புணர்வு பாடசாலை",
    intro: "பொதுவான அழுத்த உத்திகளை அறிந்து பாதுகாப்பான அடுத்த படியைத் தேர்வு செய்யப் பயிற்சி செய்யுங்கள். எல்லா நிகழ்வுகளும் கற்பனையானவை.",
    fictional: "கற்பனைப் பயிற்சி நிகழ்வு",
    practice: "பயிற்சி",
    search: "பாடங்களைத் தேடுங்கள்",
    noLessons: "இந்தத் தேர்வுகளுக்குப் பொருந்தும் பாடங்கள் இல்லை.",
    allCategories: "அனைத்துத் தலைப்புகள்",
    category: "தலைப்பு",
    duration: "நிமிடங்கள்",
    level: "நிலை",
    goal: "நீங்கள் கற்பது",
    start: "பாடத்தைத் தொடங்கு",
    back: "பாடங்களுக்குத் திரும்பு",
    spotSigns: "எந்த எச்சரிக்கை அறிகுறிகளைக் காண்கிறீர்கள்? பொருந்தும் அனைத்தையும் தேர்ந்தெடுக்கவும்.",
    checkAnswer: "என் பதிலைச் சரிபார்",
    correct: "நன்று. எச்சரிக்கை அறிகுறிகளை அடையாளம் கண்டீர்கள்.",
    review: "தவறவிட்ட அல்லது தேர்ந்தெடுத்த அறிகுறிகளை மீண்டும் பாருங்கள். உண்மையான சூழல் இன்னும் சிக்கலாக இருக்கலாம்.",
    safeActions: "பாதுகாப்பான நடவடிக்கைகள்",
    startQuiz: "3 கேள்வி வினாடி வினாவைத் தொடங்கு",
    quizTitle: "விரைவு அறிவுச் சோதனை",
    questionOf: "கேள்வி",
    nextQuestion: "அடுத்த கேள்வி",
    finishQuiz: "என் முடிவைப் பார்",
    chooseAnswer: "தொடர்வதற்கு ஒரு பதிலைத் தேர்ந்தெடுக்கவும்.",
    resultTitle: "பாடம் முடிந்தது",
    score: "உங்கள் மதிப்பெண்",
    scoreNote: "வினாடி வினா முடிவுகள் கற்றலுக்காக மட்டுமே. எல்லா மோசடிகளையும் கண்டறிவதை இது உறுதி செய்யாது.",
    retry: "மீண்டும் முயற்சி செய்",
    nextLesson: "அடுத்த பாடம்",
    allLessons: "அனைத்துப் பாடங்களையும் பார்",
    progress: "இந்த வருகையில் முடித்தவை",
    progressPrivate: "முன்னேற்றம் இந்தப் பக்க அமர்வில் மட்டுமே இருக்கும். உள்நுழைவும் சாதனங்களுக்கு இடையிலான முன்னேற்றமும் இணைக்கப்படவில்லை.",
    educationalOnly: "கல்விப் பயிற்சி மட்டுமே. ஒரு செய்தி அல்லது சலுகை பாதுகாப்பானது என்பதற்குச் சான்றாக வினாடி வினா மதிப்பெண்ணைப் பயன்படுத்த வேண்டாம்.",
    lessons: [
      { id: "fake-job", categoryId: "fake-jobs", category: "போலி வேலைகள்", title: "முன்பணம் கேட்கும் வேலை வாய்ப்பு", duration: "4", level: "தொடக்கநிலை", goal: "முன்கட்டணம் மற்றும் உறுதியான வருமான வாக்குறுதிகளை அறிதல்.", scenario: "தொலைவேலைக்கு நீங்கள் தேர்ந்தெடுக்கப்பட்டதாகச் செய்தி கூறுகிறது. தினமும் ரூ. 25,000 சம்பாதிக்கலாம். இடத்தை உறுதி செய்ய இன்று ரூ. 1,500 பதிவு கட்டணம் செலுத்தி OTP அனுப்பச் சொல்கிறது.", warningSigns: [{ id: "fee", label: "வேலை தொடங்கும் முன் கட்டணம் கேட்கப்படுகிறது", explanation: "வேலை கிடைக்க முன்பணம் கோருவது எச்சரிக்கை அறிகுறி." }, { id: "income", label: "அசாதாரண தினசரி வருமானம் உறுதி செய்யப்படுகிறது", explanation: "அதிக வருமான வாக்குறுதிகள் உடனடி முடிவுக்கு அழுத்தலாம்." }, { id: "otp", label: "OTP கேட்கப்படுகிறது", explanation: "OTP கணக்கு அல்லது பரிவர்த்தனை அணுகலை வழங்கலாம். பகிர வேண்டாம்." }], safeActions: ["பணம் செலுத்தவோ OTP பகிரவோ வேண்டாம்.", "நீங்களே கண்டறிந்த அதிகாரப்பூர்வ விவரங்கள் மூலம் நிறுவனத்தையும் வேலைவாய்ப்பையும் சரிபார்க்கவும்."] },
      { id: "bank-impersonation", categoryId: "bank-impersonation", category: "வங்கி ஆள்மாறாட்டம்", title: "வங்கியிலிருந்து பேசுவதாகக் கூறும் அழைப்பு", duration: "3", level: "தொடக்கநிலை", goal: "ஒருமுறை குறியீடுகளைப் பாதுகாத்து எதிர்பாராத கோரிக்கைகளைச் சரிபார்த்தல்.", scenario: "உங்கள் கணக்கில் அவசரப் பிரச்சினை இருப்பதாக அழைப்பாளர் கூறுகிறார். பரிவர்த்தனையை நிறுத்த நீங்கள் பெற்ற OTP-ஐச் சொல்லுமாறு கேட்கிறார்.", warningSigns: [{ id: "otp", label: "OTP பகிருமாறு கேட்கிறார்", explanation: "வங்கி தொலைபேசியில் ஒருமுறை குறியீட்டை வெளிப்படுத்தச் சொல்லக்கூடாது." }, { id: "urgency", label: "உடனே செயல்பட அழுத்தம் தருகிறார்", explanation: "அவசரம் அழைப்பாளரைத் தனியாகச் சரிபார்க்கும் நேரத்தைக் குறைக்கலாம்." }, { id: "unverified", label: "அழைப்பாளரின் அடையாளம் சரிபார்க்கப்படவில்லை", explanation: "அழைப்பாளர் அடையாளத்தைப் போலியாகக் காட்டலாம். அழைப்பை முடித்து வங்கியை நீங்களே தொடர்புகொள்ளுங்கள்." }], safeActions: ["OTP அல்லது PIN பகிர வேண்டாம்.", "அழைப்பை முடித்து வங்கியின் அதிகாரப்பூர்வ செயலி அல்லது நீங்களே கண்டறிந்த எண்ணைப் பயன்படுத்துங்கள்."] },
      { id: "delivery-fee", categoryId: "delivery-messages", category: "விநியோகச் செய்திகள்", title: "கட்டணம் செலுத்தும் வரை பார்சல் நிறுத்தி வைக்கப்பட்டுள்ளது", duration: "3", level: "தொடக்கநிலை", goal: "எதிர்பாராத விநியோகக் கட்டணம் செலுத்தும் முன் நின்று சரிபார்த்தல்.", scenario: "உங்களுக்கான பார்சல் நிறுத்தி வைக்கப்பட்டுள்ளதாகச் செய்தி கூறுகிறது. இன்று சிறிய விடுவிப்புக் கட்டணம் செலுத்தச் சொல்லி, விரைவாகச் செயல்படாவிட்டால் திருப்பி அனுப்பப்படும் என்கிறது.", warningSigns: [{ id: "fee", label: "எதிர்பாராத கட்டணம் கேட்கப்படுகிறது", explanation: "சிறிய கட்டணம் கூட கட்டண விவரங்களைப் பெறவோ தொடர்ந்து பணம் கேட்கவோ பயன்படலாம்." }, { id: "urgency", label: "இன்றே செலுத்த அழுத்தம் தரப்படுகிறது", explanation: "குறுகிய காலக்கெடு இருந்தால் வேறு அதிகாரப்பூர்வ வழியில் சரிபார்க்க நின்று கொள்ளுங்கள்." }, { id: "unverified", label: "அனுப்புநரும் பார்சலும் சரிபார்க்கப்படவில்லை", explanation: "விற்பனையாளர் செயலியில் ஆர்டரைப் பாருங்கள் அல்லது விநியோக நிறுவனத்தை நீங்களே தொடர்புகொள்ளுங்கள்." }], safeActions: ["எதிர்பாராத செய்தி வழியாகப் பணம் செலுத்த வேண்டாம்.", "விற்பனையாளர் செயலியில் ஆர்டரைச் சரிபார்க்கவும் அல்லது நிறுவனத்தைத் தனியாகத் தொடர்புகொள்ளவும்."] },
    ],
    quiz: [
      { question: "எதிர்பாராத வேலை அல்லது வங்கி கோரிக்கையை எப்படிச் சரிபார்ப்பது?", choices: ["செய்தியில் உள்ள எண்ணுக்குப் பதிலளித்தல்", "நீங்களே கண்டறிந்த தொடர்பு விவரங்களைப் பயன்படுத்துதல்", "அழைப்பாளர் அடையாளத்தை நம்புதல்"], answer: 1, explanation: "அதிகாரப்பூர்வ செயலி, அட்டை, அறிக்கை அல்லது நீங்களே கண்டறிந்த தொடர்பு விவரங்களைப் பயன்படுத்துங்கள்." },
      { question: "பிரச்சினையை நிறுத்த OTP சொல்லுமாறு ஒருவர் கேட்டால்?", choices: ["அதிகாரப்பூர்வமாகத் தோன்றினால் பகிர்தல்", "முதல் சில இலக்கங்களை மட்டும் பகிர்தல்", "பகிராமல் வங்கியைத் தனியாகத் தொடர்புகொள்ளுதல்"], answer: 2, explanation: "OTP மற்றும் PIN-ஐ ரகசியமாக வைத்திருங்கள். கவலை இருந்தால் நம்பகமான வழியில் வங்கியைத் தொடர்புகொள்ளுங்கள்." },
      { question: "எதிர்பாராத கட்டணத்தை இன்றே செலுத்தச் செய்தி வற்புறுத்தினால்?", choices: ["நின்று, செலுத்தும் முன் சரிபார்த்தல்", "அபராதத்தைத் தவிர்க்க விரைவாகச் செலுத்துதல்", "நண்பர்களுக்கு அனுப்பி அவர்களையும் செலுத்தச் சொல்லுதல்"], answer: 0, explanation: "அழுத்தத்தில் பணம் செலுத்த வேண்டாம். முதலில் கோரிக்கையைத் தனியாகச் சரிபார்க்கவும்." },
    ],
  },
};

export const academyCopy = copy;
