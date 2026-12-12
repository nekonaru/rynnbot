import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import { kunciAman, pasangAman } from "../lib/kunci-aman.js";
import { dev, ekspresi } from "../lib/v50/indeks.js";
import { logika } from "../lib/v41/indeks.js";
import { warung, voting, klub } from "../lib/v40/indeks.js";
import { prompt } from "../lib/v41/indeks.js";
import { lokasi } from "../lib/v47/indeks.js";
import { perluasan as perluasan50 } from "../lib/v50/indeks.js";
import { jumlahCase } from "../lib/command-registry.js";

const A = "a@s.whatsapp.net";

test("v54: kunci aman menolak prototipe", () => {
	assert.equal(kunciAman("__proto__"), null);
	assert.equal(kunciAman("constructor"), null);
	assert.equal(kunciAman("prototype"), null);
	assert.equal(kunciAman("  "), null);
	assert.equal(kunciAman("kopi"), "kopi");
	assert.equal(kunciAman("x".repeat(100), 10).length, 10);
	const obj = {};
	assert.equal(pasangAman(obj, "__proto__", { jahat: 1 }), false);
	assert.equal(pasangAman(obj, "aman", 1), true);
	assert.equal(obj.aman, 1);
});

test("v54: regex pengguna dibatasi dan disaring", () => {
	assert.match(dev.jalankan("devregex", "\\d+ | abc 123"), /123/);
	assert.match(dev.jalankan("devregex", "a| " + "x".repeat(2100)), /maksimal 2000/);
	assert.match(dev.jalankan("devregex", "a".repeat(201) + " | x"), /maksimal 200/);
	assert.match(dev.jalankan("devregex", "(a+)+ | aaaa"), /backtracking/);
});

test("v54: warung menolak kunci prototipe", () => {
	const db = { users: {}, warungV40: {} };
	warung.jalankan("warungbuka", "W", { db, chat: "g" });
	warung.jalankan("warungbeli", "__proto__ 1 100", { db, chat: "g" });
	assert.equal(Object.prototype.jumlah, undefined);
	assert.equal(Object.prototype.harga, undefined);
	assert.equal(({}).jumlah, undefined);
});

test("v54: voting dan klub menolak opsi prototipe", () => {
	const db = { users: { [A]: {} }, votingV40: {}, klubV40: {} };
	voting.jalankan("votingbuat", "Judul | __proto__ | aman", { db, chat: "g", sender: A });
	const v = db.votingV40.g;
	assert.equal(Object.prototype.hasOwnProperty.call(v.opsi, "__proto__"), false);
	assert.equal(Object.prototype.hasOwnProperty.call(v.opsi, "aman"), true);
	klub.jalankan("klubbuat", "__proto__", { db, sender: A });
	assert.equal(Object.prototype.hasOwnProperty.call(db.klubV40, "__proto__"), false);
});

test("v54: prompt dan lokasi menolak kunci prototipe", () => {
	const db = { users: { [A]: { promptV41: {} } } };
	assert.match(prompt.jalankan("promptsimpan", "__proto__ | isi", { db, sender: A }), /tidak valid/);
	assert.equal(Object.prototype.hasOwnProperty.call(db.users[A].promptV41, "__proto__"), false);
	assert.match(lokasi.jalankan("lokasisimpan", "__proto__ 1 2", { db, sender: A }), /Format|tidak valid/);
	assert.equal(Object.prototype.hasOwnProperty.call(db.users[A].lokasiV47 || {}, "__proto__"), false);
});

test("v54: ratakan JSON menyaring kunci berbahaya", () => {
	const hasil = perluasan50.json("jsonratakan", '{"__proto__":{"jahat":1},"aman":{"x":2}}');
	assert.equal(hasil.includes("__proto__"), false);
	assert.match(hasil, /aman\.x = 2/);
	assert.equal(Object.prototype.jahat, undefined);
});

test("v54: ekspresi sangat dalam tidak membuat bot mati", () => {
	const dalam = "(".repeat(500) + "1" + ")".repeat(500);
	const hasil = ekspresi.jalankan("ekspresihitung", dalam);
	assert.match(hasil, /terlalu dalam|Gagal/);
	assert.match(ekspresi.jalankan("ekspresihitung", "2+3*4"), /14/);
});

test("v54: logika sangat dalam tidak melempar", () => {
	const dalam = "(".repeat(300) + "p" + ")".repeat(300);
	let hasil;
	assert.doesNotThrow(() => {
		hasil = logika.jalankan("logikatabel", dalam);
	});
	assert.equal(typeof hasil, "string");
	assert.match(hasil, /tidak valid|tidak ada/i);
});

test("v54: audit keamanan tersedia dan jumlah case tetap", () => {
	const p = JSON.parse(fs.readFileSync("package.json", "utf8"));
	assert.ok(p.scripts["audit:keamanan"]);
	assert.ok(fs.existsSync("scripts/audit-keamanan.js"));
	assert.equal(jumlahCase(), 2735);
});
