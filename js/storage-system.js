/* =====================================================
   THE ZERO FILE — RESILIENT LOCAL STORAGE
   IndexedDB first, localStorage fallback + migration
===================================================== */

(() => {
    "use strict";

    const DB_NAME = "THE_ZERO_FILE_DATABASE";
    const DB_VERSION = 1;
    const ASSET_PREFIX = "zeroFile.asset.";

    let database = null;

    function parseValue(raw) {
        if (raw === null || raw === undefined) return null;
        try {
            return JSON.parse(raw);
        } catch {
            return raw;
        }
    }

    function localKey(storeName, id) {
        return storeName === "assets" ? `${ASSET_PREFIX}${id}` : String(id);
    }

    function requestToPromise(request) {
        return new Promise((resolve, reject) => {
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error || new Error("IndexedDB request failed."));
        });
    }

    function transactionToPromise(transaction) {
        return new Promise((resolve, reject) => {
            transaction.oncomplete = () => resolve(true);
            transaction.onerror = () => reject(transaction.error || new Error("IndexedDB transaction failed."));
            transaction.onabort = () => reject(transaction.error || new Error("IndexedDB transaction aborted."));
        });
    }

    function openDatabase() {
        return new Promise((resolve, reject) => {
            if (!window.indexedDB) {
                reject(new Error("IndexedDB is unavailable in this browser context."));
                return;
            }

            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onupgradeneeded = event => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains("records")) {
                    db.createObjectStore("records", { keyPath: "id" });
                }
                if (!db.objectStoreNames.contains("assets")) {
                    db.createObjectStore("assets", { keyPath: "id" });
                }
            };

            request.onsuccess = () => {
                database = request.result;
                database.onversionchange = () => database.close();
                resolve(database);
            };

            request.onerror = () => reject(request.error || new Error("Unable to open IndexedDB."));
            request.onblocked = () => console.warn("THE ZERO FILE: IndexedDB upgrade is blocked by another tab.");
        });
    }

    function writeLocal(storeName, id, value) {
        const key = localKey(storeName, id);
        const serialized = typeof value === "string" ? value : JSON.stringify(value);
        localStorage.setItem(key, serialized);
    }

    function readLocal(storeName, id) {
        const key = localKey(storeName, id);
        const raw = localStorage.getItem(key);
        if (raw === null) return undefined;
        return {
            id,
            value: parseValue(raw),
            updatedAt: null,
            fallback: true
        };
    }

    async function get(storeName, id) {
        await ready;

        // localStorage is checked first so direct writes from older modules remain visible.
        const localRecord = readLocal(storeName, id);
        if (localRecord) return localRecord;
        if (!database) return undefined;

        try {
            const transaction = database.transaction(storeName, "readonly");
            const record = await requestToPromise(transaction.objectStore(storeName).get(id));
            return record;
        } catch (error) {
            console.warn("IndexedDB read failed; using local fallback:", error);
            return undefined;
        }
    }

    async function set(storeName, id, value) {
        await ready;
        try {
            writeLocal(storeName, id, value);
        } catch (error) {
            console.warn("localStorage write failed:", error);
        }

        if (!database) return true;

        try {
            const transaction = database.transaction(storeName, "readwrite");
            const done = transactionToPromise(transaction);
            transaction.objectStore(storeName).put({
                id,
                value,
                updatedAt: new Date().toISOString()
            });
            await done;
        } catch (error) {
            console.warn("IndexedDB write failed; local fallback retained:", error);
        }
        return true;
    }

    async function remove(storeName, id) {
        await ready;
        try {
            localStorage.removeItem(localKey(storeName, id));
        } catch (error) {
            console.warn("localStorage removal failed:", error);
        }
        if (!database) return true;

        try {
            const transaction = database.transaction(storeName, "readwrite");
            const done = transactionToPromise(transaction);
            transaction.objectStore(storeName).delete(id);
            await done;
        } catch (error) {
            console.warn("IndexedDB removal failed:", error);
        }
        return true;
    }

    async function getAll(storeName) {
        await ready;
        const records = new Map();

        if (database) {
            try {
                const transaction = database.transaction(storeName, "readonly");
                const stored = await requestToPromise(transaction.objectStore(storeName).getAll());
                stored.forEach(item => records.set(item.id, item));
            } catch (error) {
                console.warn("IndexedDB listing failed; reading local fallback:", error);
            }
        }

        const prefix = storeName === "assets" ? ASSET_PREFIX : "zeroFile.";
        for (let index = 0; index < localStorage.length; index++) {
            const key = localStorage.key(index);
            if (!key || !key.startsWith(prefix)) continue;
            if (storeName === "records" && key.startsWith(ASSET_PREFIX)) continue;
            const id = storeName === "assets" ? key.slice(ASSET_PREFIX.length) : key;
            records.set(id, {
                id,
                value: parseValue(localStorage.getItem(key)),
                updatedAt: null,
                fallback: true
            });
        }

        return [...records.values()];
    }

    async function removeByPrefix(storeName, prefix) {
        const records = await getAll(storeName);
        const matches = records.filter(item => String(item.id).startsWith(prefix));
        await Promise.all(matches.map(item => remove(storeName, item.id)));
        return matches.length;
    }

    async function migrateLocalStorage() {
        if (!database) return;

        // Migration is a one-time startup task. Re-reading every IndexedDB record
        // on every page visit made later launches slower without adding value:
        // get()/getAll() still read legacy localStorage records as a fallback.
        const migrationMarker = "zeroFile.__indexedDBMigrationV1";
        try {
            if (localStorage.getItem(migrationMarker) === "done") return;
        } catch (_) {
            // Continue with the safe migration path when storage is restricted.
        }

        const readTransaction = database.transaction("records", "readonly");
        const existing = await requestToPromise(
            readTransaction.objectStore("records").getAll()
        );
        const known = new Set(existing.map(item => item.id));
        const transaction = database.transaction("records", "readwrite");
        const done = transactionToPromise(transaction);
        const store = transaction.objectStore("records");

        for (let index = 0; index < localStorage.length; index++) {
            const key = localStorage.key(index);
            if (!key || !key.startsWith("zeroFile.") || key.startsWith(ASSET_PREFIX) || known.has(key)) continue;
            store.put({
                id: key,
                value: localStorage.getItem(key),
                updatedAt: new Date().toISOString(),
                migrated: true
            });
        }
        await done;
        try { localStorage.setItem(migrationMarker, "done"); } catch (_) {}
    }

    const ready = openDatabase()
        .then(migrateLocalStorage)
        .then(() => {
            console.info("THE ZERO FILE: IndexedDB ready.");
            return true;
        })
        .catch(error => {
            database = null;
            console.warn("THE ZERO FILE: IndexedDB unavailable; localStorage fallback enabled.", error);
            return false;
        });

    window.ZeroFileStorage = {
        ready,
        get: id => get("records", id),
        set: (id, value) => set("records", id, value),
        remove: id => remove("records", id),
        getAll: () => getAll("records"),
        removeByPrefix: prefix => removeByPrefix("records", prefix),
        saveAsset: (id, value) => set("assets", id, value),
        getAsset: id => get("assets", id),
        removeAsset: id => remove("assets", id)
    };
})();
