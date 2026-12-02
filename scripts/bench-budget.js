// Anggaran performa v35. Menggagalkan CI bila startup atau jalur pesan melampaui batas.
// Angka di bawah adalah batas atas, bukan target. Lihat docs/PERFORMANCE.md.

import { execFileSync } from "child_process";

const BATAS = {
	imporMs: 6000,
	heapMB: 48,
	perPesanMs: 0.05,
};

function ambilJson(teks) {
	const mulai = teks.indexOf("{");
	if (mulai < 0) throw new Error(`Tidak ada JSON pada keluaran: ${teks.slice(0, 80)}`);
	return JSON.parse(teks.slice(mulai));
}
const jalankan = (nama, arg = []) => ambilJson(execFileSync(process.execPath, [nama, ...arg], { encoding: "utf8" }));
const startup = jalankan("scripts/bench-startup.js");
const pesan = jalankan("scripts/bench-message.js", ["1000"]);

const hasil = {
	startup,
	pesan,
	batas: BATAS,
	masalah: [],
};
for (const [kunci, batas] of Object.entries(BATAS)) {
	const nilai = kunci === "perPesanMs" ? pesan.perPesanMs : startup[kunci];
	if (!(nilai <= batas)) hasil.masalah.push(`${kunci}: ${nilai} melebihi ${batas}`);
}
if (!(pesan.terfilter > 0 && pesan.teratur > 0)) {
	hasil.masalah.push("benchmark jalur pesan tidak menjalankan filter atau aturan");
}
console.log(JSON.stringify(hasil, null, 2));
if (hasil.masalah.length) process.exit(1);
