import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import { peringkat } from "../lib/v42/indeks.js";
import { statistikku } from "../lib/v40/indeks.js";
import { jumlahCase } from "../lib/command-registry.js";

const A = "a@s.whatsapp.net";
const B = "b@s.whatsapp.net";

test("v44: peringkat aktivitas memakai aktivitasV43", () => {
	const db = {
		users: {
			[A]: { aktivitasV43: [{ sumber: "a" }, { sumber: "b" }, { sumber: "c" }] },
			[B]: { aktivitasV43: [{ sumber: "a" }] },
		},
	};
	const lama = global.db;
	global.db = db;
	try {
		const hasil = peringkat.jalankan("peringkataktivitas", "");
		assert.match(hasil, /Peringkat Aktivitas/);
		assert.match(hasil, /a: 3 aktivitas/);
		assert.match(hasil, /b: 1 aktivitas/);
	} finally {
		global.db = lama;
	}
});

test("v44: statistikku menampilkan sisa kredit", () => {
	const db = { users: { [A]: { kreditV41: { sisa: 45000 } } } };
	assert.match(statistikku.jalankan("statistikkuringkas", "", { db, sender: A }), /Sisa kredit: 45\.000/);
});

test("v44: timer menfes dibatalkan sebelum diganti", () => {
	const h = fs.readFileSync("handler.js", "utf8");
	assert.match(h, /clearTimeout\(menfesTimeouts\.get\(m\.sender\)\)/);
	assert.match(h, /clearTimeout\(menfesTimeouts\.get\(tujuan\)\)/);
});

test("v44: timer sholat di-unref", () => {
	const s = fs.readFileSync("index.js", "utf8");
	assert.match(s, /\}, 60000\)\.unref\?\.\(\);/);
	assert.match(s, /\}, msUntilNext\)\.unref\?\.\(\);/);
});

test("v44: audit lingkungan tersedia", () => {
	const p = JSON.parse(fs.readFileSync("package.json", "utf8"));
	assert.ok(p.scripts["audit:lingkungan"]);
	assert.ok(fs.existsSync("scripts/audit-lingkungan.js"));
	assert.equal(jumlahCase(), 2734);
});
