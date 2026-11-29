// Registi fitur v30. Menggabungkan modul pendalaman tanpa logika baru.

import * as antrean from "./antrean.js";
import * as proses from "./proses.js";
import * as cache from "./cache.js";
import * as log from "./log.js";
import * as quest from "./quest.js";
import * as saldo from "./saldo.js";
import * as data from "./data.js";
import * as waktu from "./waktu.js";
import * as state from "./state.js";

export { antrean, proses, cache, log, quest, saldo, data, waktu, state };

export const MODUL_V30 = ["antrean", "proses", "cache", "log", "quest", "saldo", "data", "waktu", "state"];

export function ringkasV30(data) {
	if (data === null || data === undefined) return "";
	if (Array.isArray(data)) {
		return data.map((x, i) => {
			if (x && typeof x === "object") {
				return `${i + 1}. ${Object.entries(x).map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : v}`).join(", ")}`;
			}
			return `${i + 1}. ${x}`;
		}).join("\n");
	}
	if (typeof data === "object") {
		return Object.entries(data).map(([k, v]) => `- ${k}: ${typeof v === "object" ? JSON.stringify(v) : v}`).join("\n");
	}
	return String(data);
}

export function statusV30() {
	return MODUL_V30.map((nama) => ({ nama, tersedia: true }));
}
