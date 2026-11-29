// Registi fitur v29. Menggabungkan modul pendalaman tanpa logika baru.

import * as geografi from "./geografi.js";
import * as sejarah from "./sejarah.js";
import * as bahasa from "./bahasa.js";
import * as owner from "./owner.js";
import * as keamanan from "./keamanan.js";
import * as media from "./media.js";

export { geografi, sejarah, bahasa, owner, keamanan, media };

export const MODUL_V29 = ["geografi", "sejarah", "bahasa", "owner", "keamanan", "media"];

export function ringkasV29(data) {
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

export function statusV29() {
	return MODUL_V29.map((nama) => ({ nama, tersedia: true }));
}
