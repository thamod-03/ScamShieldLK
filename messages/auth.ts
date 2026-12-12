import type { Locale } from "../lib/i18n/catalog";

/** Account creation, email verification and password reset. Sinhala and Tamil are draft. */
export type AuthCopy = {
  usernameLabel: string;
  usernameHint: string;
  usernamePlaceholder: string;
  usernameIssues: { invalid: string; reserved: string; taken: string };
  usernameAvailable: string;
  usernameChecking: string;
  usernameCheckUnavailable: string;
  accountUsernameTitle: string;
  accountUsernameNone: string;
  accountUsernamePrivacy: string;
  saveUsername: string;
  usernameSaved: string;
  tabsLabel: string;
  tabSignIn: string;
  tabCreate: string;
  forgotLink: string;
  signUpTitle: string;
  signUpIntro: string;
  signUpHeading: string;
  passwordLabel: string;
  confirmPasswordLabel: string;
  newPasswordPlaceholder: string;
  confirmPasswordPlaceholder: string;
  passwordRules: string;
  verifyNote: string;
  createButton: string;
  creating: string;
  sentTitle: string;
  signUpSent: string;
  signUpSentExisting: string;
  resendButton: string;
  sending: string;
  resent: string;
  invalidEmail: string;
  passwordIssues: { too_short: string; too_long: string; needs_letter_and_number: string; mismatch: string; weak: string };
  rateLimited: string;
  signUpUnavailable: string;
  genericError: string;
  signInUnconfirmed: string;
  verified: string;
  linkInvalid: string;
  forgotTitle: string;
  forgotIntro: string;
  sendResetLink: string;
  forgotSent: string;
  emailUnavailable: string;
  backToSignIn: string;
  resetTitle: string;
  resetIntro: string;
  newPasswordLabel: string;
  confirmNewPasswordLabel: string;
  savePassword: string;
  saving: string;
  passwordUpdated: string;
  resetExpired: string;
  requestNewLink: string;
  samePassword: string;
  reauth: string;
  checkingLink: string;
  confirmTitle: string;
  confirmIntroSignup: string;
  confirmIntroRecovery: string;
  confirmButton: string;
  continueButton: string;
  confirming: string;
  confirmWhy: string;
  confirmMissing: string;
};

