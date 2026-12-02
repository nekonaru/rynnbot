import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import { stateBersih } from "../lib/v30/state.js";
import { keluargaDari, ringkasanKategori } from "../lib/menu-builder.js";
import { bersihkanStateSekarang } from "../lib/handler/state-sweeper.js";
import { daftarCommandV2 } from "../lib/command-registry.js";

test("state v30 membersihkan semua ruang", () => {
	const db = {
		stateV30: [{ a: 1, at: 1, dicatat: true }],
		stateV30Riwayat: [{ a: 2, at: 1, dicatat: true }],
		stateV30Papan: [{ a: 3, at: 1, dicatat: true }],
		stateV30Audit: [{ a: 4, at: 1, dicatat: true }],
	};
	const hasil = stateBersih(db);
	assert.ok(hasil.dihapus >= 4);
	for (const k of ["stateV30", "stateV30Riwayat", "stateV30Papan", "stateV30Audit"]) {
		assert.equal(db[k].length, 0, k);
	}
});

test("keluarga memakai cache", () => {
	assert.equal(keluargaDari("pengumumanbuat"), "pengumuman");
	assert.equal(keluargaDari("PENGUMUMANBUAT"), "pengumuman");
	assert.equal(keluargaDari(""), null);
	assert.equal(keluargaDari("tidak-ada"), null);
	assert.match(ringkasanKategori(), /UMUM/);
});

test("sweeper manual memakai daftar resmi", () => {
	const g = { transferPending: new Map([["a", { at: 1 }], ["b", { at: Date.now() + 60000 }]]) };
	assert.equal(bersihkanStateSekarang({ globalObj: g, dbObj: {}, batasMenit: 0 }), 1);
	assert.equal(g.transferPending.has("a"), false);
	assert.equal(g.transferPending.has("b"), true);
});

test("impor sekali pakai bersifat malas", () => {
	const h = fs.readFileSync("handler.js", "utf8");
	for (const modul of ["awesome-phonenumber", "./src/clonebot.js", "./lib/scraper.js", "./lib/werewolf.js"]) {
		assert.equal(new RegExp(`^import .*from "${modul.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}";`, "m").test(h), false, modul);
	}
	assert.match(h, /function ambilImporV38\(/);
	assert.match(h, /await parsePhoneNumber\(/);
	assert.match(h, /await bukaPanel\(/);
});

test("default database diangkat ke level modul", () => {
	const s = fs.readFileSync("src/message.js", "utf8");
	assert.match(s, /^const DEFAULT_SET = \{/m);
	assert.match(s, /^const DEFAULT_USER = \{/m);
	assert.equal(/const defaultSetBot = \{/.test(s), false);
});

test("registry tetap lengkap", () => {
	assert.ok(daftarCommandV2().length > 900);
});
