// Audit v52. Menjaga hub musik tetap lengkap dan tanpa aksi ganda.

import { daftarMusik, jalankan } from "../lib/v50/musik.js";

const masalah = [];
const aksi = daftarMusik();
if (new Set(aksi).size !== aksi.length) masalah.push("ada aksi musik ganda");
if (aksi.length < 40) masalah.push("aksi musik terlalu sedikit");
const hub = jalankan("musik", "");
for (const a of aksi) {
	if (!hub.includes(a)) masalah.push(`aksi ${a} tidak ada di hub`);
}
if (hub.length > 4096) masalah.push("hub terlalu panjang untuk satu pesan");
if (!/\.musik <aksi> \(81 aksi\)/i.test(hub)) masalah.push("hub tidak memberi petunjuk pemakaian");

console.log(JSON.stringify({ aksi: aksi.length, panjangHub: hub.length, masalah }, null, 2));
if (masalah.length) process.exit(1);
