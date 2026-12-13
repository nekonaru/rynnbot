// Audit v56: eliminasi konten sholat, menu tombol dinamis, dan keluarga fitur baru.

import fs from "fs";

const masalah = [];
const baca = (f) => fs.readFileSync(f, "utf8");
const harus = (berkas, pola, pesan) => {
	if (!pola.test(baca(berkas))) masalah.push(`${berkas}: ${pesan}`);
};

// 1. Nol konten sholat di kode inti dan dokumentasi aktif.
const polaSholat = /sholat|shalat|waktusholat|jadwalSholat|intervalSholat/i;
for (const f of ["handler.js", "index.js", "settings.js", "src/message.js", "README.md", "lib/daftar-perintah.txt", "lib/template_menu.js"]) {
	if (polaSholat.test(baca(f))) masalah.push(`${f}: masih ada konten sholat`);
}
if (/case "waktusholat"/.test(baca("handler.js"))) masalah.push("handler.js: case waktusholat masih ada");

// 2. Menu tombol dinamis.
harus("lib/template_menu.js", /barisKategoriMenu\(prefix\)/, "daftar kategori menu tombol tidak memakai helper dinamis");
harus("lib/menu-builder.js", /menu \$\{k\.kategori\.toLowerCase\(\)\}/, "baris kategori menu tombol tidak mengarah ke .menu kategori");
if (/Menu Pencarian/.test(baca("lib/template_menu.js"))) masalah.push("template_menu.js: daftar menu statis lama masih ada");
harus("handler.js", /sendButtonMsg/, "submenu tidak memakai tombol navigasi");
harus("handler.js", /displayText: "Kembali"/, "tombol kembali tidak ada di submenu");

// 3. Keluarga fitur baru.
for (const c of ["primbon", "anon", "attp", "qc", "giveaway", "ultah", "rpg", "terabox", "aifoto"]) {
	harus("handler.js", new RegExp(`case "${c}"`), `case ${c} tidak ada`);
	harus("lib/daftar-perintah.txt", new RegExp("\\$\\{setv\\} \\$\\{prefix\\}" + c + "\\|"), `perintah ${c} tidak terdaftar di menu`);
	harus("lib/deskripsi-perintah.js", new RegExp(`"${c}":`), `deskripsi ${c} tidak ada`);
}
for (const modul of ["primbon", "anon", "giveaway", "ultah", "rpg", "unduh", "aifoto", "stiker-lanjut"]) {
	if (!fs.existsSync(`lib/v56/${modul}.js`)) masalah.push(`lib/v56/${modul}.js hilang`);
}
harus("lib/v56/indeks.js", /ambilModul|export \* as/, "indeks v56 tidak mengekspor modul");

console.log(JSON.stringify({ masalah }, null, 2));
if (masalah.length) process.exit(1);
