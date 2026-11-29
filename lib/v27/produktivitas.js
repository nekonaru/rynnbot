// Produktivitas v27. Modul murni, tanpa efek samping saat import.
// State disimpan di objek pengguna, kecuali keputusan yang disimpan di db.keputusanV27.
// Setiap daftar dibatasi dua puluh entri dan semua angka divalidasi.

import { rekapAbsen, ringkasRapat, tugasTambah as tugasTambahV12 } from "../v12/produktivitas.js";
import { keputusanArsip as keputusanArsipV15 } from "../v15/keputusan.js";

const BATAS = 20;
const STATUS_ABSEN = ["hadir", "izin", "sakit", "alpha"];

function objekValid(nilai) {
	return Boolean(nilai) && typeof nilai === "object" && !Array.isArray(nilai);
}

function teks(nilai, batas = 120) {
	return String(nilai ?? "").trim().slice(0, batas);
}

// Angka bulat aman dan tidak negatif, atau nol bila tidak valid.
function angkaAman(nilai) {
	if (typeof nilai !== "number" && typeof nilai !== "string") return 0;
	const n = Number(nilai);
	return Number.isSafeInteger(n) && n >= 0 ? n : 0;
}

// Cap waktu hanya diterima bila bulat, positif, dan masih masuk akal.
function waktuAman(nilai) {
	if (typeof nilai !== "number" && typeof nilai !== "string") return 0;
	const n = Number(nilai);
	return Number.isSafeInteger(n) && n > 0 && n < 4102444800000 ? n : 0;
}

function idBaru(awalan) {
	return `${awalan}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`.slice(0, 24);
}

