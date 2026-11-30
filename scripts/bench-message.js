// Benchmark jalur pesan v35. Mengukur biaya penyaringan dan pencarian aturan aktif.

import { aturanBuat, aturanUji, filterTambah } from "../lib/v15/aturan.js";

const JUMLAH = Number(process.argv[2] || 1000);
const db = { groups: {}, filterKata: {}, aturan: {} };
filterTambah(db, "bench", "pagi");
aturanBuat(db, "bench", "uji", "benchmark", "Balasan uji.");
const pesan = "Selamat pagi, ini pesan biasa untuk benchmark.";
const mulai = performance.now();
let terfilter = 0;
let teratur = 0;
for (let i = 0; i < JUMLAH; i++) {
	const filter = db.filterKata?.bench || [];
	if (filter.some((kata) => pesan.toLowerCase().includes(kata))) terfilter++;
	if (aturanUji(db, "bench", pesan)) teratur++;
}
const totalMs = performance.now() - mulai;
console.log(JSON.stringify({
	pesan: JUMLAH,
	totalMs: Math.round(totalMs * 100) / 100,
	perPesanMs: Math.round((totalMs / JUMLAH) * 10000) / 10000,
	terfilter,
	teratur,
}, null, 2));
