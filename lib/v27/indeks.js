// Registi fitur v27. Menggabungkan modul pendalaman tanpa logika baru.

import * as produktivitas from "./produktivitas.js";
import * as arsip from "./arsip.js";
import * as kursus from "./kursus.js";
import * as inventaris from "./inventaris.js";
import * as sosial from "./sosial.js";
import * as keamanan from "./keamanan.js";
import * as teks from "./teks.js";

export { produktivitas, arsip, kursus, inventaris, sosial, keamanan, teks };

export const MODUL_V27 = ["produktivitas", "arsip", "kursus", "inventaris", "sosial", "keamanan", "teks"];

export function ringkasV27(data) {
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

export function statusV27() {
	return MODUL_V27.map((nama) => ({ nama, tersedia: true }));
}
