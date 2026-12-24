import type { RegistrationValues } from "@/shared/schemas/registration";

// id пользователя в ключе: следующий вошедший в этой вкладке не увидит чужой черновик.
const draftKey = (userId: string) => `senimqur-registration-draft:${userId}`;

export function loadDraft(userId: string): RegistrationValues | undefined {
  const saved = sessionStorage.getItem(draftKey(userId));
  return saved ? JSON.parse(saved) : undefined;
}

export function saveDraft(userId: string, values: RegistrationValues) {
  sessionStorage.setItem(draftKey(userId), JSON.stringify(values));
}

export function clearDraft(userId: string) {
  sessionStorage.removeItem(draftKey(userId));
}
