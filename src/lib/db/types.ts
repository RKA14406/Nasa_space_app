import type { RegistrationInput } from "@/lib/registration-schema";

export type StoredRegistration = Omit<RegistrationInput, "website"> & {
  id: string;
  createdAt: string;
};

export interface RegistrationStore {
  reserveRateLimit(requestHash: string, windowMs: number, maxAttempts: number): Promise<boolean>;
  create(input: RegistrationInput, requestHash: string): Promise<StoredRegistration>;
  list(): Promise<StoredRegistration[]>;
}

export class DuplicateRegistrationError extends Error {
  constructor() {
    super("A local registration already exists for this email and city.");
    this.name = "DuplicateRegistrationError";
  }
}
