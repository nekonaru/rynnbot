// Registi fitur v31. Menggabungkan modul baru tanpa mengubah modul lama.

import * as pengingat from "./pengingat.js";
import * as acak from "./acak.js";
import * as gamebaru from "./gamebaru.js";
import * as favorit from "./favorit.js";
import * as identitas from "./identitas.js";
import * as asuransi from "./asuransi.js";
import * as lelang from "./lelang.js";
import * as keamanan from "./keamanan.js";

export { pengingat, acak, gamebaru, favorit, identitas, asuransi, lelang, keamanan };

export const MODUL_V31 = ["pengingat", "acak", "gamebaru", "favorit", "identitas", "asuransi", "lelang", "keamanan"];

export function ringkasV31(data) {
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

export function statusV31() {
	return MODUL_V31.map((nama) => ({ nama, tersedia: true }));
}
