import type { Strings } from "../types";

/** 331 Home services: requests, professionals, the map, services, wallets, complaints, reports and settings. */
export const en = {
  push_request: "A new request, {number}",
  push_complaint: "A complaint about {number}",
  push_warranty: "Called back under warranty, {number}",
  push_application: "Someone wants to join your professionals",
};

export const ar: Strings<typeof en> = {
  push_request: "طلب جديد {number}",
  push_complaint: "شكوى على {number}",
  push_warranty: "طلب إعادة في الضمان {number}",
  push_application: "فني جديد عايز ينضم ليك",
};

export const tr: Strings<typeof en> = {
  push_request: "Yeni istek, {number}",
  push_complaint: "{number} hakkında şikâyet",
  push_warranty: "Garanti kapsamında yeniden istendi, {number}",
  push_application: "Biri ustalarınıza katılmak istiyor",
};
