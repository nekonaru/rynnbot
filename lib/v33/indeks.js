// Registi fitur v33. Menggabungkan modul game, data, dan edukasi.

import * as datakata from "./datakata.js";
import * as datakreatif from "./datakreatif.js";
import * as datageo from "./datageo.js";
import * as databudaya from "./databudaya.js";
import * as datasejarah from "./datasejarah.js";
import * as dataaudit from "./dataaudit.js";
import * as arcade from "./arcade.js";
import * as teki from "./teki.js";
import * as edukuis from "./edukuis.js";
import * as flashcard from "./flashcard.js";

export { datakata, datakreatif, datageo, databudaya, datasejarah, dataaudit, arcade, teki, edukuis, flashcard };

export const MODUL_V33 = ["datakata", "datakreatif", "datageo", "databudaya", "datasejarah", "dataaudit", "arcade", "teki", "edukuis", "flashcard"];

export function ringkasV33(data) {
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

export function statusV33() {
	return MODUL_V33.map((nama) => ({ nama, tersedia: true }));
}
