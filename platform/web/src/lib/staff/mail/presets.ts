/** 301 The email services someone can pick when they add a mailbox: the servers' names and ports. No secrets. */
export interface MailboxPreset {
  id: "cpanel" | "gmail" | "yandex" | "zoho" | "zoho_eu" | "other";
  name: string;
  /** Empty: the person types them. */
  imapHost: string;
  imapPort: number;
  smtpHost: string;
  smtpPort: number;
  hint: string;
}

export const MAILBOX_PRESETS: readonly MailboxPreset[] = [
  { id: "cpanel", name: "cPanel host", imapHost: "", imapPort: 993, smtpHost: "", smtpPort: 465, hint: "The server's name is in cPanel › Email Accounts › Connect Devices. The username is the whole address." },
  { id: "gmail", name: "Gmail", imapHost: "imap.gmail.com", imapPort: 993, smtpHost: "smtp.gmail.com", smtpPort: 465, hint: "Google needs an app password: turn on 2-Step Verification, then make one at myaccount.google.com/apppasswords." },
  { id: "yandex", name: "Yandex", imapHost: "imap.yandex.com", imapPort: 993, smtpHost: "smtp.yandex.com", smtpPort: 465, hint: "Allow email clients in Yandex Mail's settings, then make an app password for Mail in your Yandex ID." },
  { id: "zoho", name: "Zoho Mail", imapHost: "imap.zoho.com", imapPort: 993, smtpHost: "smtp.zoho.com", smtpPort: 465, hint: "Turn on IMAP in Zoho Mail's settings. With two-factor sign-in, make an app password." },
  { id: "zoho_eu", name: "Zoho Mail (EU)", imapHost: "imap.zoho.eu", imapPort: 993, smtpHost: "smtp.zoho.eu", smtpPort: 465, hint: "Turn on IMAP in Zoho Mail's settings. With two-factor sign-in, make an app password." },
  { id: "other", name: "Other", imapHost: "", imapPort: 993, smtpHost: "", smtpPort: 465, hint: "Ask your email service for its IMAP and SMTP servers. Microsoft 365 and Outlook.com don't take a password here any more." },
];

/** Always encrypted: 993 and 465 with TLS from the start, 143 and 587 with STARTTLS required. */
export const IMAP_PORTS: readonly number[] = [993, 143];
export const SMTP_PORTS: readonly number[] = [465, 587];

export const MAILBOX_COLOURS = ["#E5572F", "#2F6FE5", "#2E8B57", "#8A4FD3", "#C28A00", "#0E8C99", "#C2417C", "#5B6472"] as const;

/** Microsoft's servers take no password for IMAP any more: said before anyone types one. */
export function refusesPasswords(host: string): boolean {
  return /(^|\.)(office365\.com|outlook\.com|hotmail\.com|live\.com)$/i.test(host.trim());
}