export const authCopy: Record<Locale, AuthCopy> = {
  en: {
    usernameLabel: "Username",
    usernameHint: "3–20 characters: lowercase letters, numbers and underscores, with at least one letter. ScamShield LK uses this instead of your email address. Do not use your real name or phone number.",
    usernamePlaceholder: "for example, careful_reader",
    usernameIssues: {
      invalid: "Use 3–20 lowercase letters, numbers or underscores, including at least one letter.",
      reserved: "This username could be mistaken for staff or an official body. Choose another.",
      taken: "This username is already taken. Choose another.",
    },
    usernameAvailable: "This username is available.",
    usernameChecking: "Checking username…",
    usernameCheckUnavailable: "Usernames cannot be checked right now. Try again later.",
    accountUsernameTitle: "Username",
    accountUsernameNone: "You have not chosen a username yet. Choose one so ScamShield LK can refer to you without using your email address.",
    accountUsernamePrivacy: "Your username is never shown on public pages.",
    saveUsername: "Save username",
    usernameSaved: "Username saved.",
    tabsLabel: "Account options",
    tabSignIn: "Sign in",
    tabCreate: "Create account",
    forgotLink: "Forgot password?",
    signUpTitle: "Create an account",
    signUpIntro: "Accounts are optional. Create one only if you want to save your Scam Academy progress across devices.",
    signUpHeading: "Create your account",
    passwordLabel: "Password",
    confirmPasswordLabel: "Confirm password",
    newPasswordPlaceholder: "Create a password",
    confirmPasswordPlaceholder: "Re-enter your password",
    passwordRules: "At least 8 characters, including a letter and a number. Do not reuse your banking or email password.",
    verifyNote: "We will email you a link to confirm your address before you can sign in.",
    createButton: "Create account",
    creating: "Creating account…",
    sentTitle: "Check your email",
    signUpSent: "If this address can be registered, we have sent a verification link to {email}. Open the link to finish creating your account. If it does not arrive in a few minutes, check your spam folder or send it again.",
    signUpSentExisting: "Already have an account with this email? Sign in, or reset your password.",
    resendButton: "Send the link again",
    sending: "Sending…",
    resent: "If a verification is waiting for this address, we have sent a new link.",
    invalidEmail: "Enter a valid email address, like name@example.com.",
    passwordIssues: {
      too_short: "Use at least 8 characters.",
      too_long: "Use a shorter password (72 characters or fewer).",
      needs_letter_and_number: "Include at least one letter and one number.",
      mismatch: "The two passwords do not match.",
      weak: "This password is too easy to guess. Choose a different one.",
    },
    rateLimited: "Too many attempts. Wait a few minutes, then try again.",
    signUpUnavailable: "Account creation is not available right now. Try again later.",
    genericError: "Something went wrong. Please try again.",
    signInUnconfirmed: "Confirm your email address before signing in. Open the verification link we sent you, or send a new one.",
    verified: "Your email address is confirmed.",
    linkInvalid: "That link is invalid or has expired. Links can only be used once.",
    forgotTitle: "Reset your password",
    forgotIntro: "Enter the email address for your account. We will send you a link to choose a new password.",
    sendResetLink: "Send reset link",
    forgotSent: "If an account exists for {email}, we have sent a password reset link. It may take a few minutes to arrive.",
    emailUnavailable: "Email links cannot be sent right now. Try again later.",
    backToSignIn: "Back to sign in",
    resetTitle: "Choose a new password",
    resetIntro: "Enter a new password for your ScamShield LK account.",
    newPasswordLabel: "New password",
    confirmNewPasswordLabel: "Confirm new password",
    savePassword: "Save new password",
    saving: "Saving…",
    passwordUpdated: "Your password has been changed. Other devices signed in to this account have been signed out.",
    resetExpired: "This password reset link is invalid or has expired. Request a new one.",
    requestNewLink: "Request a new link",
    samePassword: "Choose a password that is different from your current one.",
    reauth: "For your security, sign in again before changing your password.",
    checkingLink: "Checking your link…",
    confirmTitle: "One more step",
    confirmIntroSignup: "Select the button below to confirm your email address.",
    confirmIntroRecovery: "Select the button below to continue and choose a new password.",
    confirmButton: "Confirm email address",
    continueButton: "Continue",
    confirming: "Confirming…",
    confirmWhy: "We ask you to press this button so that automatic email link scanners cannot use your one-time link.",
    confirmMissing: "This link is incomplete. Open the link from your email again, or request a new one.",
  },
  si: {
    usernameLabel: "පරිශීලක නාමය",
    usernameHint: "අක්ෂර 3–20: කුඩා ඉංග්‍රීසි අකුරු, අංක සහ යටි ඉරි, අවම වශයෙන් එක් අකුරක් සමඟ. ScamShield LK ඔබගේ ඊමේල් ලිපිනය වෙනුවට මෙය භාවිත කරයි. ඔබගේ සැබෑ නම හෝ දුරකථන අංකය භාවිත නොකරන්න.",
    usernamePlaceholder: "උදා: careful_reader",
    usernameIssues: {
      invalid: "අවම වශයෙන් එක් අකුරක් ඇතුළුව කුඩා අකුරු, අංක හෝ යටි ඉරි 3–20ක් භාවිත කරන්න.",
      reserved: "මෙම පරිශීලක නාමය කාර්ය මණ්ඩලයක් හෝ නිල ආයතනයක් ලෙස වරදවා වටහා ගත හැක. වෙනත් එකක් තෝරන්න.",
      taken: "මෙම පරිශීලක නාමය දැනටමත් භාවිතයේ ඇත. වෙනත් එකක් තෝරන්න.",
    },
    usernameAvailable: "මෙම පරිශීලක නාමය ලබාගත හැක.",
    usernameChecking: "පරිශීලක නාමය පරීක්ෂා කරමින්…",
    usernameCheckUnavailable: "දැනට පරිශීලක නාම පරීක්ෂා කළ නොහැක. පසුව නැවත උත්සාහ කරන්න.",
    accountUsernameTitle: "පරිශීලක නාමය",
    accountUsernameNone: "ඔබ තවම පරිශීලක නාමයක් තෝරා නැත. ඔබගේ ඊමේල් ලිපිනය භාවිත නොකර ScamShield LK හට ඔබ හඳුන්වා දීමට එකක් තෝරන්න.",
    accountUsernamePrivacy: "ඔබගේ පරිශීලක නාමය කිසිවිටෙක පොදු පිටුවල නොපෙන්වයි.",
    saveUsername: "පරිශීලක නාමය සුරකින්න",
    usernameSaved: "පරිශීලක නාමය සුරැකිණි.",
    tabsLabel: "ගිණුම් විකල්ප",
    tabSignIn: "පුරනය වන්න",
    tabCreate: "ගිණුමක් සාදන්න",
    forgotLink: "මුරපදය අමතකද?",
    signUpTitle: "ගිණුමක් සාදන්න",
    signUpIntro: "ගිණුමක් අත්‍යවශ්‍ය නොවේ. උපාංග අතර Scam Academy ප්‍රගතිය සුරැකීමට අවශ්‍ය නම් පමණක් එකක් සාදන්න.",
    signUpHeading: "ඔබගේ ගිණුම සාදන්න",
    passwordLabel: "මුරපදය",
    confirmPasswordLabel: "මුරපදය තහවුරු කරන්න",
    newPasswordPlaceholder: "මුරපදයක් සාදන්න",
    confirmPasswordPlaceholder: "මුරපදය නැවත ඇතුළත් කරන්න",
    passwordRules: "අවම වශයෙන් අක්ෂර 8ක්, එක් අකුරක් සහ එක් අංකයක් ඇතුළුව. ඔබගේ බැංකු හෝ විද්‍යුත් තැපැල් මුරපදය නැවත භාවිත නොකරන්න.",
    verifyNote: "පුරනය වීමට පෙර ඔබගේ ලිපිනය තහවුරු කිරීමට අපි ඔබට සබැඳියක් ඊමේල් කරන්නෙමු.",
    createButton: "ගිණුම සාදන්න",
    creating: "ගිණුම සාදමින්…",
    sentTitle: "ඔබගේ ඊමේල් පරීක්ෂා කරන්න",
    signUpSent: "මෙම ලිපිනය ලියාපදිංචි කළ හැකි නම්, අපි {email} වෙත තහවුරු කිරීමේ සබැඳියක් යවා ඇත. ගිණුම සෑදීම අවසන් කිරීමට එම සබැඳිය විවෘත කරන්න. මිනිත්තු කිහිපයකින් නොලැබුණහොත් spam ෆෝල්ඩරය පරීක්ෂා කරන්න හෝ නැවත යවන්න.",
    signUpSentExisting: "මෙම ඊමේල් සමඟ දැනටමත් ගිණුමක් තිබේද? පුරනය වන්න, නැතහොත් මුරපදය යළි පිහිටුවන්න.",
    resendButton: "සබැඳිය නැවත යවන්න",
    sending: "යවමින්…",
    resent: "මෙම ලිපිනය සඳහා තහවුරු කිරීමක් බලාපොරොත්තුවෙන් සිටී නම්, අපි නව සබැඳියක් යවා ඇත.",
    invalidEmail: "name@example.com වැනි වලංගු ඊමේල් ලිපිනයක් ඇතුළත් කරන්න.",
    passwordIssues: {
      too_short: "අවම වශයෙන් අක්ෂර 8ක් භාවිත කරන්න.",
      too_long: "කෙටි මුරපදයක් භාවිත කරන්න (අක්ෂර 72 හෝ අඩු).",
      needs_letter_and_number: "අවම වශයෙන් එක් අකුරක් සහ එක් අංකයක් ඇතුළත් කරන්න.",
      mismatch: "මුරපද දෙක නොගැළපේ.",
      weak: "මෙම මුරපදය අනුමාන කිරීමට පහසුය. වෙනත් එකක් තෝරන්න.",
    },
    rateLimited: "උත්සාහයන් වැඩිය. මිනිත්තු කිහිපයක් රැඳී නැවත උත්සාහ කරන්න.",
    signUpUnavailable: "දැනට ගිණුම් සෑදීම ලබාගත නොහැක. පසුව නැවත උත්සාහ කරන්න.",
    genericError: "යමක් වැරදී ගියා. කරුණාකර නැවත උත්සාහ කරන්න.",
    signInUnconfirmed: "පුරනය වීමට පෙර ඔබගේ ඊමේල් ලිපිනය තහවුරු කරන්න. අප යැවූ තහවුරු කිරීමේ සබැඳිය විවෘත කරන්න, නැතහොත් නව එකක් යවන්න.",
    verified: "ඔබගේ ඊමේල් ලිපිනය තහවුරු කර ඇත.",
    linkInvalid: "එම සබැඳිය වලංගු නැත හෝ කල් ඉකුත් වී ඇත. සබැඳියක් භාවිත කළ හැක්කේ එක් වරක් පමණි.",
    forgotTitle: "ඔබගේ මුරපදය යළි පිහිටුවන්න",
    forgotIntro: "ඔබගේ ගිණුමේ ඊමේල් ලිපිනය ඇතුළත් කරන්න. නව මුරපදයක් තෝරා ගැනීමට අපි ඔබට සබැඳියක් යවන්නෙමු.",
    sendResetLink: "යළි පිහිටුවීමේ සබැඳිය යවන්න",
    forgotSent: "{email} සඳහා ගිණුමක් තිබේ නම්, අපි මුරපදය යළි පිහිටුවීමේ සබැඳියක් යවා ඇත. එය ලැබීමට මිනිත්තු කිහිපයක් ගත විය හැක.",
    emailUnavailable: "දැනට ඊමේල් සබැඳි යැවිය නොහැක. පසුව නැවත උත්සාහ කරන්න.",
    backToSignIn: "පුරනය වීමට ආපසු",
    resetTitle: "නව මුරපදයක් තෝරන්න",
    resetIntro: "ඔබගේ ScamShield LK ගිණුම සඳහා නව මුරපදයක් ඇතුළත් කරන්න.",
    newPasswordLabel: "නව මුරපදය",
    confirmNewPasswordLabel: "නව මුරපදය තහවුරු කරන්න",
    savePassword: "නව මුරපදය සුරකින්න",
    saving: "සුරකිමින්…",
    passwordUpdated: "ඔබගේ මුරපදය වෙනස් කර ඇත. මෙම ගිණුමට පුරනය වී සිටි අනෙක් උපාංග ඉවත් කර ඇත.",
    resetExpired: "මෙම මුරපද යළි පිහිටුවීමේ සබැඳිය වලංගු නැත හෝ කල් ඉකුත් වී ඇත. නව එකක් ඉල්ලන්න.",
    requestNewLink: "නව සබැඳියක් ඉල්ලන්න",
    samePassword: "ඔබගේ වත්මන් මුරපදයට වඩා වෙනස් මුරපදයක් තෝරන්න.",
    reauth: "ඔබගේ ආරක්ෂාව සඳහා, මුරපදය වෙනස් කිරීමට පෙර නැවත පුරනය වන්න.",
    checkingLink: "ඔබගේ සබැඳිය පරීක්ෂා කරමින්…",
    confirmTitle: "තවත් එක් පියවරක්",
    confirmIntroSignup: "ඔබගේ ඊමේල් ලිපිනය තහවුරු කිරීමට පහත බොත්තම තෝරන්න.",
    confirmIntroRecovery: "නව මුරපදයක් තෝරා ගැනීමට ඉදිරියට යාමට පහත බොත්තම තෝරන්න.",
    confirmButton: "ඊමේල් ලිපිනය තහවුරු කරන්න",
    continueButton: "ඉදිරියට",
    confirming: "තහවුරු කරමින්…",
    confirmWhy: "ස්වයංක්‍රීය ඊමේල් සබැඳි පරිලෝකන මෙවලම්වලට ඔබගේ එක් වරක් භාවිත කළ හැකි සබැඳිය භාවිත කළ නොහැකි වන පරිදි අපි මෙම බොත්තම එබීමට ඉල්ලා සිටිමු.",
    confirmMissing: "මෙම සබැඳිය අසම්පූර්ණයි. ඔබගේ ඊමේල් එකේ ඇති සබැඳිය නැවත විවෘත කරන්න, නැතහොත් නව එකක් ඉල්ලන්න.",
  },
  ta: {
    usernameLabel: "பயனர்பெயர்",
    usernameHint: "3–20 எழுத்துகள்: ஆங்கிலச் சிறிய எழுத்துகள், எண்கள், அடிக்கோடுகள், குறைந்தது ஓர் எழுத்துடன். ScamShield LK உங்கள் மின்னஞ்சல் முகவரிக்குப் பதிலாக இதைப் பயன்படுத்தும். உங்கள் உண்மையான பெயரையோ தொலைபேசி எண்ணையோ பயன்படுத்த வேண்டாம்.",
    usernamePlaceholder: "எ.கா. careful_reader",
    usernameIssues: {
      invalid: "குறைந்தது ஓர் எழுத்து உட்பட 3–20 சிறிய எழுத்துகள், எண்கள் அல்லது அடிக்கோடுகளைப் பயன்படுத்தவும்.",
      reserved: "இந்தப் பயனர்பெயரை ஊழியர் அல்லது அதிகாரப்பூர்வ அமைப்பு என்று தவறாக நினைக்கலாம். வேறொன்றைத் தேர்ந்தெடுக்கவும்.",
      taken: "இந்தப் பயனர்பெயர் ஏற்கனவே பயன்பாட்டில் உள்ளது. வேறொன்றைத் தேர்ந்தெடுக்கவும்.",
    },
    usernameAvailable: "இந்தப் பயனர்பெயர் கிடைக்கிறது.",
    usernameChecking: "பயனர்பெயர் சரிபார்க்கப்படுகிறது…",
    usernameCheckUnavailable: "தற்போது பயனர்பெயர்களைச் சரிபார்க்க முடியவில்லை. பின்னர் முயற்சிக்கவும்.",
    accountUsernameTitle: "பயனர்பெயர்",
    accountUsernameNone: "நீங்கள் இன்னும் பயனர்பெயரைத் தேர்ந்தெடுக்கவில்லை. உங்கள் மின்னஞ்சல் முகவரியைப் பயன்படுத்தாமல் ScamShield LK உங்களைக் குறிப்பிட ஒன்றைத் தேர்ந்தெடுக்கவும்.",
    accountUsernamePrivacy: "உங்கள் பயனர்பெயர் பொதுப் பக்கங்களில் ஒருபோதும் காட்டப்படாது.",
    saveUsername: "பயனர்பெயரைச் சேமி",
    usernameSaved: "பயனர்பெயர் சேமிக்கப்பட்டது.",
    tabsLabel: "கணக்கு விருப்பங்கள்",
    tabSignIn: "உள்நுழைக",
    tabCreate: "கணக்கை உருவாக்கு",
    forgotLink: "கடவுச்சொல் மறந்துவிட்டதா?",
    signUpTitle: "கணக்கை உருவாக்கவும்",
    signUpIntro: "கணக்கு கட்டாயமில்லை. சாதனங்களுக்கு இடையே Scam Academy முன்னேற்றத்தைச் சேமிக்க விரும்பினால் மட்டும் ஒன்றை உருவாக்கவும்.",
    signUpHeading: "உங்கள் கணக்கை உருவாக்கவும்",
    passwordLabel: "கடவுச்சொல்",
    confirmPasswordLabel: "கடவுச்சொல்லை உறுதிப்படுத்தவும்",
    newPasswordPlaceholder: "கடவுச்சொல்லை உருவாக்கவும்",
    confirmPasswordPlaceholder: "கடவுச்சொல்லை மீண்டும் உள்ளிடவும்",
    passwordRules: "குறைந்தது 8 எழுத்துகள், ஒரு எழுத்தும் ஒரு எண்ணும் உட்பட. உங்கள் வங்கி அல்லது மின்னஞ்சல் கடவுச்சொல்லை மீண்டும் பயன்படுத்த வேண்டாம்.",
    verifyNote: "உள்நுழைவதற்கு முன் உங்கள் முகவரியை உறுதிப்படுத்த ஓர் இணைப்பை மின்னஞ்சலில் அனுப்புவோம்.",
    createButton: "கணக்கை உருவாக்கு",
    creating: "கணக்கு உருவாக்கப்படுகிறது…",
    sentTitle: "உங்கள் மின்னஞ்சலைப் பாருங்கள்",
    signUpSent: "இந்த முகவரியைப் பதிவு செய்ய முடிந்தால், {email} க்கு உறுதிப்படுத்தல் இணைப்பை அனுப்பியுள்ளோம். கணக்கை உருவாக்கி முடிக்க அந்த இணைப்பைத் திறக்கவும். சில நிமிடங்களில் வரவில்லை எனில் spam கோப்புறையைப் பாருங்கள் அல்லது மீண்டும் அனுப்புங்கள்.",
    signUpSentExisting: "இந்த மின்னஞ்சலுடன் ஏற்கனவே கணக்கு உள்ளதா? உள்நுழையவும் அல்லது கடவுச்சொல்லை மீட்டமைக்கவும்.",
    resendButton: "இணைப்பை மீண்டும் அனுப்பு",
    sending: "அனுப்பப்படுகிறது…",
    resent: "இந்த முகவரிக்கு உறுதிப்படுத்தல் நிலுவையில் இருந்தால், புதிய இணைப்பை அனுப்பியுள்ளோம்.",
    invalidEmail: "name@example.com போன்ற சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.",
    passwordIssues: {
      too_short: "குறைந்தது 8 எழுத்துகளைப் பயன்படுத்தவும்.",
      too_long: "குறுகிய கடவுச்சொல்லைப் பயன்படுத்தவும் (72 எழுத்துகள் அல்லது குறைவு).",
      needs_letter_and_number: "குறைந்தது ஒரு எழுத்தையும் ஒரு எண்ணையும் சேர்க்கவும்.",
      mismatch: "இரண்டு கடவுச்சொற்களும் பொருந்தவில்லை.",
      weak: "இந்தக் கடவுச்சொல்லை எளிதில் ஊகிக்கலாம். வேறொன்றைத் தேர்ந்தெடுக்கவும்.",
    },
    rateLimited: "அதிகமான முயற்சிகள். சில நிமிடங்கள் காத்திருந்து மீண்டும் முயற்சிக்கவும்.",
    signUpUnavailable: "தற்போது கணக்கு உருவாக்கம் கிடைக்கவில்லை. பின்னர் முயற்சிக்கவும்.",
    genericError: "ஏதோ தவறு நடந்தது. மீண்டும் முயற்சிக்கவும்.",
    signInUnconfirmed: "உள்நுழைவதற்கு முன் உங்கள் மின்னஞ்சல் முகவரியை உறுதிப்படுத்தவும். நாங்கள் அனுப்பிய உறுதிப்படுத்தல் இணைப்பைத் திறக்கவும், அல்லது புதியதை அனுப்பவும்.",
    verified: "உங்கள் மின்னஞ்சல் முகவரி உறுதிப்படுத்தப்பட்டது.",
    linkInvalid: "அந்த இணைப்பு செல்லாதது அல்லது காலாவதியானது. ஓர் இணைப்பை ஒருமுறை மட்டுமே பயன்படுத்த முடியும்.",
    forgotTitle: "உங்கள் கடவுச்சொல்லை மீட்டமைக்கவும்",
    forgotIntro: "உங்கள் கணக்கின் மின்னஞ்சல் முகவரியை உள்ளிடவும். புதிய கடவுச்சொல்லைத் தேர்ந்தெடுக்க ஓர் இணைப்பை அனுப்புவோம்.",
    sendResetLink: "மீட்டமைப்பு இணைப்பை அனுப்பு",
    forgotSent: "{email} க்கு கணக்கு இருந்தால், கடவுச்சொல் மீட்டமைப்பு இணைப்பை அனுப்பியுள்ளோம். அது வர சில நிமிடங்கள் ஆகலாம்.",
    emailUnavailable: "தற்போது மின்னஞ்சல் இணைப்புகளை அனுப்ப முடியவில்லை. பின்னர் முயற்சிக்கவும்.",
    backToSignIn: "உள்நுழைவுக்குத் திரும்பு",
    resetTitle: "புதிய கடவுச்சொல்லைத் தேர்ந்தெடுக்கவும்",
    resetIntro: "உங்கள் ScamShield LK கணக்குக்குப் புதிய கடவுச்சொல்லை உள்ளிடவும்.",
    newPasswordLabel: "புதிய கடவுச்சொல்",
    confirmNewPasswordLabel: "புதிய கடவுச்சொல்லை உறுதிப்படுத்தவும்",
    savePassword: "புதிய கடவுச்சொல்லைச் சேமி",
    saving: "சேமிக்கப்படுகிறது…",
    passwordUpdated: "உங்கள் கடவுச்சொல் மாற்றப்பட்டது. இந்தக் கணக்கில் உள்நுழைந்திருந்த மற்ற சாதனங்கள் வெளியேற்றப்பட்டன.",
    resetExpired: "இந்தக் கடவுச்சொல் மீட்டமைப்பு இணைப்பு செல்லாதது அல்லது காலாவதியானது. புதியதைக் கோருங்கள்.",
    requestNewLink: "புதிய இணைப்பைக் கோரு",
    samePassword: "தற்போதைய கடவுச்சொல்லிலிருந்து வேறுபட்ட கடவுச்சொல்லைத் தேர்ந்தெடுக்கவும்.",
    reauth: "உங்கள் பாதுகாப்புக்காக, கடவுச்சொல்லை மாற்றும் முன் மீண்டும் உள்நுழையவும்.",
    checkingLink: "உங்கள் இணைப்பு சரிபார்க்கப்படுகிறது…",
    confirmTitle: "இன்னும் ஒரு படி",
    confirmIntroSignup: "உங்கள் மின்னஞ்சல் முகவரியை உறுதிப்படுத்த கீழே உள்ள பொத்தானைத் தேர்ந்தெடுக்கவும்.",
    confirmIntroRecovery: "புதிய கடவுச்சொல்லைத் தேர்ந்தெடுக்கத் தொடர கீழே உள்ள பொத்தானைத் தேர்ந்தெடுக்கவும்.",
    confirmButton: "மின்னஞ்சல் முகவரியை உறுதிப்படுத்து",
    continueButton: "தொடரவும்",
    confirming: "உறுதிப்படுத்தப்படுகிறது…",
    confirmWhy: "தானியங்கி மின்னஞ்சல் இணைப்பு ஸ்கேனர்கள் உங்கள் ஒருமுறை இணைப்பைப் பயன்படுத்தாமல் இருக்க, இந்தப் பொத்தானை அழுத்துமாறு கேட்கிறோம்.",
    confirmMissing: "இந்த இணைப்பு முழுமையற்றது. மின்னஞ்சலில் உள்ள இணைப்பை மீண்டும் திறக்கவும், அல்லது புதியதைக் கோரவும்.",
  },
};
