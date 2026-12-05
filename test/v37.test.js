import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import { NAMA_STATE, pasangSweeperState } from "../lib/handler/state-sweeper.js";
import { infoCommand, daftarKategoriCommand } from "../lib/command-registry.js";
import { bangunAllMenuRingkas, bangunAllMenu } from "../lib/menu-builder.js";
import { formatterTanggal, jumlahFormatter } from "../lib/formatter-tanggal.js";
import { daftarAksiDasar } from "../lib/menu-aksi.js";

test("sweeper mencakup state lama dan baru", () => {
	assert.ok(NAMA_STATE.includes("quizState"));
	assert.ok(NAMA_STATE.includes("transferPending"));
	assert.ok(NAMA_STATE.includes("turnamenMesin"));
	const g = { transferPending: new Map([["a", { at: 1 }], ["b", { at: Date.now() }]]) };
	pasangSweeperState({ globalObj: g, dbObj: {}, batasMenit: 15, intervalMenit: 600 });
	assert.equal(g.transferPending.has("a"), false);
	assert.equal(g.transferPending.has("b"), true);
	clearInterval(g._stateSweeper);
});

test("sweeper membersihkan state db v31 dan v33", () => {
	const db = {
		gameBaruV31: { chat: { lama: { dibuatAt: 1 }, baru: { dibuatAt: Date.now() } } },
		arcadeV33: { chat: { lama: { dibuatAt: 1 }, baru: { dibuatAt: Date.now() } } },
	};
	const g = {};
	pasangSweeperState({ globalObj: g, dbObj: db, batasMenit: 15, intervalMenit: 600 });
	assert.deepEqual(Object.keys(db.gameBaruV31.chat), ["baru"]);
	assert.deepEqual(Object.keys(db.arcadeV33.chat), ["baru"]);
	clearInterval(g._stateSweeper);
});

test("registry mencari perintah dengan indeks", () => {
	assert.equal(infoCommand("pengumumanbuat")?.command, "pengumumanbuat");
	assert.equal(infoCommand(".allmenu")?.command, "allmenu");
	assert.equal(infoCommand("tidak-ada"), null);
	assert.equal(daftarKategoriCommand(), daftarKategoriCommand());
});

test("formatter tanggal setara dengan toLocale", () => {
	const d = new Date("2026-12-01T14:05:30Z");
	const sebelum = jumlahFormatter();
	for (const tz of ["Asia/Jakarta", "UTC", undefined]) {
		const opsi = tz ? { timeZone: tz } : {};
		assert.equal(
			formatterTanggal("tanggal", "en-GB", tz, {}).format(d),
			d.toLocaleDateString("en-GB", opsi),
		);
		assert.equal(
			formatterTanggal("waktu", "en-GB", tz, { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(d),
			d.toLocaleTimeString("en-GB", { ...opsi, hour12: false }),
		);
	}
	assert.ok(jumlahFormatter() >= sebelum);
});

test("allmenu rapi tanpa connector gabung", () => {
	for (const teks of [bangunAllMenuRingkas("", "."), bangunAllMenu("", ".")]) {
		assert.match(teks, /KATEGORI MENU/);
		assert.equal(teks.includes("╰─┬────❍\n╭─┴❍╭"), false);
		assert.match(teks, /╰──────❍\n\n╭──❍/);
	}
});

test("tidak ada pola lama pada jalur panas", () => {
	const handler = fs.readFileSync("handler.js", "utf8");
	assert.equal(/global\.q\s*=/.test(handler), false);
	assert.equal(/^\s*pasangSweeperState\(\);/m.test(handler), false);
	assert.match(handler, /formatterTanggal\("hari"/);
	assert.match(handler, /await ambilCanvas\(\)/);
	const pesan = fs.readFileSync("src/message.js", "utf8");
	assert.match(pesan, /RYNN_DEV === "1" \? `..\/handler\.js\?update=/);
});

test("audit native tersedia", () => {
	const p = JSON.parse(fs.readFileSync("package.json", "utf8"));
	assert.ok(p.scripts["audit:native"]);
	assert.equal(daftarAksiDasar().length, 133);
});
