/**
 * 132.9 The app's own words on sign-in, the code screen and a new account,
 * as the app says them (mobile/lib/l10n/app_*.arb: Arabic in Modern
 * Standard Arabic), for Studio › Screens' pictures of them: each picture
 * reads in the app's language, as the app does.
 */
export interface AuthWords {
  welcome: string;
  /** 299.14 The setup's live preview, with the name as it is typed. */
  welcomeTo: string;
  intro: string;
  mobileNumber: string;
  sendCode: string;
  /** The premium look's button, and its card's heading and line. */
  continueAction: string;
  phoneTitle: string;
  codeNote: string;
  notNow: string;
  enterCode: string;
  codeSent: string;
  verify: string;
  createYourAccount: string;
  fullName: string;
  createAccount: string;
  forgotPassword: string;
}

const EN: AuthWords = {
  welcome: "Welcome",
  welcomeTo: "Welcome to {name}",
  intro: "Sign in with your mobile number and we'll send you a verification code.",
  mobileNumber: "Mobile number",
  sendCode: "Send code",
  continueAction: "Continue",
  phoneTitle: "Sign in with your phone",
  codeNote: "We send you a code to sign in, no password.",
  notNow: "Not now",
  enterCode: "Enter verification code",
  codeSent: "We sent a code to +90 532 123 45 67",
  verify: "Verify & sign in",
  createYourAccount: "Create your account",
  fullName: "Full name",
  createAccount: "Create account",
  forgotPassword: "Forgot your password?",
};

const AR: AuthWords = {
  welcome: "مرحبًا",
  welcomeTo: "مرحبًا بك في {name}",
  intro: "سجّل الدخول برقم جوالك وسنرسل إليك رمز تحقق.",
  mobileNumber: "رقم الجوال",
  sendCode: "إرسال الرمز",
  continueAction: "متابعة",
  phoneTitle: "الدخول برقم الهاتف",
  codeNote: "نرسل لك رمزًا للدخول، بلا كلمة مرور.",
  notNow: "ليس الآن",
  enterCode: "أدخل رمز التحقق",
  codeSent: "أرسلنا رمزًا إلى ‎+90 532 123 45 67",
  verify: "تحقّق وسجّل الدخول",
  createYourAccount: "أنشئ حسابك",
  fullName: "الاسم الكامل",
  createAccount: "إنشاء الحساب",
  forgotPassword: "هل نسيت كلمة المرور؟",
};

const TR: AuthWords = {
  welcome: "Hoş geldiniz",
  welcomeTo: "{name} uygulamasına hoş geldiniz",
  intro: "Cep telefonu numaranızla giriş yapın, size bir doğrulama kodu gönderelim.",
  mobileNumber: "Cep telefonu numarası",
  sendCode: "Kodu gönder",
  continueAction: "Devam et",
  phoneTitle: "Telefonla giriş",
  codeNote: "Giriş için bir kod göndeririz, şifre gerekmez.",
  notNow: "Şimdi değil",
  enterCode: "Doğrulama kodunu girin",
  codeSent: "+90 532 123 45 67 numarasına bir kod gönderdik",
  verify: "Doğrula ve giriş yap",
  createYourAccount: "Hesabınızı oluşturun",
  fullName: "Ad soyad",
  createAccount: "Hesap oluştur",
  forgotPassword: "Şifrenizi mi unuttunuz?",
};

/** The words in an app language (its base language), English for the others. */
export function authWords(lang: string | null | undefined): AuthWords {
  const base = (lang ?? "en").split(/[-_]/)[0];
  return base === "ar" ? AR : base === "tr" ? TR : EN;
}

/** Whether the app's language reads right to left. */
export function rtlLanguage(lang: string | null | undefined): boolean {
  return ["ar", "fa", "he", "ur", "ku", "ps"].includes((lang ?? "").split(/[-_]/)[0] ?? "");
}
