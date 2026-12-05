import base from "/home/user/app-lms/platform/web/playwright.config";
export default { ...base, use: { ...base.use, launchOptions: { executablePath: "/opt/pw-browsers/chromium" } } };
