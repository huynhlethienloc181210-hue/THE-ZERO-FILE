
/* =====================================================
   THE ZERO FILE — NODE.JS SERVER
   REST API / SQLite / Socket.IO
===================================================== */

import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";
import http from "node:http";
import { randomBytes, randomUUID } from "node:crypto";
import { Server } from "socket.io";
import path from "node:path";
import {
    db,
    seedCases,
    getCase,
    getAllCases
} from "./database.js";


const app = express();
const server = http.createServer(app);

const PORT = Number(process.env.PORT || 3000);

const allowedOrigins = (
    process.env.CLIENT_ORIGIN
    || "http://localhost:5500,http://127.0.0.1:5500"
).split(",").map(value => value.trim());


app.use(helmet({
    crossOriginResourcePolicy: {
        policy: "cross-origin"
    }
}));

app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Origin is not allowed."));
        }
    }
}));

app.use(express.json({
    limit: "1mb"
}));


const io = new Server(server, {
    cors: {
        origin: allowedOrigins,
        methods: ["GET", "POST"]
    }
});


/* ================================================
   DATABASE INITIALIZATION
================================================ */

seedCases();


/* ================================================
   HELPERS
================================================ */

function isNonEmptyString(value, maxLength = 200) {
    return typeof value === "string"
        && value.trim().length > 0
        && value.trim().length <= maxLength;
}


function ensureInvestigator(id, name = "Investigator") {
    if (!isNonEmptyString(id, 80)) {
        throw new Error("Invalid investigator ID.");
    }

    db.prepare(`
        INSERT INTO investigators (
            id,
            display_name
        )
        VALUES (?, ?)

        ON CONFLICT(id) DO NOTHING
    `).run(id, name);

    return db.prepare(`
        SELECT *
        FROM investigators
        WHERE id = ?
    `).get(id);
}


function generateRoomCode() {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    let code = "";

    for (let index = 0; index < 6; index++) {
        const number = randomBytes(1)[0] % alphabet.length;
        code += alphabet[number];
    }

    return code;
}


function errorResponse(res, error, status = 400) {
    console.error(error);

    return res.status(status).json({
        success: false,
        message: error.message || "Request failed."
    });
}


/* ================================================
   HEALTH CHECK
================================================ */

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        service: "THE ZERO FILE",
        status: "online",
        timestamp: new Date().toISOString()
    });
});


/* ================================================
   CASES
================================================ */

app.get("/api/cases", (req, res) => {
    res.json({
        success: true,
        cases: getAllCases()
    });
});


app.get("/api/cases/:caseId", (req, res) => {
    const item = getCase(req.params.caseId);

    if (!item) {
        return res.status(404).json({
            success: false,
            message: "Case not found."
        });
    }

    res.json({
        success: true,
        case: item
    });
});


/* ================================================
   INVESTIGATOR PROFILE
================================================ */

app.post("/api/investigators", (req, res) => {
    try {
        const id = randomUUID();

        const name = isNonEmptyString(req.body.name, 20)
            ? req.body.name.trim()
            : "Investigator";

        const avatar = typeof req.body.avatar === "string"
    && req.body.avatar.length <= 500000
        ? req.body.avatar
        : null;

        db.prepare(`
            INSERT INTO investigators (
                id,
                display_name,
                avatar
            )
            VALUES (?, ?, ?)
        `).run(id, name, avatar);

        res.status(201).json({
            success: true,
            investigator: {
                id,
                name,
                avatar,
                rank: "Rookie"
            }
        });

    } catch (error) {
        errorResponse(res, error, 500);
    }
});


app.get("/api/investigators/:id", (req, res) => {
    const investigator = db.prepare(`
        SELECT
            id,
            display_name,
            avatar,
            rank,
            created_at,
            updated_at
        FROM investigators
        WHERE id = ?
    `).get(req.params.id);

    if (!investigator) {
        return res.status(404).json({
            success: false,
            message: "Investigator not found."
        });
    }

    res.json({
        success: true,
        investigator
    });
});


app.put("/api/investigators/:id", (req, res) => {
    try {
        const id = req.params.id;
        const name = req.body.name;
        const avatar = req.body.avatar ?? null;

        if (!isNonEmptyString(name, 20)) {
            return res.status(400).json({
                success: false,
                message: "Name must contain 1–20 characters."
            });
        }

        ensureInvestigator(id);

        db.prepare(`
            UPDATE investigators
            SET
                display_name = ?,
                avatar = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `).run(name.trim(), avatar, id);

        res.json({
            success: true,
            message: "Profile updated."
        });

    } catch (error) {
        errorResponse(res, error);
    }
});


/* ================================================
   INVESTIGATION PROGRESS
================================================ */

