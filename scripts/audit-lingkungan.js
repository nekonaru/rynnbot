// Audit lingkungan v44. Menjaga timer, listener, dan store tetap berbatas.

import fs from "fs";

const masalah = [];
const index = fs.readFileSync("index.js", "utf8");
const handler = fs.readFileSync("handler.js", "utf8");

// Semua setInterval di index.js harus di-unref sebelum blok berikutnya.
let posisi = 0;
while ((posisi = index.indexOf("setInterval(", posisi)) >= 0) {
	const potong = index.slice(posisi, posisi + 4000);
	if (!potong.includes(".unref")) masalah.push(`setInterval pada index.js:${index.slice(0, posisi).split("\n").length} tanpa unref`);
	posisi += 10;
}

// Listener sinyal tidak boleh didaftarkan dua kali.
if ((index.match(/process\.on\("SIGINT"/g) || []).length !== 1) masalah.push("SIGINT ganda di index.js");
if ((index.match(/process\.on\("SIGTERM"/g) || []).length !== 1) masalah.push("SIGTERM ganda di index.js");
if (/pasangGuardProses/.test(index)) masalah.push("guard proses masih dipasang di index.js");

// Store punya batas per chat dan jumlah chat.
const pesan = fs.readFileSync("src/message.js", "utf8");
if (!/maxChatLen/.test(pesan) || !/maxStoreChats/.test(pesan)) masalah.push("store tidak berbatas");

// Timer menfes dibatalkan sebelum diganti.
if (!/clearTimeout\(menfesTimeouts\.get\(m\.sender\)\)/.test(handler)) masalah.push("timer menfes tidak dibatalkan saat diganti");

// Cache keluarga berbatas.
const menu = fs.readFileSync("lib/menu-builder.js", "utf8");
if (!/BATAS_KELUARGA_CACHE/.test(menu)) masalah.push("cache keluarga tidak berbatas");

// Tidak ada watcher tanpa RYNN_DEV.
for (const f of ["settings.js", "lib/template_menu.js", "src/message.js"]) {
	const s = fs.readFileSync(f, "utf8");
	if (/watch(File)?\(|chokidar\.watch\(/.test(s) && !/RYNN_DEV/.test(s)) masalah.push(`${f}: watcher tanpa RYNN_DEV`);
}

console.log(JSON.stringify({ masalah }, null, 2));
if (masalah.length) process.exit(1);
