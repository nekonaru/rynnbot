// Audit v49. Menjaga integrasi lintas modul dan cache terbatas.

import fs from "fs";

const masalah = [];
const baca = (f) => fs.readFileSync(f, "utf8");

const tantangan = baca("lib/v47/perluasan.js");
if (!/Number\(t\.hadiah\) \|\| 5/.test(tantangan)) masalah.push("klaim tantangan tidak memakai hadiah yang disetel");

const stat = baca("lib/v40/statistikku.js");
if (!/nilaiAset/.test(stat)) masalah.push("statistikku tidak memakai nilai properti");
if (!/petualanganV48/.test(stat)) masalah.push("statistikku tidak menampilkan petualangan");

const peringkat = baca("lib/v42/peringkat.js");
if (!/from "\.\.\/v48\/properti\.js"/.test(peringkat)) masalah.push("peringkat properti tidak memakai modul v48");
if (!/"properti"/.test(peringkat)) masalah.push("aksi peringkat properti tidak ada");

const ensiklopedia = baca("lib/v48/ensiklopedia.js");
if (!/_indeks/.test(ensiklopedia)) masalah.push("ensiklopedia tidak memakai indeks cache");
if (!/if \(_indeks\) return _indeks;/.test(ensiklopedia)) masalah.push("indeks ensiklopedia tidak dipakai ulang");

const paket = JSON.parse(baca("package.json"));
for (const d of ["lodash", "moment", "mathjs"]) if (paket.dependencies[d]) masalah.push(`dependency baru: ${d}`);

console.log(JSON.stringify({ masalah }, null, 2));
if (masalah.length) process.exit(1);