app.put(
    "/api/progress/:investigatorId/:caseId",
    (req, res) => {
        try {
            const { investigatorId, caseId } = req.params;

            const item = getCase(caseId);

            if (!item) {
                return res.status(404).json({
                    success: false,
                    message: "Case not found."
                });
            }

            ensureInvestigator(investigatorId);

            const progress = req.body.progress;

            if (!progress || typeof progress !== "object") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid progress data."
                });
            }

            db.prepare(`
                INSERT INTO progress (
                    investigator_id,
                    case_id,
                    progress_json,
                    updated_at
                )
                VALUES (?, ?, ?, CURRENT_TIMESTAMP)

                ON CONFLICT(investigator_id, case_id)
                DO UPDATE SET
                    progress_json = excluded.progress_json,
                    updated_at = CURRENT_TIMESTAMP
            `).run(
                investigatorId,
                caseId,
                JSON.stringify(progress)
            );

            res.json({
                success: true,
                message: "Progress saved."
            });

        } catch (error) {
            errorResponse(res, error);
        }
    }
);


app.get(
    "/api/progress/:investigatorId/:caseId",
    (req, res) => {
        const row = db.prepare(`
            SELECT progress_json, updated_at
            FROM progress
            WHERE investigator_id = ?
              AND case_id = ?
        `).get(
            req.params.investigatorId,
            req.params.caseId
        );

        res.json({
            success: true,
            progress: row
                ? JSON.parse(row.progress_json)
                : null,
            updatedAt: row?.updated_at || null
        });
    }
);


/* ================================================
   INVESTIGATION LOGS
================================================ */

app.post("/api/logs", (req, res) => {
    try {
        const {
            investigatorId,
            caseId,
            message
        } = req.body;

        if (!isNonEmptyString(message, 1000)) {
            return res.status(400).json({
                success: false,
                message: "Invalid log message."
            });
        }

        if (!getCase(caseId)) {
            return res.status(404).json({
                success: false,
                message: "Case not found."
            });
        }

        ensureInvestigator(investigatorId);

        const result = db.prepare(`
            INSERT INTO investigation_logs (
                investigator_id,
                case_id,
                message
            )
            VALUES (?, ?, ?)
        `).run(
            investigatorId,
            caseId,
            message.trim()
        );

        res.status(201).json({
            success: true,
            logId: result.lastInsertRowid
        });

    } catch (error) {
        errorResponse(res, error);
    }
});


app.get(
    "/api/logs/:investigatorId/:caseId",
    (req, res) => {
        const logs = db.prepare(`
            SELECT id, message, created_at
            FROM investigation_logs
            WHERE investigator_id = ?
              AND case_id = ?
            ORDER BY id DESC
            LIMIT 300
        `).all(
            req.params.investigatorId,
            req.params.caseId
        );

        res.json({
            success: true,
            logs
        });
    }
);


app.delete(
    "/api/logs/:investigatorId/:caseId",
    (req, res) => {
        const result = db.prepare(`
            DELETE FROM investigation_logs
            WHERE investigator_id = ?
              AND case_id = ?
        `).run(
            req.params.investigatorId,
            req.params.caseId
        );

        res.json({
            success: true,
            deleted: result.changes
        });
    }
);


/* ================================================
   FINAL REPORT
================================================ */

app.post("/api/reports", (req, res) => {
    try {
        const {
            investigatorId,
            caseId,
            findings,
            conclusion,
            confidence
        } = req.body;

        if (!getCase(caseId)) {
            return res.status(404).json({
                success: false,
                message: "Case not found."
            });
        }

        ensureInvestigator(investigatorId);

        const safeConfidence = Math.max(
            0,
            Math.min(100, Number(confidence) || 0)
        );

        const result = db.prepare(`
            INSERT INTO reports (
                investigator_id,
                case_id,
                findings,
                conclusion,
                confidence
            )
            VALUES (?, ?, ?, ?, ?)
        `).run(
            investigatorId,
            caseId,
            String(findings || "").slice(0, 10000),
            String(conclusion || "").slice(0, 5000),
            safeConfidence
        );

        res.status(201).json({
            success: true,
            reportId: result.lastInsertRowid
        });

    } catch (error) {
        errorResponse(res, error);
    }
});


/* ================================================
   CO-OP ROOMS
================================================ */

