// Geografi v33. Hanya membaca gunung, danau, pulau, sungai, dan provinsi dari modul yang sudah ada.
// Modul murni tanpa efek samping saat import. Tidak menambah entri geografi baru.
// Semua daftar hasil dibatasi sepuluh entri.

import * as gunungData from "../data-gunung.js";
import * as danauData from "../data-danau.js";
import * as pulauData from "../data-pulau.js";
import * as sungaiData from "../data-sungai.js";
import * as provinsiData from "../provinsi.js";
import * as state from "../data-state.js";

const BATAS_CARI = 10;
const BATAS_TEKS = 200;
const JENIS = ["gunung", "danau", "pulau", "sungai", "provinsi"];

const daftar = [];
let siap = false;

function norm(nilai) {
	return String(nilai ?? "").toLowerCase()
		.replace(/[^a-z0-9]+/g, " ")
		.trim();
}

function teks(nilai, batas = BATAS_TEKS) {
	return String(nilai ?? "")
		.replace(/[\u0000-\u001f\u007f]/g, " ")
		.replace(/\s+/g, " ")
		.trim()
		.slice(0, batas);
}

function pilih(utama, cadangan) {
	return Array.isArray(utama) && utama.length ? utama : (Array.isArray(cadangan) ? cadangan : []);
}

function dariState(nama) {
	return state[nama] === undefined ? [] : state[nama];
}

function masukkan(jenis, sumber, nama, provinsi, info, data) {
	const namaAman = teks(nama, 80);
	if (!namaAman) return;
	if (daftar.some((entri) => entri.jenis === jenis && norm(entri.nama) === norm(namaAman))) return;
	daftar.push({
		id: `${jenis}:${norm(namaAman).replace(/ /g, "-")}`,
		sumber,
		jenis,
		nama: namaAman,
		provinsi: teks(provinsi, 80),
		info: teks(info),
		data: data && typeof data === "object" ? { ...data } : null,
	});
}

function tambahBiasa(jenis, sumber, baris) {
	for (const item of baris) {
		if (!item || typeof item !== "object") continue;
		masukkan(jenis, sumber, item.nama, item.provinsi, item.info, item);
	}
}

function tambahPulau(sumber, baris) {
	for (const item of baris) {
		if (!item || typeof item !== "object") continue;
		masukkan("pulau", sumber, item.nama, "", item.info, item);
	}
}

function tambahProvinsi(sumber, peta) {
	if (!peta || typeof peta !== "object" || Array.isArray(peta)) return;
	for (const item of Object.values(peta)) {
		if (!item || typeof item !== "object") continue;
		const bagian = [];
		if (item.ibukota) bagian.push(`Ibukota ${teks(item.ibukota, 60)}`);
		if (item.khas) bagian.push(teks(item.khas, 120));
		masukkan("provinsi", sumber, item.nama, item.nama, bagian.join(". "), item);
	}
}

function pastiSiap() {
	if (siap) return;
	siap = true;
	tambahBiasa("gunung", "data-gunung", pilih(dariState("GUNUNG"), gunungData.GUNUNG));
	tambahBiasa("danau", "data-danau", pilih(dariState("DANAU"), danauData.DANAU));
	tambahPulau("data-pulau", pilih(dariState("PULAU"), pulauData.PULAU));
	tambahBiasa("sungai", "data-sungai", pilih(dariState("SUNGAI"), sungaiData.SUNGAI));
	const petaProvinsi = Object.keys(dariState("PROVINSI")).length
		? dariState("PROVINSI")
		: provinsiData.PROVINSI;
	tambahProvinsi("provinsi", petaProvinsi);
}

function semuaEntri() {
	pastiSiap();
	return daftar;
}

function hitungDuplikat() {
	const hitung = new Map();
	for (const entri of semuaEntri()) {
		const kunci = norm(entri.nama);
		if (!kunci) continue;
		hitung.set(kunci, (hitung.get(kunci) || 0) + 1);
	}
	return hitung;
}

function tampil(entri) {
	return {
		id: entri.id,
		sumber: entri.sumber,
		jenis: entri.jenis,
		nama: entri.nama,
		provinsi: entri.provinsi,
		info: entri.info,
	};
}

