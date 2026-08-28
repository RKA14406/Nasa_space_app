import postgres from "postgres";
import type { RegistrationInput } from "@/lib/registration-schema";
import { DuplicateRegistrationError, type RegistrationStore, type StoredRegistration } from "./types";

type PostgresRow = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  local_event: RegistrationInput["localEvent"];
  age_group: RegistrationInput["ageGroup"];
  participant_profile: RegistrationInput["participantProfile"];
  skills: RegistrationInput["skills"];
  team_status: RegistrationInput["teamStatus"];
  nasa_status: RegistrationInput["nasaStatus"];
  guardian_acknowledged: boolean;
  consent: boolean;
  created_at: Date | string;
};

const mapRow = (row: PostgresRow): StoredRegistration => ({
  id: row.id,
  fullName: row.full_name,
  email: row.email,
  phone: row.phone,
  localEvent: row.local_event,
  ageGroup: row.age_group,
  participantProfile: row.participant_profile,
  skills: row.skills,
  teamStatus: row.team_status,
  nasaStatus: row.nasa_status,
  guardianAcknowledged: row.guardian_acknowledged,
  consent: true,
  createdAt: new Date(row.created_at).toISOString()
});

export function createPostgresStore(connectionString: string): RegistrationStore {
  const sql = postgres(connectionString, { max: 3, idle_timeout: 20 });
  let initialized: Promise<void> | undefined;

  const initialize = () => {
    initialized ??= (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS registrations (
          id UUID PRIMARY KEY,
          full_name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT NOT NULL DEFAULT '',
          local_event TEXT NOT NULL CHECK(local_event IN ('amman', 'aqaba')),
          age_group TEXT NOT NULL CHECK(age_group IN ('adult', 'minor')),
          participant_profile TEXT NOT NULL CHECK(participant_profile IN ('student', 'professional', 'other')),
          skills JSONB NOT NULL,
          team_status TEXT NOT NULL CHECK(team_status IN ('have-team', 'looking', 'open')),
          nasa_status TEXT NOT NULL CHECK(nasa_status IN ('complete', 'not-yet', 'unsure')),
          guardian_acknowledged BOOLEAN NOT NULL DEFAULT FALSE,
          consent BOOLEAN NOT NULL CHECK(consent = TRUE),
          created_at TIMESTAMPTZ NOT NULL,
          request_hash TEXT NOT NULL,
          UNIQUE(email, local_event)
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS rate_limits (
          request_hash TEXT PRIMARY KEY,
          window_start BIGINT NOT NULL,
          attempts INTEGER NOT NULL
        )
      `;
    })();
    return initialized;
  };

  return {
    async reserveRateLimit(requestHash, windowMs, maxAttempts) {
      await initialize();
      const now = Date.now();
      const rows = await sql<{ attempts: number }[]>`
        INSERT INTO rate_limits (request_hash, window_start, attempts)
        VALUES (${requestHash}, ${now}, 1)
        ON CONFLICT (request_hash) DO UPDATE SET
          window_start = CASE
            WHEN ${now} - rate_limits.window_start >= ${windowMs} THEN ${now}
            ELSE rate_limits.window_start
          END,
          attempts = CASE
            WHEN ${now} - rate_limits.window_start >= ${windowMs} THEN 1
            ELSE rate_limits.attempts + 1
          END
        RETURNING attempts
      `;
      return rows[0].attempts <= maxAttempts;
    },
    async create(input, requestHash) {
      await initialize();
      const record: StoredRegistration = { ...input, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
      try {
        await sql`
          INSERT INTO registrations (
            id, full_name, email, phone, local_event, age_group, participant_profile,
            skills, team_status, nasa_status, guardian_acknowledged, consent,
            created_at, request_hash
          ) VALUES (
            ${record.id}, ${record.fullName}, ${record.email}, ${record.phone}, ${record.localEvent},
            ${record.ageGroup}, ${record.participantProfile}, ${sql.json(record.skills)}, ${record.teamStatus},
            ${record.nasaStatus}, ${record.guardianAcknowledged}, TRUE, ${record.createdAt}, ${requestHash}
          )
        `;
      } catch (error) {
        if (error && typeof error === "object" && "code" in error && error.code === "23505") {
          throw new DuplicateRegistrationError();
        }
        throw error;
      }
      return record;
    },
    async list() {
      await initialize();
      const rows = await sql<PostgresRow[]>`SELECT * FROM registrations ORDER BY created_at ASC`;
      return rows.map(mapRow);
    }
  };
}