app.post("/api/rooms", (req, res) => {
    try {
        const {
            investigatorId,
            caseId
        } = req.body;

        if (!getCase(caseId)) {
            return res.status(404).json({
                success: false,
                message: "Case not found."
            });
        }

        ensureInvestigator(investigatorId);

        let code = generateRoomCode();

        while (db.prepare(`
            SELECT code FROM rooms WHERE code = ?
        `).get(code)) {
            code = generateRoomCode();
        }

        db.prepare(`
            INSERT INTO rooms (
                code,
                host_id,
                case_id,
                status,
                max_players
            )
            VALUES (?, ?, ?, 'waiting', 4)
        `).run(code, investigatorId, caseId);

        const player = db.prepare(`
            SELECT display_name, avatar
            FROM investigators
            WHERE id = ?
        `).get(investigatorId);

        db.prepare(`
            INSERT INTO room_members (
                room_code,
                investigator_id,
                display_name,
                avatar
            )
            VALUES (?, ?, ?, ?)
        `).run(
            code,
            investigatorId,
            player.display_name,
            player.avatar
        );

        res.status(201).json({
            success: true,
            room: {
                code,
                caseId,
                status: "waiting",
                maxPlayers: 4
            }
        });

    } catch (error) {
        errorResponse(res, error);
    }
});


app.post("/api/rooms/:code/join", (req, res) => {
    try {
        const code = req.params.code.toUpperCase();
        const investigatorId = req.body.investigatorId;

        const room = db.prepare(`
            SELECT *
            FROM rooms
            WHERE code = ?
        `).get(code);

        if (!room || room.status !== "waiting") {
            return res.status(404).json({
                success: false,
                message: "Room not found or no longer available."
            });
        }

        ensureInvestigator(investigatorId);

        const members = db.prepare(`
            SELECT COUNT(*) AS count
            FROM room_members
            WHERE room_code = ?
        `).get(code);

        if (members.count >= room.max_players) {
            return res.status(409).json({
                success: false,
                message: "Room is full."
            });
        }

        const player = db.prepare(`
            SELECT display_name, avatar
            FROM investigators
            WHERE id = ?
        `).get(investigatorId);

        db.prepare(`
            INSERT INTO room_members (
                room_code,
                investigator_id,
                display_name,
                avatar
            )
            VALUES (?, ?, ?, ?)

            ON CONFLICT(room_code, investigator_id)
            DO NOTHING
        `).run(
            code,
            investigatorId,
            player.display_name,
            player.avatar
        );

        res.json({
            success: true,
            room: {
                code,
                caseId: room.case_id,
                status: room.status
            }
        });

    } catch (error) {
        errorResponse(res, error);
    }
});


app.get("/api/rooms/:code", (req, res) => {
    const code = req.params.code.toUpperCase();

    const room = db.prepare(`
        SELECT code, case_id, status, max_players
        FROM rooms
        WHERE code = ?
    `).get(code);

    if (!room) {
        return res.status(404).json({
            success: false,
            message: "Room not found."
        });
    }

    const members = db.prepare(`
        SELECT
            investigator_id,
            display_name,
            avatar,
            joined_at
        FROM room_members
        WHERE room_code = ?
        ORDER BY joined_at ASC
    `).all(code);

    res.json({
        success: true,
        room,
        members
    });
});


/* ================================================
   SOCKET.IO — CO-OP EVENTS
================================================ */

io.on("connection", socket => {

    socket.on("room:subscribe", ({ code, investigatorId } = {}) => {
        if (!code || !investigatorId) return;

        const normalizedCode = String(code).toUpperCase();

        const member = db.prepare(`
            SELECT id
            FROM room_members
            WHERE room_code = ?
              AND investigator_id = ?
        `).get(normalizedCode, investigatorId);

        if (!member) return;

        socket.join(normalizedCode);

        socket.emit("room:connected", {
            success: true,
            code: normalizedCode
        });
    });


    socket.on("room:sync", ({ code, investigatorId, event } = {}) => {
        if (!code || !investigatorId || !event) return;

        const normalizedCode = String(code).toUpperCase();

        const member = db.prepare(`
            SELECT id
            FROM room_members
            WHERE room_code = ?
              AND investigator_id = ?
        `).get(normalizedCode, investigatorId);

        if (!member || !socket.rooms.has(normalizedCode)) {
            return;
        }

        io.to(normalizedCode).emit("room:event", {
            investigatorId,
            event,
            timestamp: new Date().toISOString()
        });
    });

});


/* ================================================
   STATIC FRONTEND (OPTIONAL)
================================================ */

app.use(express.static(
    path.resolve(__dirname, "..")
));


/* ================================================
   ERROR HANDLER
================================================ */

app.use((error, req, res, next) => {
    console.error(error);

    res.status(500).json({
        success: false,
        message: "Internal server error."
    });
});


/* ================================================
   START SERVER
================================================ */

server.listen(PORT, () => {
    console.log("------------------------------------");
    console.log("THE ZERO FILE SERVER");
    console.log(`API: http://localhost:${PORT}/api/health`);
    console.log(`Port: ${PORT}`);
    console.log("------------------------------------");
});