/** Cari entri geografi berdasarkan nama, provinsi, atau keterangan. Maksimal sepuluh hasil. */
export function datageoCari(kata) {
	const kunci = norm(kata);
	if (!kunci) return [];
	const bagian = kunci.split(" ");
	const hasil = [];
	for (const entri of semuaEntri()) {
		const nama = norm(entri.nama);
		const gabungan = `${nama} ${norm(entri.provinsi)} ${norm(entri.info)}`;
		if (!bagian.every((bag) => gabungan.includes(bag))) continue;
		const skor = nama === kunci ? 3 : (nama.startsWith(kunci) ? 2 : 1);
		hasil.push({ entri, skor });
	}
	return hasil
		.sort((a, b) => b.skor - a.skor)
		.slice(0, BATAS_CARI)
		.map(({ entri }) => tampil(entri));
}

/** Detail satu entri geografi. Mengembalikan null bila nama tidak ditemukan. */
export function datageoDetail(nama) {
	const kunci = norm(nama);
	if (!kunci) return null;
	const entri = semuaEntri();
	const sama = entri.find((item) => norm(item.nama) === kunci);
	const mirip = sama || entri.find((item) => norm(item.nama).includes(kunci));
	const pilihan = mirip || entri.find((item) => norm(item.info).includes(kunci));
	if (!pilihan) return null;
	return { ...tampil(pilihan), data: pilihan.data ? { ...pilihan.data } : null };
}

/** Bandingkan dua entri geografi yang sudah ada. Mengembalikan null bila salah satu tidak ada. */
export function datageoBanding(a, b) {
	const pertama = datageoDetail(a);
	const kedua = datageoDetail(b);
	if (!pertama || !kedua) return null;
	return {
		a: tampil(pertama),
		b: tampil(kedua),
		jenisSama: pertama.jenis === kedua.jenis,
		provinsiSama: norm(pertama.provinsi) === norm(kedua.provinsi),
		catatan: pertama.jenis === kedua.jenis
			? "Keduanya masuk kelas geografi yang sama."
			: "Keduanya masuk kelas geografi yang berbeda.",
	};
}

/** Daftar nama yang muncul lebih dari sekali lintas kelas. Maksimal sepuluh hasil. */
export function datageoDuplikat() {
	const hasil = [];
	for (const [nama, jumlah] of hitungDuplikat()) {
		if (jumlah <= 1) continue;
		hasil.push({ nama, jumlah });
		if (hasil.length >= BATAS_CARI) break;
	}
	return hasil;
}

/** Jumlah entri, duplikat nama, dan entri kosong. */
export function datageoValidasi() {
	const entri = semuaEntri();
	let duplikat = 0;
	for (const jumlah of hitungDuplikat().values()) if (jumlah > 1) duplikat += jumlah - 1;
	const kosong = entri.filter((item) => !item.nama || !item.info).length;
	return { total: entri.length, duplikat, kosong };
}

/** Ringkasan jumlah entri per jenis dan per sumber. */
export function datageoStatistik() {
	const entri = semuaEntri();
	const jenis = new Map();
	const sumber = new Map();
	for (const item of entri) {
		jenis.set(item.jenis, (jenis.get(item.jenis) || 0) + 1);
		sumber.set(item.sumber, (sumber.get(item.sumber) || 0) + 1);
	}
	const urut = (peta) => [...peta.entries()]
		.map(([nama, jumlah]) => ({ nama, jumlah }))
		.sort((a, b) => b.jumlah - a.jumlah)
		.slice(0, BATAS_CARI);
	return { total: entri.length, jenis: urut(jenis), sumber: urut(sumber) };
}

/** Daftar sumber beserta jumlah entri. Dibatasi sepuluh entri. */
export function datageoSumber() {
	const hitung = new Map();
	for (const entri of semuaEntri()) hitung.set(entri.sumber, (hitung.get(entri.sumber) || 0) + 1);
	return [...hitung.entries()]
		.map(([sumber, jumlah]) => ({ sumber, jumlah }))
		.sort((a, b) => b.jumlah - a.jumlah)
		.slice(0, BATAS_CARI);
}

/** Ekspor ringkas sebagai JSON. Contoh dibatasi sepuluh entri per jenis. */
export function datageoEkspor() {
	return JSON.stringify({
		versi: 33,
		modul: "datageo",
		total: semuaEntri().length,
		statistik: datageoStatistik(),
		sumber: datageoSumber(),
		contoh: JENIS.map((jenis) => ({
			jenis,
			entri: semuaEntri().filter((item) => item.jenis === jenis).slice(0, BATAS_CARI).map(tampil),
		})),
		catatan: "Hanya ringkasan dan sepuluh contoh per jenis yang dikirim agar muatan pesan tetap aman.",
	});
}
