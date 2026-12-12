import { test } from "node:test";
import assert from "node:assert/strict";
import { musik } from "../lib/v50/indeks.js";
import { jumlahCase } from "../lib/command-registry.js";

const j = (aksi, arg = "") => musik.jalankan("musik" + aksi, arg);

test("v52: hub musik memuat semua kelompok", () => {
	assert.equal(musik.daftarMusik().length >= 46, true);
	const hub = musik.jalankan("musik", "");
	for (const k of ["dasar nada", "tangga nada", "akor", "harmoni", "ritme", "notasi", "alat"]) assert.match(hub, new RegExp(k, "i"));
	assert.match(hub, /81 aksi/);
	assert.equal(jumlahCase(), 2735);
});

test("v52: dasar nada", () => {
	assert.match(j("nada", "A4"), /440 Hz/);
	assert.match(j("nada", "A4"), /MIDI: 69/);
	assert.match(j("midi", "A4"), /69/);
	assert.match(j("midi", "69"), /A4/);
	assert.match(j("oktaf", "A4 1"), /A5/);
	assert.match(j("enharmonik", "C#4"), /C#.*Db|Db.*C#/);
	assert.match(j("balik", "C4 E4"), /ters mayor/);
	assert.match(j("balik", "C4 E4"), /sekst minor/);
	assert.match(j("periode", "440"), /2,273 ms/);
	assert.match(j("nada", "Z9"), /Format/);
});

test("v52: tangga nada dan mode", () => {
	assert.match(j("mode", "D dorian"), /D4 E4 F4 G4 A4 B4 C5/);
	assert.equal(j("kromatik", "C").split(":")[1].trim().split(/\s+/).length, 12);
	assert.match(j("pentatonik", "A minor"), /A4 C5 D5 E5 G5/);
	assert.match(j("blues", "A"), /A4 C5 D5 D#5 E5 G5/);
	assert.match(j("harmonikminor", "A"), /G#5/);
	assert.match(j("melodiminor", "A"), /F#5/);
	assert.match(j("wholetone", "C"), /C4 D4 E4 F#4 G#4 A#4/);
	assert.match(j("diminished", "C"), /C4 D4 D#4 F4 F#4 G#4 A4 B4/);
	assert.match(j("derajat", "C E mayor"), /derajat ke-3/);
	assert.match(j("derajat", "C F# mayor"), /tidak ada/);
});

test("v52: akor lanjutan", () => {
	const balik = j("akorbalik", "C mayor");
	assert.match(balik, /root position: C4 E4 G4/);
	assert.match(balik, /inversi 1: E4 G4 C5/);
	assert.match(balik, /inversi 2: G4 C5 E5/);
	assert.match(j("akorkomponen", "C mayor"), /akar: C4[\s\S]*terts besar: E4[\s\S]*kuint: G4/);
	assert.match(j("akoranalisis", "C E G"), /C mayor/);
	assert.match(j("akoranalisis", "C"), /Format/);
	assert.equal(j("akorseventh", "C").split("\n").length, 5);
	assert.match(j("akorsus", "D"), /sus2: D4 E4 A4[\s\S]*sus4: D4 G4 A4/);
	assert.equal(j("akorextended", "C").split("\n").length, 3);
	assert.match(j("power", "E"), /E4 B4 E5/);
});

test("v52: ritme", () => {
	assert.match(j("birama", "4/4"), /4 ketukan/);
	assert.match(j("birama", "7/5"), /tidak valid/);
	assert.match(j("tempo", "120"), /500 ms/);
	assert.match(j("ketuk", "120 1/8"), /250 ms/);
	assert.match(j("triplet", "120"), /166,67 ms/);
	assert.match(j("pola", "rock"), /Pola rock/);
	assert.match(j("drum", "rock"), /K = kick/);
	assert.match(j("tempo", "5"), /Format/);
	assert.match(j("pola", "zzz"), /Pola:/);
});

test("v52: harmoni dan analisis", () => {
	assert.match(j("kunci", "C D E F G A B"), /C mayor/);
	assert.match(j("kunci", "C D"), /Format/);
	assert.equal(j("harmonisasi", "C mayor").split("\n").length, 7);
	assert.match(j("harmonisasi", "A minor"), /^i /m);
	assert.match(j("kadens", "autentik"), /V ke I/);
	assert.match(j("kadens", ""), /Kadens:/);
	assert.match(j("kadens", "zzz"), /tidak ada/);
	assert.match(j("lingkar", "C"), /^Lingkar kuint dari C:\nC -> G -> D -> A/);
	assert.match(j("relatif", "C mayor"), /A3 minor/);
	assert.match(j("relatif", "A minor"), /C5 mayor/);
});

test("v52: notasi", () => {
	assert.match(j("notasi", "F#4"), /= fi/);
	assert.match(j("notasi", "C4"), /= do/);
	assert.match(j("solfege", "do re mi"), /C D E/);
	assert.match(j("solfege", "do zz"), /Format/);
	assert.match(j("notasiangka", "1 2 3 4 5 6 7 C"), /C D E F G A B/);
	assert.match(j("notasiangka", "1 2"), /Format/);
});

test("v52: alat musik", () => {
	const t = j("tuning", "gitar");
	assert.match(t, /E2/);
	assert.match(t, /Hz/);
	assert.match(j("tuning", "zzz"), /Tuning:/);
	assert.match(j("capo", "G C D 3"), /Bunyi: A# D# F/);
	assert.match(j("capo", "G C D 99"), /Format/);
	assert.match(j("capo", "3"), /akor/);
	assert.match(j("fretboard", ""), /E2/);
	assert.match(j("fretboard", ""), /12/);
	assert.match(j("piano", ""), /Papan piano/);
});

test("v52: input acak tidak melempar", () => {
	let seed = 7;
	const acak = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
	const pilih = (a) => a[Math.floor(acak() * a.length)];
	const teks = ["", " ", "C", "C4", "Z", "1 2 3", "a b c", "120", "4/4", "#", "99", "do re", "C E G", "rock", "gitar", "|"];
	for (const aksi of musik.daftarMusik()) {
		for (let i = 0; i < 8; i++) {
			const arg = pilih(teks);
			let h;
			try {
				h = j(aksi, arg);
			} catch (e) {
				assert.fail(`${aksi} ${JSON.stringify(arg)} melempar: ${e.message}`);
			}
			assert.equal(typeof h, "string");
			assert.equal(/NaN|\[object Object\]|undefined/.test(h), false, `${aksi} ${JSON.stringify(arg)} -> ${h.slice(0, 100)}`);
		}
	}
});
