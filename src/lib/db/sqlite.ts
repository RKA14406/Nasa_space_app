import { mkdirSync } from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import type { RegistrationInput } from "@/lib/registration-schema";
import { DuplicateRegistrationError, type RegistrationStore, type StoredRegistration } from "./types";

type RegistrationRow = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  local_event: RegistrationInput["localEvent"];
  age_group: RegistrationInput["ageGroup"];
  participant_profile: RegistrationInput["participantProfile"];
  skills_json: string;
  team_status: RegistrationInput["teamStatus"];
  nasa_status: RegistrationInput["nasaStatus"];
  guardian_acknowledged: number;
  consent: number;
  created_at: string;
};

function mapRow(row: RegistrationRow): StoredRegistration {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    localEvent: row.local_event,
    ageGroup: row.age_group,
    participantProfile: row.participant_profile,
    skills: JSON.parse(row.skills_json),
    teamStatus: row.team_status,
    nasaStatus: row.nasa_status,
    guardianAcknowledged: Boolean(row.guardian_acknowledged),
    consent: true,
    createdAt: row.created_at
  };
}

export function createSqliteStore(filePath = process.env.SQLITE_PATH || ".data/registrations.db"): RegistrationStore {
  const resolvedPath = filePath === ":memory:" ? filePath : path.resolve(filePath);
  if (resolvedPath !== ":memory:") mkdirSync(path.dirname(resolvedPath), { recursive: true });
  const db = new Database(resolvedPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS registrations (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      local_event TEXT NOT NULL CHECK(local_event IN ('amman', 'aqaba')),
      age_group TEXT NOT NULL CHECK(age_group IN ('adult', 'minor')),
      participant_profile TEXT NOT NULL CHECK(participant_profile IN ('student', 'professional', 'other')),
      skills_json TEXT NOT NULL,
      team_status TEXT NOT NULL CHECK(team_status IN ('have-team', 'looking', 'open')),
      nasa_status TEXT NOT NULL CHECK(nasa_status IN ('complete', 'not-yet', 'unsure')),
      guardian_acknowledged INTEGER NOT NULL DEFAULT 0,
      consent INTEGER NOT NULL CHECK(consent = 1),
      created_at TEXT NOT NULL,
      request_hash TEXT NOT NULL,
      UNIQUE(email, local_event)
    );
    CREATE TABLE IF NOT EXISTS rate_limits (
      request_hash TEXT PRIMARY KEY,
      window_start INTEGER NOT NULL,
      attempts INTEGER NOT NULL
    );
  `);

  return {
    async reserveRateLimit(requestHash, windowMs, maxAttempts) {
      const now = Date.now();
      const transaction = db.transaction(() => {
        const row = db.prepare("SELECT window_start, attempts FROM rate_limits WHERE request_hash = ?").get(requestHash) as
          | { window_start: number; attempts: number }
          | undefined;
        if (!row || now - row.window_start >= windowMs) {
          db.prepare(`
            INSERT INTO rate_limits (request_hash, window_start, attempts) VALUES (?, ?, 1)
            ON CONFLICT(request_hash) DO UPDATE SET window_start = excluded.window_start, attempts = 1
          `).run(requestHash, now);
          return true;
        }
        if (row.attempts >= maxAttempts) return false;
        db.prepare("UPDATE rate_limits SET attempts = attempts + 1 WHERE request_hash = ?").run(requestHash);
        return true;
      });
      return transaction();
    },
    async create(input, requestHash) {
      const record: StoredRegistration = {
        ...input,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString()
      };
      try {
        db.prepare(`
          INSERT INTO registrations (
            id, full_name, email, phone, local_event, age_group, participant_profile,
            skills_json, team_status, nasa_status, guardian_acknowledged, consent,
            created_at, request_hash
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          record.id,
          record.fullName,
          record.email,
          record.phone,
          record.localEvent,
          record.ageGroup,
          record.participantProfile,
          JSON.stringify(record.skills),
          record.teamStatus,
          record.nasaStatus,
          record.guardianAcknowledged ? 1 : 0,
          1,
          record.createdAt,
          requestHash
        );
      } catch (error) {
        if (error instanceof Error && error.message.includes("UNIQUE constraint failed")) {
          throw new DuplicateRegistrationError();
        }
        throw error;
      }
      return record;
    },
    async list() {
      const rows = db.prepare("SELECT * FROM registrations ORDER BY created_at ASC").all() as RegistrationRow[];
      return rows.map(mapRow);
    }
  };
}
