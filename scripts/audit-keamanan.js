// Audit keamanan v54. Menjaga batas input dan kunci aman.

import fs from "fs";

const masalah = [];
const baca = (f) => fs.readFileSync(f, "utf8");
const harus = (berkas, pola, pesan) => {
	if (!pola.test(baca(berkas))) masalah.push(`${berkas}: ${pesan}`);
};

harus("lib/kunci-aman.js", /__proto__/, "daftar kunci terlarang tidak ada");
harus("lib/v50/dev.js", /MAKS_POLA/, "pola regex tidak dibatasi");
harus("lib/v50/dev.js", /backtracking berat/, "pola regex tidak disaring");
harus("handler.js", /if \(!\/\^\[a-z0-9_\]\+\$\/\.test\(namaCase\)\)/, "nama case tidak divalidasi");
harus("handler.js", /data\.match\(regex\) \|\| \[\]\)\.length !== 1/, "penghapusan case tidak dicek jumlahnya");
harus("handler.js", /if \(!\/\^\[a-z0-9_\]\+\$\/\.test\(q\)\)/, "nama alias tidak divalidasi");
harus("lib/v50/ekspresi.js", /Ekspresi terlalu dalam/, "kedalaman ekspresi tidak dibatasi");
harus("lib/v41/logika.js", /kedalaman > 100/, "kedalaman logika tidak dibatasi");
harus("lib/v50/perluasan.js", /__proto__.*constructor.*prototype/, "ratakan JSON tidak menyaring kunci berbahaya");
harus("lib/v40/warung.js", /kunciAman/, "warung tidak memakai kunci aman");
harus("lib/v40/voting.js", /kunciAman/, "voting tidak memakai kunci aman");
harus("lib/v40/klub.js", /kunciAman/, "klub tidak memakai kunci aman");
harus("lib/v41/prompt.js", /kunciAman/, "prompt tidak memakai kunci aman");
harus("lib/v47/lokasi.js", /kunciAman/, "lokasi tidak memakai kunci aman");
harus("lib/v47/galang.js", /kunciAman/, "galang tidak memakai kunci aman");

// eval hanya untuk owner.
const handler = baca("handler.js");
for (const m of handler.matchAll(/\beval\(/g)) {
	const sekitar = handler.slice(Math.max(0, m.index - 500), m.index);
	if (!/!isCreator/.test(sekitar)) masalah.push("ada eval tanpa penjagaan owner di dekatnya");
}

// Jalur berkas dari pengguna harus lewat pathAman.
for (const baris of handler.split("\n")) {
	if (/path\.join\("\.\/database"|path\.join\("\.\/rynn-session"/.test(baris) && !/pathAman/.test(baris)) {
		masalah.push("path pengguna tanpa pathAman: " + baris.trim().slice(0, 100));
	}
}

// Tidak mencetak nilai lingkungan mentah.
if (/console\.log\([^)]*process\.env\./.test(handler)) masalah.push("handler mencetak process.env mentah");

console.log(JSON.stringify({ masalah }, null, 2));
if (masalah.length) process.exit(1);