function tanggalHari(waktu) {
	const d = new Date(waktu);
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function daftarTulis(u, kunci) {
	if (!objekValid(u)) return null;
	if (!Array.isArray(u[kunci])) u[kunci] = [];
	return u[kunci];
}

function daftarBaca(u, kunci) {
	return objekValid(u) && Array.isArray(u[kunci]) ? u[kunci] : [];
}

function potong(daftar) {
	return daftar.slice(-BATAS);
}

// Kunci lama dibuang bila jumlah hari dan status melebihi batas.
function batasiKunci(peta) {
	const kunci = Object.keys(peta);
	while (kunci.length > BATAS) {
		kunci.sort((a, b) => {
			const wa = Math.max(0, ...(peta[a] || []).map((x) => waktuAman(x?.at)));
			const wb = Math.max(0, ...(peta[b] || []).map((x) => waktuAman(x?.at)));
			return wa - wb;
		});
		delete peta[kunci.shift()];
	}
}

export function agendaTambah(u, acara) {
	const daftar = daftarTulis(u, "agendaV27");
	if (!daftar || (acara === null || acara === undefined)) return null;
	let judul = "";
	let capWaktu = 0;
	if (objekValid(acara)) {
		judul = teks(acara.judul ?? acara.acara ?? acara.nama, 120);
		const asal = acara.tanggal ?? acara.at ?? acara.waktu;
		capWaktu = waktuAman(asal) || waktuAman(Date.parse(teks(asal, 40)));
	} else {
		judul = teks(acara, 120);
	}
	if (!judul) return null;
	if (!capWaktu) capWaktu = Date.now();
	const entri = { id: idBaru("ag"), acara: judul, tanggal: new Date(capWaktu).toISOString(), at: capWaktu };
	daftar.push(entri);
	u.agendaV27 = potong(daftar);
	return entri;
}

export function agendaLihat(u) {
	return daftarBaca(u, "agendaV27").slice(-BATAS).filter(objekValid).map((a) => ({ ...a }));
}

export function tugasTambah(u, isi) {
	const daftar = daftarTulis(u, "tugasV27");
	if (!daftar) return null;
	const tugas = teks(isi, 120);
	if (!tugas) return null;
	const hasil = tugasTambahV12(daftar, tugas);
	u.tugasV27 = potong(Array.isArray(hasil) ? hasil : daftar);
	return objekValid(u.tugasV27[u.tugasV27.length - 1]) ? u.tugasV27[u.tugasV27.length - 1] : null;
}

export function tugasSelesai(u, id) {
	const daftar = daftarBaca(u, "tugasV27");
	const kunci = teks(id, 24);
	if (!kunci) return null;
	const entri = daftar.find((t) => objekValid(t) && t.id === kunci);
	if (!entri) return null;
	entri.selesai = true;
	entri.selesaiAt = Date.now();
	return entri;
}

export function absenCatat(u, status) {
	if (!objekValid(u)) return null;
	const nilai = teks(status, 20).toLowerCase();
	if (!STATUS_ABSEN.includes(nilai)) return null;
	if (!objekValid(u.absenV27) || Array.isArray(u.absenV27)) u.absenV27 = {};
	const peta = u.absenV27;
	const hari = tanggalHari(Date.now());
	const kunci = `${nilai}:${hari}`;
	if (!Array.isArray(peta[kunci])) peta[kunci] = [];
	const entri = { status: nilai, hari, at: Date.now() };
	peta[kunci].push(entri);
	peta[kunci] = potong(peta[kunci]);
	batasiKunci(peta);
	return entri;
}

export function absenRekap(u) {
	const peta = objekValid(u) && objekValid(u.absenV27) && !Array.isArray(u.absenV27) ? u.absenV27 : {};
	const hasil = { total: 0, hari: [] };
	for (const status of STATUS_ABSEN) hasil[status] = 0;
	const hariSet = new Set();
	for (const [kunci, daftar] of Object.entries(peta)) {
		if (!Array.isArray(daftar)) continue;
		const [status, hari] = kunci.split(":");
		if (!STATUS_ABSEN.includes(status) || !/^\d{4}-\d{2}-\d{2}$/.test(hari || "")) continue;
		hasil[status] += angkaAman(daftar.length);
		hariSet.add(hari);
	}
	for (const hari of hariSet) {
		const jumlah = angkaAman(rekapAbsen(peta, hari));
		hasil.hari.push({ hari, jumlah: Math.min(jumlah, BATAS * STATUS_ABSEN.length) });
	}
	hasil.total = Math.min(angkaAman(Object.values(hasil).filter((x) => typeof x === "number").reduce((n, x) => n + x, 0)), BATAS * BATAS);
	hasil.hari = hasil.hari.slice(-BATAS);
	return hasil;
}

export function rapatBuat(u, judul) {
	const daftar = daftarTulis(u, "rapatV27");
	if (!daftar) return null;
	const nama = teks(judul, 120);
	if (!nama) return null;
	const entri = { id: idBaru("rp"), judul: nama, notulen: [], at: Date.now() };
	daftar.push(entri);
	u.rapatV27 = potong(daftar);
	return entri;
}

export function rapatNotulen(u, id, isi) {
	const daftar = daftarBaca(u, "rapatV27");
	const kunci = teks(id, 24);
	const entri = daftar.find((r) => objekValid(r) && r.id === kunci);
	if (!entri) return null;
	const tulisan = teks(isi, 500);
	if (!tulisan) return entri;
	if (!Array.isArray(entri.notulen)) entri.notulen = [];
	const catatan = { id: idBaru("nt"), teks: tulisan, at: Date.now() };
	entri.notulen.push(catatan);
	entri.notulen = potong(entri.notulen);
	const ringkas = ringkasRapat({ notulen: entri.notulen.map((n) => teks(n?.teks, 500)) });
	return { ...entri, ringkas };
}

export function notulenCari(u, kata) {
	const q = teks(kata, 100).toLowerCase();
	if (!q) return [];
	const hasil = [];
	for (const rapat of daftarBaca(u, "rapatV27")) {
		if (!objekValid(rapat) || !Array.isArray(rapat.notulen)) continue;
		for (const catatan of rapat.notulen) {
			if (!objekValid(catatan) || !teks(catatan.teks, 500).toLowerCase().includes(q)) continue;
			hasil.push({ rapat: rapat.id, judul: teks(rapat.judul, 120), id: catatan.id, teks: catatan.teks, at: waktuAman(catatan.at) });
		}
	}
	return potong(hasil);
}

function ruangKeputusan(db, chat, buat) {
	if (!objekValid(db)) return null;
	const c = teks(chat, 80);
	if (!c) return null;
	if (buat && (!objekValid(db.keputusanV27) || Array.isArray(db.keputusanV27))) db.keputusanV27 = {};
	if (!objekValid(db.keputusanV27) || Array.isArray(db.keputusanV27)) return buat ? null : [];
	if (buat && !Array.isArray(db.keputusanV27[c])) db.keputusanV27[c] = [];
	return buat ? db.keputusanV27[c] : (Array.isArray(db.keputusanV27[c]) ? db.keputusanV27[c] : []);
}

export function keputusanBuat(db, chat, judul) {
	const daftar = ruangKeputusan(db, chat, true);
	if (!daftar) return null;
	const nama = teks(judul, 120);
	if (!nama) return null;
	const entri = { id: idBaru("kp").toUpperCase(), judul: nama, setuju: [], arsip: false, at: Date.now() };
	daftar.push(entri);
	db.keputusanV27[teks(chat, 80)] = potong(daftar);
	return entri;
}

export function keputusanSetuju(k, jid) {
	if (!objekValid(k)) return null;
	const id = teks(jid, 80);
	if (!id) return null;
	if (!Array.isArray(k.setuju)) k.setuju = [];
	if (!k.setuju.includes(id)) k.setuju = potong([...k.setuju, id]);
	return { id: k.id, judul: teks(k.judul, 120), setuju: [...k.setuju], jumlah: angkaAman(k.setuju.length), arsip: k.arsip === true };
}

export function keputusanArsip(k) {
	if (!objekValid(k)) return null;
	const hasil = keputusanArsipV15(k);
	return objekValid(hasil) ? hasil : k;
}
