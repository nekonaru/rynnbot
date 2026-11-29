// Registi fitur v28. Menggabungkan modul pendalaman tanpa logika baru.

import * as matematika from "./matematika.js";
import * as sains from "./sains.js";
import * as media from "./media.js";
import * as game from "./game.js";
import * as prestasi from "./prestasi.js";
import * as konsistensi from "./konsistensi.js";

export { matematika, sains, media, game, prestasi, konsistensi };

export const MODUL_V28 = ["matematika", "sains", "media", "game", "prestasi", "konsistensi"];

export function ringkasV28(data) {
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

export function statusV28() {
	return MODUL_V28.map((nama) => ({ nama, tersedia: true }));
}
