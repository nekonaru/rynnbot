// Audit rumus v45. Menjaga satu sumber rumus dan semantik kas yang benar.

import fs from "fs";

const masalah = [];
const baca = (f) => fs.readFileSync(f, "utf8");

const warna = baca("lib/v41/kodewarna.js");
for (const nama of ["heksKeRgb", "rgbKeHeks", "rgbKeHsl", "hslKeRgb", "luminansi"]) {
	if (!new RegExp(`export function ${nama}\\(`).test(warna)) masalah.push(`kodewarna tidak mengekspor ${nama}`);
}

const palet = baca("lib/v41/palet.js");
if (!/from "\.\/kodewarna\.js"/.test(palet)) masalah.push("palet tidak memakai kodewarna");
if (/^function (heks|parse|rgbKeHsl|hslKeHeks|luminansi)\(/m.test(palet)) masalah.push("palet masih menduplikasi rumus warna");

const peringkat = baca("lib/v42/peringkat.js");
if (!/from "\.\.\/kekayaan\.js"/.test(peringkat)) masalah.push("peringkat tidak memakai kekayaan terpadu");
if (/from "\.\.\/v41\/saham\.js"|from "\.\.\/v41\/pasar\.js"/.test(peringkat)) masalah.push("peringkat masih mengimpor harga langsung");

if (!/hitungKekayaan/.test(baca("lib/v40/statistikku.js"))) masalah.push("statistikku tidak menampilkan kekayaan");

const kas = baca("lib/v41/kas.js");
const blokUtang = kas.slice(kas.indexOf('if (aksi === "utang")'), kas.indexOf('if (aksi === "lunas")'));
if (/k\.saldo\s*[+-]=/.test(blokUtang)) masalah.push("utang masih mengubah saldo kas");
const blokLunas = kas.slice(kas.indexOf('if (aksi === "lunas")'), kas.indexOf('if (aksi === "tutup")'));
if (!/k\.saldo \+= bayar/.test(blokLunas)) masalah.push("pelunasan tidak menambah saldo kas");

const distribusi = baca("lib/v41/distribusi.js");
if (!/b\.length === 1/.test(distribusi)) masalah.push("distribusi normal belum menerima satu argumen");

const kekayaan = baca("lib/kekayaan.js");
if (!/hargaSaham/.test(kekayaan) || !/hargaBarang/.test(kekayaan)) masalah.push("kekayaan tidak memakai harga modul v41");

console.log(JSON.stringify({ masalah }, null, 2));
if (masalah.length) process.exit(1);
