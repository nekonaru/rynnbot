// Mode ringan dan statistik internal v34. Modul murni tanpa efek samping saat import.

import fs from "fs";

const BATAS = 20;

function teks(nilai, panjang = 120) {
	return String(nilai ?? "").trim().slice(0, panjang);
}

function angka(nilai, bawaan = 0) {
	const n = Number(nilai);
	return Number.isSafeInteger(n) ? n : bawaan;
}

export function ringanAktif(globalObj = globalThis) {
	globalObj.modeBotAktif = "ringkas";
	return { status: "aktif", mode: "ringkas", pesan: "Balasan ringkas diaktifkan." };
}

export function ringanMati(globalObj = globalThis) {
	globalObj.modeBotAktif = "";
	return { status: "mati", mode: "penuh", pesan: "Balasan penuh dikembalikan." };
}

export function ringanStatus(globalObj = globalThis) {
	const aktif = globalObj.modeBotAktif === "ringkas";
	return { status: aktif ? "aktif" : "mati", mode: aktif ? "ringkas" : "penuh", batas: BATAS };
}

export function sistemMetadata() {
	const peta = JSON.parse(fs.readFileSync("lib/metadata-case.json", "utf8"));
	return { jumlah: peta.jumlah, versi: peta.versi || 34, keterangan: "Metadata case dibaca dari berkas, bukan handler besar." };
}

export function sistemAwal() {
	const mulai = Date.now();
	return { node: process.version, platform: process.platform, uptime: Math.round(process.uptime()), waktu: mulai, keterangan: "Ringkasan lingkungan bot." };
}

export function statistikPerintah(daftar = []) {
	if (!Array.isArray(daftar)) return { total: 0, kategori: 0 };
	const kategori = new Set(daftar.map((e) => e.kategori).filter(Boolean));
	return { total: daftar.length, kategori: kategori.size, owner: daftar.filter((e) => e.role === "owner").length };
}

export function statistikUkuran(berkas = ["handler.js", "lib/daftar-perintah.txt"]) {
	return berkas.slice(0, BATAS).map((nama) => {
		try {
			return { nama: teks(nama, 80), byte: fs.statSync(nama).size };
		} catch {
			return { nama: teks(nama, 80), byte: 0 };
		}
	});
}

export function statistikMemori() {
	const m = process.memoryUsage();
	return { heapMB: Math.round(m.heapUsed / 1048576), rssMB: Math.round(m.rss / 1048576), eksternalMB: Math.round(m.external / 1048576) };
}
