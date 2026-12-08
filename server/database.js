
/* =====================================================
   THE ZERO FILE — SQLITE DATABASE
===================================================== */

import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDirectory = path.resolve(__dirname, "data");

if (!fs.existsSync(dataDirectory)) {
    fs.mkdirSync(dataDirectory, { recursive: true });
}

const databasePath = path.resolve(
    __dirname,
    process.env.DATABASE_FILE || "data/zero-file.db"
);
export const db = new Database(databasePath);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");


db.exec(`
    CREATE TABLE IF NOT EXISTS investigators (
        id TEXT PRIMARY KEY,
        display_name TEXT NOT NULL,
        avatar TEXT,
        rank TEXT DEFAULT 'Rookie',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );


    CREATE TABLE IF NOT EXISTS cases (
        id TEXT PRIMARY KEY,
        case_number TEXT,
        title TEXT,
        data_json TEXT NOT NULL,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );


    CREATE TABLE IF NOT EXISTS progress (
        investigator_id TEXT NOT NULL,
        case_id TEXT NOT NULL,
        progress_json TEXT NOT NULL,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

        PRIMARY KEY (investigator_id, case_id),

        FOREIGN KEY (investigator_id)
            REFERENCES investigators(id)
            ON DELETE CASCADE,

        FOREIGN KEY (case_id)
            REFERENCES cases(id)
            ON DELETE CASCADE
    );


    CREATE TABLE IF NOT EXISTS investigation_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        investigator_id TEXT NOT NULL,
        case_id TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (investigator_id)
            REFERENCES investigators(id)
            ON DELETE CASCADE,

        FOREIGN KEY (case_id)
            REFERENCES cases(id)
            ON DELETE CASCADE
    );


    CREATE TABLE IF NOT EXISTS rooms (
        code TEXT PRIMARY KEY,
        host_id TEXT NOT NULL,
        case_id TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'waiting',
        max_players INTEGER NOT NULL DEFAULT 4,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (host_id)
            REFERENCES investigators(id),

        FOREIGN KEY (case_id)
            REFERENCES cases(id)
    );


    CREATE TABLE IF NOT EXISTS room_members (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        room_code TEXT NOT NULL,
        investigator_id TEXT NOT NULL,
        display_name TEXT NOT NULL,
        avatar TEXT,
        joined_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

        UNIQUE(room_code, investigator_id),

        FOREIGN KEY (room_code)
            REFERENCES rooms(code)
            ON DELETE CASCADE,

        FOREIGN KEY (investigator_id)
            REFERENCES investigators(id)
            ON DELETE CASCADE
    );


    CREATE TABLE IF NOT EXISTS reports (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        investigator_id TEXT NOT NULL,
        case_id TEXT NOT NULL,
        findings TEXT,
        conclusion TEXT,
        confidence INTEGER DEFAULT 0,
        submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (investigator_id)
            REFERENCES investigators(id)
            ON DELETE CASCADE,

        FOREIGN KEY (case_id)
            REFERENCES cases(id)
            ON DELETE CASCADE
    );


    CREATE INDEX IF NOT EXISTS idx_logs_case
    ON investigation_logs(case_id);

    CREATE INDEX IF NOT EXISTS idx_rooms_status
    ON rooms(status);

    CREATE INDEX IF NOT EXISTS idx_progress_investigator
    ON progress(investigator_id);
`);


/* ================================================
   IMPORT CASE DATA FROM cases.json
================================================ */

export function seedCases() {
    const caseFile = path.resolve(
        __dirname,
        "../data/cases.json"
    );

    if (!fs.existsSync(caseFile)) {
        console.warn("cases.json was not found.");
        return;
    }

    const gameData = JSON.parse(
        fs.readFileSync(caseFile, "utf8")
    );

    if (!Array.isArray(gameData.cases)) {
        throw new Error("Invalid cases.json: cases must be an array.");
    }

    const insertCase = db.prepare(`
        INSERT INTO cases (
            id,
            case_number,
            title,
            data_json,
            updated_at
        )
        VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)

        ON CONFLICT(id) DO UPDATE SET
            case_number = excluded.case_number,
            title = excluded.title,
            data_json = excluded.data_json,
            updated_at = CURRENT_TIMESTAMP
    `);

    const insertMany = db.transaction(cases => {
        for (const item of cases) {
            const title =
                typeof item.title === "string"
                    ? item.title
                    : item.title?.vi || item.title?.en || "";

            insertCase.run(
                item.id,
                item.number || "",
                title,
                JSON.stringify(item)
            );
        }
    });

    insertMany(gameData.cases);

    console.log(
        `Imported ${gameData.cases.length} cases into SQLite.`
    );
}

export function getCase(caseId) {
    const row = db.prepare(`
        SELECT data_json
        FROM cases
        WHERE id = ?
    `).get(caseId);

    return row ? JSON.parse(row.data_json) : null;
}

export function getAllCases() {
    const rows = db.prepare(`
        SELECT data_json
        FROM cases
        ORDER BY case_number ASC
    `).all();

    return rows.map(row => JSON.parse(row.data_json));
}
