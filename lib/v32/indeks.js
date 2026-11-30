// Registi fitur v32. Menggabungkan modul integrasi tanpa logika baru.

import * as progres from "./progres.js";
import * as skor from "./skor.js";
import * as belajar from "./belajar.js";
import * as ekonomi from "./ekonomi.js";
import * as komunitas from "./komunitas.js";
import * as media from "./media.js";
import * as sistem from "./sistem.js";
import * as asisten from "./asisten.js";
import * as lapor from "./lapor.js";

export { progres, skor, belajar, ekonomi, komunitas, media, sistem, asisten, lapor };

export const MODUL_V32 = ["progres", "skor", "belajar", "ekonomi", "komunitas", "media", "sistem", "asisten", "lapor"];

export function ringkasV32(data) {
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

export function statusV32() {
	return MODUL_V32.map((nama) => ({ nama, tersedia: true }));
}
