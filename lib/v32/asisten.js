// Asisten lokal Rynn v32. Tidak memakai jaringan atau API eksternal.
// Catatan dan pengingat disimpan di u.asistenV32 dengan batas dua puluh entri.
// Fungsi selain penulis hanya membaca dan tidak mengubah state.

import { personaPrompt, promptRencana } from "../v13/ai.js";
import { kuotaAi } from "../v12/ai.js";
import { pengingatDaftar } from "../v31/pengingat.js";
import { antreanStatistik } from "../v30/antrean.js";

const BATAS = 20;
const PANJANG_ISI = 200;
const PERSONA = ["netral", "guru", "teman", "editor"];

function objek(nilai) {
	return nilai !== null && typeof nilai === "object" && !Array.isArray(nilai);
}

function teks(nilai, maksimal = 120) {
	return String(nilai ?? "")
		.replace(/[\u0000-\u001f\u007f]/g, " ")
		.trim()
		.slice(0, maksimal);
}

function angka(nilai, bawaan = 0) {
	if (typeof nilai !== "number" && typeof nilai !== "string" && typeof nilai !== "bigint") return bawaan;
	const n = Number(nilai);
	return Number.isSafeInteger(n) && n >= 0 ? n : bawaan;
}

function aman(fn, bawaan) {
	try {
		return fn();
	} catch {
		return bawaan;
	}
}

function baca(u, kunci) {
	return objek(u) && Array.isArray(u[kunci]) ? u[kunci] : null;
}

function ruang(u) {
	if (!objek(u)) return null;
	if (!Array.isArray(u.asistenV32)) u.asistenV32 = [];
	return u.asistenV32;
}

function salin(entri) {
	if (!objek(entri)) return null;
	return {
		id: teks(entri.id, 20),
		jenis: teks(entri.jenis, 20),
		isi: teks(entri.isi, PANJANG_ISI),
		at: angka(entri.at),
	};
}

function daftar(u) {
	const isi = baca(u, "asistenV32") || [];
	return isi.slice(-BATAS).map(salin).filter(Boolean);
}

function idBaru(isi, awalan) {
	let terbesar = 0;
	for (const entri of isi) {
		const pola = new RegExp(`^${awalan}(\\d+)$`);
		const cocok = pola.exec(teks(objek(entri) ? entri.id : "", 20));
		if (cocok) terbesar = Math.max(terbesar, Number(cocok[1]));
	}
	return `${awalan}${String(terbesar + 1).padStart(3, "0")}`;
}

function tulis(u, jenis, isi) {
	const isiRuang = ruang(u);
	if (!isiRuang) return null;
	const awalan = jenis === "pengingat" ? "P" : "C";
	const entri = { id: idBaru(isiRuang, awalan), jenis, isi, at: Date.now() };
	isiRuang.push(entri);
	if (isiRuang.length > BATAS) isiRuang.splice(0, isiRuang.length - BATAS);
	return { ...entri };
}

export function asistenCatat(u, masukan) {
	if (!objek(u)) return null;
	const isi = masukan === null || masukan === undefined || typeof masukan === "boolean"
		? ""
		: teks(masukan, PANJANG_ISI);
	return isi ? tulis(u, "catatan", isi) : null;
}

export function asistenPengingat(u, masukan) {
	if (!objek(u)) return null;
	const isi = masukan === null || masukan === undefined || typeof masukan === "boolean"
		? ""
		: teks(masukan, PANJANG_ISI);
	return isi ? tulis(u, "pengingat", isi) : null;
}

export function asistenRingkas(u, db) {
	const pengguna = objek(u) ? u : {};
	const catatan = baca(pengguna, "asistenV32") || [];
	const pengingat = aman(() => pengingatDaftar(pengguna), []);
	const antrean = aman(() => antreanStatistik(objek(db) ? db : {}), {});
	const jumlahCatatan = Math.min(catatan.length, BATAS);
	const jumlahPengingat = Array.isArray(pengingat) ? pengingat.length : 0;
	return {
		nama: teks(pengguna.username ?? pengguna.nama, 60),
		money: angka(pengguna.money),
		poin: angka(pengguna.poin),
		limit: angka(pengguna.limit),
		tabungan: angka(pengguna.tabungan),
		catatan: jumlahCatatan,
		pengingat: jumlahPengingat,
		tugas: angka(antrean?.total),
		teks: `Saldo ${angka(pengguna.money)}, poin ${angka(pengguna.poin)}, catatan ${jumlahCatatan}.`,
	};
}

export function asistenSaran(u, db) {
	const pengguna = objek(u) ? u : {};
	const hasil = [];
	if (angka(pengguna.money) < 100) hasil.push("Saldo kecil. Ambil tugas harian untuk menambah saldo.");
	if (angka(pengguna.poin) < 10) hasil.push("Poin masih sedikit. Coba jawab soal atau kuis singkat.");
	if ((baca(pengguna, "asistenV32") || []).length >= BATAS) hasil.push("Catatan penuh. Tinjau catatan lama sebelum menambah baru.");
	const pengingat = aman(() => pengingatDaftar(pengguna), []);
	if (Array.isArray(pengingat) && pengingat.length >= BATAS) hasil.push("Pengingat penuh. Hapus pengingat yang sudah selesai.");
	const antrean = aman(() => antreanStatistik(objek(db) ? db : {}), {});
	if (angka(antrean?.menunggu) > 0) hasil.push("Ada tugas menunggu. Selesaikan satu tugas lebih dulu.");
	if (!hasil.length) hasil.push("Keadaan baik. Lanjutkan rutinitas harian.");
	return hasil.slice(0, 10);
}

export function asistenRencana(u, db) {
	const pengguna = objek(u) ? u : {};
	const topik = teks(pengguna.tujuan ?? pengguna.rencana ?? pengguna.target, 200) || "tingkatkan aktivitas harian";
	const langkah = [
		`Tetapkan tujuan: ${topik}`,
		`Periksa saldo ${angka(pengguna.money)} dan poin ${angka(pengguna.poin)}`,
		"Pilih satu tugas paling mendesak",
		"Kerjakan tugas dalam satu sesi singkat",
		"Tinjau hasil dan catat langkah berikutnya",
	];
	const antrean = aman(() => antreanStatistik(objek(db) ? db : {}), {});
	if (angka(antrean?.menunggu) > 0) langkah[2] = "Ambil satu tugas dari antrean yang menunggu";
	return {
		topik,
		langkah,
		jumlah: langkah.length,
		prompt: aman(() => promptRencana(topik), ""),
	};
}

export function asistenPersona(u) {
	const pengguna = objek(u) ? u : {};
	const pilihan = teks(pengguna.aiPersona, 20).toLowerCase();
	const persona = PERSONA.includes(pilihan) ? pilihan : "netral";
	return {
		persona,
		petunjuk: aman(() => personaPrompt(persona), ""),
		tersedia: [...PERSONA],
	};
}

export function asistenKuota(u) {
	const pengguna = objek(u) ? u : {};
	const terpakai = angka(pengguna.aiTerpakai);
	const batas = angka(pengguna.aiBatas, 50) || 50;
	const hasil = aman(() => kuotaAi(terpakai, batas), {});
	return {
		terpakai: angka(hasil?.terpakai, terpakai),
		batas: angka(hasil?.batas, batas),
		sisa: Math.max(0, angka(hasil?.sisa)),
	};
}

export function asistenRiwayat(u) {
	return daftar(u);
}
