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
  syncProgress: string;
  syncProgressHelp: string;
  syncSignIn: string;
  syncSaved: string;
  syncUnavailable: string;
  deleteProgress: string;
  confirmDeleteProgress: string;
  educationalOnly: string;
  catalogueEyebrow: string;
  catalogueTitle: string;
  catalogueIntro: string;
  privacyTitle: string;
  privacyBody: string;
  syncSignInShort: string;
  signIn: string;
  clearDeviceProgress: string;
  confirmClearDevice: string;
  deviceProgressCleared: string;
  continueLearning: string;
  resume: string;
  reviewLesson: string;
  safeSimulation: string;
  notStarted: string;
  inProgress: string;
  completedStatus: string;
  showing: string;
  noLessonsTitle: string;
  noLessonsHint: string;
  clearFilters: string;
  lessonsHeading: string;
  durationLevel: string;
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
    progress: "Lessons completed",
    progressPrivate: "Quiz answers and scores stay in this page session. Lesson completion sync is optional.",
    syncProgress: "Save completed lessons to my account across devices",
    syncProgressHelp: "Check to load and sync saved lesson completions. Only completion is stored, never quiz answers or scores. Uncheck or use Delete saved progress to erase them.",
    syncSignIn: "Sign in to optionally save completed lessons across devices. Learning is available without an account.",
    syncSaved: "Your completed lessons are synced to your account.",
    syncUnavailable: "Progress sync is unavailable right now. Your saved progress may be out of date; try again later.",
    deleteProgress: "Delete saved progress",
    confirmDeleteProgress: "Delete all saved lesson progress? This cannot be undone.",
    educationalOnly: "Educational practice only. Do not use a quiz score as proof that a message or offer is safe.",
    catalogueEyebrow: "Scam Academy · Free safety lessons",
    catalogueTitle: "Learn to spot scams at your own pace",
    catalogueIntro: "Short, practical guides using safe, simulated examples. They never include real or clickable scam links.",
    privacyTitle: "Your learning progress is private and saved on this device.",
    privacyBody: "Only which lessons you completed and the last lesson you opened are saved, never quiz answers or scores.",
    syncSignInShort: "Sign in only if you want to sync completed lessons across devices.",
    signIn: "Sign in",
    clearDeviceProgress: "Clear progress on this device",
    confirmClearDevice: "Clear the lesson progress saved on this device? This cannot be undone.",
    deviceProgressCleared: "Progress on this device was cleared.",
    continueLearning: "Continue learning",
    resume: "Resume lesson",
    reviewLesson: "Review lesson",
    safeSimulation: "Safe simulation",
    notStarted: "Not started",
    inProgress: "In progress",
    completedStatus: "Completed",
    showing: "Showing {shown} of {total} lessons",
    noLessonsTitle: "No matching lessons found",
    noLessonsHint: "Try clearing your search or choosing All topics.",
    clearFilters: "Clear filters",
    lessonsHeading: "Lessons",
    durationLevel: "{duration} min • {level}",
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
      {
        id: "investment-promise",
        categoryId: "investment",
        category: "Investment schemes",
        title: "Guaranteed weekly investment returns",
        duration: "4",
        level: "Beginner",
        goal: "Recognize unrealistic return promises and pressure to recruit others.",
        scenario: "A fictional online group promises a guaranteed 15% return every week. A member says their first small withdrawal worked, then urges you to transfer more money to a personal account and invite friends to unlock larger withdrawals.",
        warningSigns: [
          { id: "guarantee", label: "A high return is described as guaranteed", explanation: "Investments carry risk. A large, certain return in a short time is a reason to pause and verify." },
          { id: "recruit", label: "You are asked to recruit friends", explanation: "Recruitment pressure can help a scheme grow before people discover they cannot withdraw." },
          { id: "personal-account", label: "Money is sent to a personal account", explanation: "Verify the provider and payment destination independently before transferring money." },
        ],
        safeActions: ["Do not transfer money under pressure or recruit others.", "Check the provider with the relevant official regulator using contact details you find independently."],
      },
      {
        id: "prize-fee",
        categoryId: "prize",
        category: "Prize messages",
        title: "A prize you did not enter to win",
        duration: "3",
        level: "Beginner",
        goal: "Spot advance-fee demands and verify unexpected prize claims.",
        scenario: "A fictional message says your number won a foreign-currency prize in a draw you do not remember entering. It asks you to pay a release fee and send personal and bank details before the prize can be delivered.",
        warningSigns: [
          { id: "unexpected", label: "You did not knowingly enter the draw", explanation: "Unexpected prize claims should be checked with the organization through an independently found official channel." },
          { id: "fee", label: "You must pay before receiving the prize", explanation: "A demand for money to release a prize is a common warning sign." },
          { id: "details", label: "Personal or banking details are requested", explanation: "Do not send identity or financial details to claim an unverified prize." },
        ],
        safeActions: ["Do not pay or send identity, banking, password, PIN, or OTP details.", "Contact the named organization through its official website or app that you locate independently."],
      },
      {
        id: "phishing-link",
        categoryId: "phishing",
        category: "Phishing messages",
        title: "A warning asks you to sign in through a link",
        duration: "3",
        level: "Beginner",
        goal: "Avoid credential theft from urgent account-warning messages.",
        scenario: "A fictional text says your bank account will be restricted today unless you confirm your details. It asks you to open a link and enter your online-banking sign-in information and one-time code.",
        warningSigns: [
          { id: "urgency", label: "A same-day threat pressures you to act", explanation: "Urgency can stop you from checking whether the message is genuine." },
          { id: "link", label: "The message directs you to a sign-in link", explanation: "A link in an unexpected warning can lead to a lookalike page. Do not use it to sign in." },
          { id: "credentials", label: "Sign-in details or a one-time code are requested", explanation: "Keep passwords and one-time codes private. A message is not a safe place to disclose them." },
        ],
        safeActions: ["Do not open the link or enter credentials or a one-time code.", "Open your bank's official app yourself or contact the bank using independently found details."],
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
    progress: "සම්පූර්ණ කළ පාඩම්",
    progressPrivate: "ප්‍රශ්නවලට දුන් පිළිතුරු සහ ලකුණු මෙම පිටුවේ සැසිය තුළ පමණක් පවතී. පාඩම් සමමුහුර්ත කිරීම විකල්පයකි.",
    syncProgress: "සම්පූර්ණ කළ පාඩම් මගේ ගිණුමේ උපාංග අතර සුරකින්න",
    syncProgressHelp: "සුරැකි පාඩම් ලබාගෙන සමමුහුර්ත කිරීමට මෙය තෝරන්න. සුරකින්නේ සම්පූර්ණ කළ බව පමණි; පිළිතුරු හෝ ලකුණු නොවේ. මකා දැමීමට ලකුණ ඉවත් කරන්න හෝ පහළ ඇති මකාදැමීමේ බොත්තම භාවිත කරන්න.",
    syncSignIn: "උපාංග අතර පාඩම් ප්‍රගතිය සුරැකීමට පිවිසෙන්න. ගිණුමක් නැතිවද ඉගෙන ගත හැක.",
    syncSaved: "ඔබේ සම්පූර්ණ කළ පාඩම් ඔබේ ගිණුම සමඟ සමමුහුර්ත කර ඇත.",
    syncUnavailable: "දැන් ප්‍රගතිය සමමුහුර්ත කළ නොහැක. ඔබේ සුරැකි ප්‍රගතිය යාවත්කාලීන නොවී තිබිය හැක. පසුව නැවත උත්සාහ කරන්න.",
    deleteProgress: "සුරැකි ප්‍රගතිය මකන්න",
    confirmDeleteProgress: "සුරැකි සියලු පාඩම් ප්‍රගතිය මකන්නද? මෙය නැවත හැරවිය නොහැක.",
    educationalOnly: "අධ්‍යාපනික පුහුණුවක් පමණි. පණිවිඩයක් ආරක්ෂිත බව තහවුරු කිරීමට ප්‍රශ්නාවලි ලකුණු භාවිත නොකරන්න.",
    catalogueEyebrow: "Scam Academy · නොමිලේ ආරක්ෂණ පාඩම්",
    catalogueTitle: "ඔබේම වේගයෙන් වංචා හඳුනා ගැනීමට ඉගෙන ගන්න",
    catalogueIntro: "ආරක්ෂිත, අනුකරණය කළ උදාහරණ භාවිත කරන කෙටි, ප්‍රායෝගික මාර්ගෝපදේශ. ඒවායේ සැබෑ හෝ ක්ලික් කළ හැකි වංචා සබැඳි කිසිවිටෙක නැත.",
    privacyTitle: "ඔබේ ඉගෙනුම් ප්‍රගතිය පුද්ගලික වන අතර මෙම උපාංගයේ සුරැකේ.",
    privacyBody: "ඔබ සම්පූර්ණ කළ පාඩම් සහ අවසන් වරට විවෘත කළ පාඩම පමණක් සුරැකේ; ප්‍රශ්නාවලි පිළිතුරු හෝ ලකුණු කිසිවිටෙක නොවේ.",
    syncSignInShort: "උපාංග අතර සම්පූර්ණ කළ පාඩම් සමමුහුර්ත කිරීමට අවශ්‍ය නම් පමණක් පුරනය වන්න.",
    signIn: "පුරනය වන්න",
    clearDeviceProgress: "මෙම උපාංගයේ ප්‍රගතිය මකන්න",
    confirmClearDevice: "මෙම උපාංගයේ සුරැකි පාඩම් ප්‍රගතිය මකන්නද? මෙය අහෝසි කළ නොහැක.",
    deviceProgressCleared: "මෙම උපාංගයේ ප්‍රගතිය මකා දමන ලදී.",
    continueLearning: "ඉගෙනීම දිගටම කරගෙන යන්න",
    resume: "පාඩම නැවත අරඹන්න",
    reviewLesson: "පාඩම සමාලෝචනය කරන්න",
    safeSimulation: "ආරක්ෂිත අනුකරණය",
    notStarted: "ආරම්භ කර නැත",
    inProgress: "සිදු වෙමින් පවතී",
    completedStatus: "සම්පූර්ණයි",
    showing: "පාඩම් {total}න් {shown}ක් පෙන්වයි",
    noLessonsTitle: "ගැළපෙන පාඩම් හමු නොවීය",
    noLessonsHint: "සෙවුම ඉවත් කිරීමට හෝ සියලු මාතෘකා තෝරා ගැනීමට උත්සාහ කරන්න.",
    clearFilters: "පෙරහන් ඉවත් කරන්න",
    lessonsHeading: "පාඩම්",
    durationLevel: "මිනිත්තු {duration} • {level}",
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
    progress: "முடித்த பாடங்கள்",
    progressPrivate: "வினா பதில்களும் மதிப்பெண்களும் இந்தப் பக்க அமர்வில் மட்டுமே இருக்கும். பாட ஒத்திசைவு விருப்பமானது.",
    syncProgress: "முடித்த பாடங்களை என் கணக்கில் சாதனங்களுக்கு இடையே சேமிக்கவும்",
    syncProgressHelp: "சேமித்த பாடங்களை ஏற்றி ஒத்திசைக்க இதைத் தேர்ந்தெடுக்கவும். முடித்த தகவல் மட்டும் சேமிக்கப்படும்; பதில்களும் மதிப்பெண்களும் அல்ல. நீக்கத் தேர்வை நீக்கவும் அல்லது கீழே உள்ள நீக்கு பொத்தானைப் பயன்படுத்தவும்.",
    syncSignIn: "சாதனங்களுக்கு இடையே முடித்த பாடங்களைச் சேமிக்க உள்நுழையவும். கணக்கு இல்லாமலும் கற்கலாம்.",
    syncSaved: "முடித்த பாடங்கள் உங்கள் கணக்குடன் ஒத்திசைக்கப்பட்டுள்ளன.",
    syncUnavailable: "இப்போது முன்னேற்றத்தை ஒத்திசைக்க முடியவில்லை. சேமித்த முன்னேற்றம் புதுப்பிக்கப்படாமல் இருக்கலாம்; பின்னர் மீண்டும் முயற்சிக்கவும்.",
    deleteProgress: "சேமித்த முன்னேற்றத்தை நீக்கு",
    confirmDeleteProgress: "சேமித்த எல்லா பாட முன்னேற்றத்தையும் நீக்கவா? இதை மீட்டெடுக்க முடியாது.",
    educationalOnly: "கல்விப் பயிற்சி மட்டுமே. ஒரு செய்தி அல்லது சலுகை பாதுகாப்பானது என்பதற்குச் சான்றாக வினாடி வினா மதிப்பெண்ணைப் பயன்படுத்த வேண்டாம்.",
    catalogueEyebrow: "Scam Academy · இலவச பாதுகாப்புப் பாடங்கள்",
    catalogueTitle: "உங்கள் வேகத்தில் மோசடிகளைக் கண்டறியக் கற்றுக்கொள்ளுங்கள்",
    catalogueIntro: "பாதுகாப்பான, உருவகப்படுத்தப்பட்ட உதாரணங்களைப் பயன்படுத்தும் குறுகிய, நடைமுறை வழிகாட்டிகள். அவற்றில் உண்மையான அல்லது கிளிக் செய்யக்கூடிய மோசடி இணைப்புகள் ஒருபோதும் இல்லை.",
    privacyTitle: "உங்கள் கற்றல் முன்னேற்றம் தனிப்பட்டது; இந்தச் சாதனத்தில் சேமிக்கப்படுகிறது.",
    privacyBody: "நீங்கள் முடித்த பாடங்களும் கடைசியாகத் திறந்த பாடமும் மட்டுமே சேமிக்கப்படும்; வினாடி வினா பதில்களோ மதிப்பெண்களோ ஒருபோதும் இல்லை.",
    syncSignInShort: "சாதனங்களுக்கு இடையே முடித்த பாடங்களை ஒத்திசைக்க விரும்பினால் மட்டுமே உள்நுழையுங்கள்.",
    signIn: "உள்நுழைக",
    clearDeviceProgress: "இந்தச் சாதனத்திலுள்ள முன்னேற்றத்தை அழிக்கவும்",
    confirmClearDevice: "இந்தச் சாதனத்தில் சேமிக்கப்பட்ட பாட முன்னேற்றத்தை அழிக்கவா? இதைத் திரும்பப் பெற முடியாது.",
    deviceProgressCleared: "இந்தச் சாதனத்திலுள்ள முன்னேற்றம் அழிக்கப்பட்டது.",
    continueLearning: "தொடர்ந்து கற்றுக்கொள்ளுங்கள்",
    resume: "பாடத்தைத் தொடரவும்",
    reviewLesson: "பாடத்தை மீளாய்வு செய்யவும்",
    safeSimulation: "பாதுகாப்பான உருவகப்படுத்தல்",
    notStarted: "தொடங்கவில்லை",
    inProgress: "நடைபெறுகிறது",
    completedStatus: "முடிந்தது",
    showing: "{total} பாடங்களில் {shown} காட்டப்படுகின்றன",
    noLessonsTitle: "பொருந்தும் பாடங்கள் எதுவும் இல்லை",
    noLessonsHint: "தேடலை அழிக்கவும் அல்லது அனைத்து தலைப்புகளையும் தேர்ந்தெடுக்கவும்.",
    clearFilters: "வடிகட்டிகளை அழிக்கவும்",
    lessonsHeading: "பாடங்கள்",
    durationLevel: "{duration} நிமிடம் • {level}",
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

const addedLessonTranslations: Partial<Record<Locale, Lesson[]>> = {
  si: [
    {
      id: "investment-promise", categoryId: "investment", category: "ආයෝජන යෝජනා",
      title: "සෑම සතියකම සහතික ලාභයක්",
      duration: "4", level: "මූලික", goal: "අසාමාන්‍ය ලාභ පොරොන්දු සහ වෙනත් අය බඳවා ගැනීමේ පීඩනය හඳුනාගන්න.",
      scenario: "කල්පිත අන්තර්ජාල කණ්ඩායමක් සෑම සතියකම 15%ක සහතික ලාභයක් පොරොන්දු වේ. කෙනෙකු මුලින් කුඩා මුදලක් ආපසු ලබාගත් බව පවසයි. ඉන්පසු වැඩි මුදලක් පුද්ගලික ගිණුමකට යවා මිතුරන්ට ආරාධනා කළොත් පමණක් විශාල මුදලක් ලබාගත හැකි බව කියයි.",
      warningSigns: [
        { id: "guarantee", label: "කෙටි කාලයකින් ඉහළ සහතික ලාභයක් පොරොන්දු වේ", explanation: "ආයෝජනවල අවදානමක් ඇත. කෙටි කාලයකින් විශාල සහතික ලාභයක් පොරොන්දු වීම නතර වී පරීක්ෂා කළ යුතු ලකුණකි." },
        { id: "recruit", label: "මිතුරන් බඳවා ගන්නැයි කියයි", explanation: "මුදල් ආපසු ලබාගැනීමේ ගැටලු හෙළි වීමට පෙර යෝජනාව තවත් පුද්ගලයන් අතර පැතිරවීමට මෙය භාවිත විය හැක." },
        { id: "personal-account", label: "පුද්ගලික ගිණුමකට මුදල් යවන්නැයි කියයි", explanation: "මුදල් යැවීමට පෙර ආයතනය සහ ගෙවීම් ගිණුම ස්වාධීනව තහවුරු කරන්න." },
      ],
      safeActions: ["පීඩනයක් යටතේ මුදල් නොයවන්න, වෙනත් අයද බඳවා නොගන්න.", "ඔබම සොයාගත් නිල සම්බන්ධතා මඟින් අදාළ නියාමකයාගෙන් ආයතනය තහවුරු කරන්න."],
    },
    {
      id: "prize-fee", categoryId: "prize", category: "ත්‍යාග පණිවිඩ",
      title: "ඔබ ඇතුළත් නොවූ තරගයක ත්‍යාගයක්",
      duration: "3", level: "මූලික", goal: "ත්‍යාගයක් ලබාගැනීමට පෙර මුදල් ඉල්ලීම සහ නොසිතූ දිනුම් ඇදීමක් හඳුනාගන්න.",
      scenario: "කල්පිත පණිවිඩයක් ඔබ ඇතුළත් වූ බව මතක නැති දිනුම් ඇදීමකින් විදේශ මුදලින් ත්‍යාගයක් ලැබී ඇති බව කියයි. ත්‍යාගය එවීමට පෙර මුදාහැරීමේ ගාස්තුවක් ගෙවා පුද්ගලික සහ බැංකු තොරතුරු එවන්නැයි ඉල්ලයි.",
      warningSigns: [
        { id: "unexpected", label: "ඔබ තරගයට ඇතුළත් වූ බව නොදනී", explanation: "නොසිතූ ත්‍යාගයක් නම් ස්වාධීනව සොයාගත් නිල මාර්ගයකින් ආයතනයෙන් තහවුරු කරන්න." },
        { id: "fee", label: "ත්‍යාගය ලැබීමට පෙර ගෙවීමක් ඉල්ලයි", explanation: "ත්‍යාගයක් ලබාදීමට මුදල් ඉල්ලීම පොදු අනතුරු ඇඟවීමේ ලකුණකි." },
        { id: "details", label: "පුද්ගලික හෝ බැංකු තොරතුරු ඉල්ලයි", explanation: "තහවුරු නොකළ ත්‍යාගයක් සඳහා හැඳුනුම්පත් හෝ මූල්‍ය තොරතුරු නොයවන්න." },
      ],
      safeActions: ["මුදල් හෝ හැඳුනුම්පත්, බැංකු, මුරපද, PIN හෝ OTP තොරතුරු නොයවන්න.", "ඔබම සොයාගත් නිල වෙබ් අඩවිය හෝ යෙදුම හරහා ආයතනය අමතන්න."],
    },
    {
      id: "phishing-link", categoryId: "phishing", category: "තොරතුරු සොරකම් කරන පණිවිඩ",
      title: "සබැඳියකින් පිවිසෙන්නැයි කියන ගිණුම් අනතුරු ඇඟවීමක්",
      duration: "3", level: "මූලික", goal: "හදිසි ගිණුම් අනතුරු ඇඟවීම් හරහා පිවිසුම් තොරතුරු සොරකම් කිරීමෙන් වළකින්න.",
      scenario: "කල්පිත කෙටි පණිවිඩයක් අදම ඔබේ බැංකු ගිණුම සීමා කරන බව කියයි. තොරතුරු තහවුරු කිරීමට සබැඳියක් විවෘත කර අන්තර්ජාල බැංකු පිවිසුම් තොරතුරු සහ එක්වර කේතය ඇතුළත් කරන්නැයි ඉල්ලයි.",
      warningSigns: [
        { id: "urgency", label: "අදම ක්‍රියා නොකළොත් හානියක් වන බවට පීඩනයක් දෙයි", explanation: "හදිසියක් පෙන්වීමෙන් පණිවිඩය සැබෑදැයි පරීක්ෂා කිරීමට ඇති කාලය අඩු කළ හැක." },
        { id: "link", label: "පිවිසුම් සබැඳියක් භාවිත කරන්නැයි කියයි", explanation: "නොසිතූ පණිවිඩයක සබැඳියක් ව්‍යාජ වෙබ් පිටුවකට ගෙන යා හැක. එයින් පිවිසෙන්න එපා." },
        { id: "credentials", label: "මුරපද හෝ එක්වර කේතයක් ඉල්ලයි", explanation: "මුරපද සහ එක්වර කේත රහසිගතව තබාගන්න. පණිවිඩයකින් ඒවා ලබා නොදෙන්න." },
      ],
      safeActions: ["සබැඳිය විවෘත නොකරන්න; පිවිසුම් තොරතුරු හෝ එක්වර කේත ඇතුළත් නොකරන්න.", "ඔබේ බැංකුවේ නිල යෙදුම ඔබම විවෘත කරන්න හෝ ස්වාධීනව සොයාගත් තොරතුරකින් අමතන්න."],
    },
  ],
  ta: [
    {
      id: "investment-promise", categoryId: "investment", category: "முதலீட்டுத் திட்டங்கள்",
      title: "ஒவ்வொரு வாரமும் உறுதியான முதலீட்டு வருமானம்",
      duration: "4", level: "ஆரம்பநிலை", goal: "அசாதாரண வருமான வாக்குறுதிகளையும் பிறரைச் சேர்க்கும் அழுத்தத்தையும் அறிதல்.",
      scenario: "ஒரு கற்பனை இணையக் குழு ஒவ்வொரு வாரமும் உறுதியான 15% வருமானம் தருவதாகக் கூறுகிறது. ஒருவர் முதலில் சிறிய தொகையைப் பெற்றதாகச் சொல்கிறார். பின்னர் பெரிய தொகையைப் பெற அதிகப் பணத்தைத் தனிநபர் கணக்கிற்கு அனுப்பி நண்பர்களையும் அழைக்குமாறு வற்புறுத்துகிறார்.",
      warningSigns: [
        { id: "guarantee", label: "குறுகிய காலத்தில் அதிக வருமானம் உறுதி என்கிறது", explanation: "முதலீடுகளில் அபாயம் உண்டு. குறுகிய காலத்தில் பெரிய உறுதியான வருமானம் எனக் கூறினால் நின்று சரிபார்க்கவும்." },
        { id: "recruit", label: "நண்பர்களைச் சேர்க்குமாறு கேட்கிறது", explanation: "பணம் திரும்பப் பெறுவதில் சிக்கல் தெரியுமுன் திட்டத்தைப் பரப்ப இது பயன்படுத்தப்படலாம்." },
        { id: "personal-account", label: "தனிநபர் கணக்கிற்கு பணம் அனுப்புமாறு கேட்கிறது", explanation: "பணம் அனுப்பும் முன் வழங்குநரையும் கணக்கையும் தனியாகச் சரிபார்க்கவும்." },
      ],
      safeActions: ["அழுத்தத்தில் பணம் அனுப்பவோ பிறரைச் சேர்க்கவோ வேண்டாம்.", "நீங்களே கண்டறிந்த அதிகாரப்பூர்வ தொடர்பு வழியாக உரிய கட்டுப்பாட்டு அமைப்பிடம் வழங்குநரைச் சரிபார்க்கவும்."],
    },
    {
      id: "prize-fee", categoryId: "prize", category: "பரிசுச் செய்திகள்",
      title: "நீங்கள் பங்கேற்காத போட்டியில் பரிசு",
      duration: "3", level: "ஆரம்பநிலை", goal: "பரிசைப் பெற முன்பணம் கேட்பதையும் எதிர்பாராத வெற்றிச் செய்தியையும் அறிதல்.",
      scenario: "நீங்கள் நினைவில் இல்லாத ஒரு குலுக்கலில் வெளிநாட்டு நாணயப் பரிசு வென்றதாக ஒரு கற்பனைச் செய்தி கூறுகிறது. பரிசை அனுப்புவதற்கு முன் விடுவிப்புக் கட்டணம் செலுத்தி தனிப்பட்ட மற்றும் வங்கி விவரங்களை அனுப்புமாறு கேட்கிறது.",
      warningSigns: [
        { id: "unexpected", label: "நீங்கள் அந்தப் போட்டியில் பங்கேற்றதாகத் தெரியவில்லை", explanation: "எதிர்பாராத பரிசை, நீங்களே கண்டறிந்த அதிகாரப்பூர்வ வழியில் நிறுவனத்திடம் சரிபார்க்கவும்." },
        { id: "fee", label: "பரிசைப் பெறுவதற்கு முன் பணம் கேட்கிறது", explanation: "பரிசை விடுவிக்கப் பணம் கேட்பது பொதுவான எச்சரிக்கை அறிகுறி." },
        { id: "details", label: "தனிப்பட்ட அல்லது வங்கி விவரங்களைக் கேட்கிறது", explanation: "சரிபார்க்காத பரிசுக்காக அடையாள அல்லது நிதி விவரங்களை அனுப்ப வேண்டாம்." },
      ],
      safeActions: ["பணம் அல்லது அடையாள, வங்கி, கடவுச்சொல், PIN, OTP விவரங்களை அனுப்ப வேண்டாம்.", "நீங்களே கண்டறிந்த அதிகாரப்பூர்வ இணையதளம் அல்லது செயலி வழியாக நிறுவனத்தைத் தொடர்புகொள்ளவும்."],
    },
    {
      id: "phishing-link", categoryId: "phishing", category: "தகவல் திருடும் செய்திகள்",
      title: "இணைப்பு வழியாக உள்நுழையச் சொல்லும் எச்சரிக்கை",
      duration: "3", level: "ஆரம்பநிலை", goal: "அவசரக் கணக்கு எச்சரிக்கை மூலம் உள்நுழைவு விவரங்கள் திருடப்படுவதைத் தவிர்த்தல்.",
      scenario: "உங்கள் வங்கிக் கணக்கு இன்று முடக்கப்படும் என்று ஒரு கற்பனை குறுஞ்செய்தி கூறுகிறது. விவரங்களை உறுதிப்படுத்த இணைப்பைத் திறந்து இணைய வங்கி உள்நுழைவு விவரங்களையும் ஒருமுறை கடவுக்குறியீட்டையும் உள்ளிடச் சொல்கிறது.",
      warningSigns: [
        { id: "urgency", label: "இன்றே செயல்படாவிட்டால் பாதிப்பு என அழுத்தம் தருகிறது", explanation: "அவசரம் காட்டுவது செய்தி உண்மையா எனச் சரிபாரிக்க நேரமில்லாமல் செய்யலாம்." },
        { id: "link", label: "உள்நுழைவு இணைப்பைப் பயன்படுத்தச் சொல்கிறது", explanation: "எதிர்பாராத எச்சரிக்கையில் உள்ள இணைப்பு போலி பக்கத்திற்கு அழைத்துச் செல்லலாம். அதில் உள்நுழைய வேண்டாம்." },
        { id: "credentials", label: "கடவுச்சொல் அல்லது ஒருமுறை குறியீட்டைக் கேட்கிறது", explanation: "கடவுச்சொற்களையும் ஒருமுறை குறியீடுகளையும் ரகசியமாக வைத்திருங்கள். செய்தியில் அவற்றை வழங்க வேண்டாம்." },
      ],
      safeActions: ["இணைப்பைத் திறக்கவோ உள்நுழைவு விவரங்கள் அல்லது குறியீட்டை உள்ளிடவோ வேண்டாம்.", "வங்கியின் அதிகாரப்பூர்வ செயலியை நீங்களே திறக்கவும் அல்லது தனியாகக் கண்டறிந்த தொடர்பு விவரத்தைப் பயன்படுத்தவும்."],
    },
  ],
};

for (const locale of ["si", "ta"] as const) {
  copy[locale].lessons.push(...(addedLessonTranslations[locale] ?? []));
}

export const academyCopy = copy;
