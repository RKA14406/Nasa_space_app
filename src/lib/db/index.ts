import type { RegistrationStore } from "./types";

let store: RegistrationStore | undefined;

export async function getRegistrationStore(): Promise<RegistrationStore> {
  if (store) return store;
  if (process.env.POSTGRES_URL) {
    const { createPostgresStore } = await import("./postgres");
    store = createPostgresStore(process.env.POSTGRES_URL);
  } else {
    const { createSqliteStore } = await import("./sqlite");
    store = createSqliteStore();
  }
  return store;
}

export { DuplicateRegistrationError } from "./types";
