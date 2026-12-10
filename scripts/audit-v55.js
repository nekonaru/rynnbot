// Audit v55: cache store, pembungkus perintah, lazy fase 3, ekstraksi catur, kode mati.

import fs from "fs";
import path from "path";

const masalah = [];
const peringatan = [];
const baca = (f) => fs.readFileSync(f, "utf8");
const harus = (berkas, pola, pesan) => {
	if (!pola.test(baca(berkas))) masalah.push(`${berkas}: ${pesan}`);
};

// 1. Cache store.
harus("lib/db-serializer.js", /function versiChat/, "versi chat tidak ada");
harus("lib/db-serializer.js", /bersihCacheStore/, "pembersih cache tidak ada");
harus("lib/db-serializer.js", /statistikCacheStore/, "statistik cache tidak ada");
harus("scripts/bench-store.js", /200/, "bench store tidak memakai skala 200 chat");

// 2. Pembungkus perintah.
const handler = baca("handler.js");
harus("handler.js", /catatHasilPerintah/, "metrik perintah tidak dicatat di handler");
harus("handler.js", /pesanGagalPerintah/, "balasan gagal perintah tidak ada");
harus("handler.js", /_errPerintah/, "catch perintah tidak ada");
harus("handler.js", /ringkasMetrikPerintah\(\)/, "metrik tidak diringkas di sistemawal");
harus("lib/metrik-perintah.js", /tidak ada isi pesan|tanpa isi pesan/, "catatan tanpa isi pesan tidak ada");

// 3. Lazy fase 3: tanpa impor statis v12-v24, loader dipanggil sebelum switch.
const imporStatisLama = handler.split("\n").filter((l) => /^import\s*\{[^}]+\}\s+from\s+"(\.\/lib\/(v1[2-9]|v2[0-4]|data-v23)\/)/.test(l));
if (imporStatisLama.length) masalah.push(`masih ada ${imporStatisLama.length} impor statis v12-v24`);
const posisiLoader = handler.indexOf("siapkanModulLama()");
const posisiSwitch = handler.indexOf("switch (fileSha256 || command)");
if (posisiLoader < 0) masalah.push("siapkanModulLama tidak dipanggil");
else if (posisiSwitch > 0 && posisiLoader > posisiSwitch) masalah.push("siapkanModulLama dipanggil setelah switch");

// 4. Catur dari lib/catur.js.
harus("handler.js", /from "\.\/lib\/catur\.js"/, "handler tidak memakai lib/catur.js");
if (/const validPromotions = \{/.test(handler)) masalah.push("peta promosi inline masih ada di handler");
if (/new Chess\(/.test(handler)) masalah.push("pembuatan Chess langsung masih ada di handler");
harus("lib/catur.js", /statusPermainan/, "statusPermainan tidak ada");
harus("lib/catur.js", /normalisasiPromosi/, "normalisasiPromosi tidak ada");

// 5. Kode mati: laporkan kandidat, jangan gagalkan. Ekspor daftar* adalah
// konvensi registry dan tidak dihapus tanpa bukti pemakaian dinamis.
harus("lib/process-guard.js", /pasangGuardProses/, "process-guard hilang");
const teksTest = fs.existsSync("test/process-guard.test.js") ? baca("test/process-guard.test.js") : "";
if (!/process-guard/.test(teksTest)) peringatan.push("process-guard tidak lagi dipakai tes");
else peringatan.push("process-guard dipakai tes saja, bukan kode produksi; dipertahankan");

const jalan = (d, out = []) => {
	for (const e of fs.readdirSync(d, { withFileTypes: true })) {
		if (["node_modules", ".git", "database", "backup", "rynn-session"].includes(e.name)) continue;
		const p = path.join(d, e.name);
		if (e.isDirectory()) jalan(p, out);
		else if (e.name.endsWith(".js") && p.startsWith("lib")) out.push(p);
	}
	return out;
};
const semuaTeks = [];
const kumpul = (d) => {
	for (const e of fs.readdirSync(d, { withFileTypes: true })) {
		if (["node_modules", ".git", "database"].includes(e.name)) continue;
		const p = path.join(d, e.name);
		if (e.isDirectory()) kumpul(p);
		else if (e.name.endsWith(".js")) semuaTeks.push(fs.readFileSync(p, "utf8"));
	}
};
kumpul(".");
const gabungan = semuaTeks.join("\n");
const kandidat = [];
for (const f of jalan("lib")) {
	const src = baca(f);
	const namaEkspor = new Set();
	for (const m of src.matchAll(/export\s+(?:async\s+)?(?:function|const|let|class)\s+([A-Za-z_$][\w$]*)/g)) namaEkspor.add(m[1]);
	for (const m of src.matchAll(/export\s*\{([^}]+)\}/g)) for (const x of m[1].split(",")) {
		const n = x.trim().split(/\s+as\s+/).pop();
		if (n) namaEkspor.add(n);
	}
	for (const nama of namaEkspor) {
		if (nama.startsWith("daftar")) continue;
		if (!new RegExp(`\\b${nama.replace(/\$/g, "\\$")}\\b`).test(gabungan.replace(src, ""))) kandidat.push(`${f}: ${nama}`);
	}
}
for (const k of kandidat.slice(0, 20)) peringatan.push("kandidat mati: " + k);

console.log(JSON.stringify({ masalah, peringatan }, null, 2));
if (masalah.length) process.exit(1);
