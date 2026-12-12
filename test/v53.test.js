import { test } from "node:test";
import assert from "node:assert/strict";
import { musik } from "../lib/v50/indeks.js";
import { daftarCommandV2, daftarKategoriCommand, jumlahCase } from "../lib/command-registry.js";
import { siapkanData } from "../lib/data-state.js";

const j = (aksi, arg = "") => musik.jalankan("musik" + aksi, arg);

test("v53: musik menjadi kategori MUSIK", () => {
	const entri = daftarCommandV2().find((e) => e.command === "musik");
	assert.equal(entri.kategori, "MUSIK");
	const kategori = daftarKategoriCommand().map((k) => k.kategori);
	assert.ok(kategori.includes("MUSIK"));
	assert.equal(kategori.length, 15);
	assert.equal(jumlahCase(), 2735);
});

test("v53: hub musik memuat 81 aksi", () => {
	assert.equal(musik.daftarMusik().length, 81);
	const hub = musik.jalankan("musik", "");
	for (const k of ["dasar nada", "tangga nada", "akor", "harmoni", "ritme", "notasi", "alat", "lagu dan audio"]) assert.match(hub, new RegExp(k, "i"));
	assert.match(hub, /intervalnama/);
	assert.match(hub, /notbalok/);
});

test("v53: interval dan tangga nada", () => {
	assert.match(j("intervalnama", "4"), /ters mayor/);
	assert.match(j("intervalnama", "99"), /Format/);
	assert.match(j("intervalsusun", "4 3"), /C4 E4 G4/);
	assert.match(j("tangganama", "C D E F G A B"), /C mayor/);
	assert.match(j("tangganama", "C D"), /Format/);
	assert.match(j("modenama", "D E F G A B C"), /D dorian/);
	assert.match(j("tangganama", "C C# D"), /Tidak cocok/);
});

test("v53: harmoni lanjutan", () => {
	assert.match(j("fungsiharmoni", "G"), /derajat 5[\s\S]*dominan/);
	assert.match(j("fungsiharmoni", "G C"), /C mayor/);
	assert.match(j("fungsiharmoni", "F#"), /tidak ada/);
	assert.match(j("modulasi", "C G"), /C, Em, G, Am|C, Em, Am, G|bersama/);
	assert.match(j("modulasi", ""), /Format/);
	assert.match(j("akorroman", "C C Am F G"), /I vi IV V/);
	assert.match(j("akornext", "C G"), /Derajat V[\s\S]*I/);
});

test("v53: voicing arpeggio bassline", () => {
	const v = j("akorvoicing", "C mayor");
	assert.equal(v.split("\n").length, 3);
	assert.match(v, /close: C4 E4 G4/);
	assert.match(j("arpeggio", "C mayor"), /C4 E4 G4/);
	assert.match(j("arpeggio", "C mayor turun"), /G4 E4 C4/);
	assert.match(j("arpeggio", "C mayor bolakbalik"), /C4 E4 G4 E4/);
	assert.match(j("bassline", "C Am F G"), /C2 - A2 - F2 - G2/);
	assert.match(j("bassline", ""), /Format/);
});

test("v53: ritme dan tempo", () => {
	assert.match(j("tempoistilah", "allegro"), /120-168 BPM/);
	assert.match(j("tempoistilah", ""), /largo/);
	assert.match(j("tempoistilah", "zzz"), /tidak ada/);
	assert.match(j("biramakompleks", "7/8"), /Tujuh/);
	assert.match(j("poliritme", "3:2"), /6 langkah[\s\S]*X\.X\.X\.[\s\S]*X\.\.X\.\./);
	assert.match(j("poliritme", "x"), /Format/);
	assert.match(j("groove", "66"), /Swing 66 persen/);
	assert.match(j("groove", "10"), /Format/);
	assert.match(j("ritme", "q q h"), /Total: 4 ketuk/);
	assert.match(j("ritme", "zz"), /Format/);
	assert.match(j("metronom", "120 4"), /500 ms/);
	assert.match(j("ketukdaftar", "120"), /seperempat \(1\/4\): 500/);
});

test("v53: suara instrumen dinamika", () => {
	assert.match(j("suara", "soprano"), /C4 sampai C6[\s\S]*Hz/);
	assert.match(j("suara", ""), /soprano/);
	assert.match(j("instrument", "gitar"), /E2 sampai E6/);
	assert.match(j("jangkauan", "bass"), /Hz/);
	assert.match(j("dinamika", ""), /ppp/);
	assert.match(j("artikulasi", "staccato"), /pendek/);
	assert.match(j("equalizer", ""), /60 Hz/);
});

test("v53: diagram dan tabulatur", () => {
	const d = j("fretchord", "C mayor");
	assert.match(d, /Diagram akor C mayor/);
	assert.match(d, /O = senar terbuka/);
	assert.match(j("pianochord", "C mayor"), /Putih: C E G[\s\S]*Hitam: -/);
	assert.match(j("pianochord", "C# mayor"), /Hitam:/);
	assert.match(j("tabulatur", "C mayor"), /^Senar E2[\s\S]*e\|/);
	assert.match(j("carinada", "440 445"), /A4 \(440 Hz\)/);
	assert.match(j("carinada", "0 1"), /Format/);
});

test("v53: audio dan desibel", () => {
	assert.match(j("sampel", "60"), /Ukuran:[\s\S]*MB/);
	assert.match(j("sampel", "60 48000 1 24"), /48000 Hz/);
	assert.match(j("sampel", "0"), /Format/);
	assert.match(j("audioinfo", "10 128"), /menit/);
	assert.match(j("audioinfo", "0"), /Format/);
	assert.match(j("desibel", "6"), /3,9811 kali/);
	assert.match(j("desibel", "6 amplitudo"), /1,9953 kali/);
	assert.match(j("desibel", "x"), /Format/);
});

test("v53: kreatif deterministik", () => {
	const a = j("komposisi", "C mayor 8");
	const b = j("komposisi", "C mayor 8");
	assert.equal(a, b);
	assert.match(a, /8 nada/);
	assert.match(a, /Ritme:/);
	assert.match(j("melodi", "A minor 6"), /6 nada/);
	assert.match(j("notbalok", "C4 E4 G4"), /C5[\s\S]*B4[\s\S]*G4[\s\S]*E4/);
	assert.match(j("notbalok", "C2"), /Di luar paranada: C2/);
});

test("v53: lagu memakai dataset existing", async () => {
	await siapkanData();
	const h = j("lagu");
	assert.match(h, /Daerah:/);
	assert.match(j("lagu", "aceh"), /Aceh/i);
	assert.match(j("lagu", "zzzz"), /Tidak ada/);
});

test("v53: fuzz 81 aksi tidak melempar", () => {
	let seed = 99;
	const acak = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
	const pilih = (a) => a[Math.floor(acak() * a.length)];
	const teks = ["", " ", "C", "C4", "Z", "1 2 3", "a b c", "120", "4/4", "#", "99", "do re", "C E G", "rock", "gitar", "|", "3:2", "66", "q q h"];
	for (const aksi of musik.daftarMusik()) {
		for (let i = 0; i < 6; i++) {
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
