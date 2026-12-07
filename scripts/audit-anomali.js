// Audit anomali v43. Menjaga cache berbatas, jalur diam, dan integrasi aktivitas.

import fs from "fs";

const masalah = [];
const baca = (f) => fs.readFileSync(f, "utf8");

const menu = baca("lib/menu-builder.js");
if (!/BATAS_KELUARGA_CACHE/.test(menu)) masalah.push("cache keluarga tidak berbatas");
if (!/keluargaCache\.size >= BATAS_KELUARGA_CACHE\) keluargaCache\.clear\(\)/.test(menu)) masalah.push("cache keluarga tidak dibersihkan saat penuh");

const database = baca("src/database.js");
if (!/_statusCache = new WeakMap\(\)/.test(database)) masalah.push("checkStatus belum memakai cache");
if (!/c\.panjang !== _dir\.length/.test(database)) masalah.push("cache status tidak mengikuti panjang array");

const index = baca("index.js");
if (!/_aktivitasV43/.test(index)) masalah.push("penulisan berkala tidak memakai penanda aktivitas");
const posisiDb = index.indexOf("global._dbInterval");
if (posisiDb < 0 || !index.slice(posisiDb, posisiDb + 1200).includes(".unref()")) masalah.push("interval database tidak di-unref");

const handler = baca("handler.js");
if (!/global\._aktivitasV43 = Date\.now\(\);/.test(handler)) masalah.push("handler tidak menandai aktivitas");
if (/global\.q\s*=/.test(handler)) masalah.push("global.q masih ditimpa");

const hadiah = baca("lib/v40/hadiah.js");
if (!/aktivitasV43/.test(hadiah)) masalah.push("helper hadiah tidak mencatat aktivitas");
const stat = baca("lib/v40/statistikku.js");
if (!/aktivitasV43/.test(stat)) masalah.push("statistikku tidak menampilkan aktivitas");
const peringkat = baca("lib/v42/peringkat.js");
if (!/"hadiah"/.test(peringkat)) masalah.push("peringkat hadiah tidak ada");

// Semua modul state v40/v41/v42 harus punya batas.
for (const f of ["lib/v40/warung.js", "lib/v40/klub.js", "lib/v40/voting.js", "lib/v40/catatan.js", "lib/v41/carikata.js", "lib/v41/kuiscepat.js", "lib/v41/forum.js", "lib/v41/tantangan.js", "lib/v41/kas.js", "lib/v41/kontak.js", "lib/v41/prompt.js"]) {
	if (!/MAKS/.test(baca(f))) masalah.push(`${f}: tidak ada batas ukuran`);
}

console.log(JSON.stringify({ masalah }, null, 2));
if (masalah.length) process.exit(1);
