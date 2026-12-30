export const WIZARD_STEPS = ["info", "buildings", "models", "prices", "show", "publish"] as const;
export type WizardStep = (typeof WIZARD_STEPS)[number];
