// Sains v28: unsur, planet, fauna, flora, perbandingan, kuis, dan rekomendasi.
// Modul murni tanpa efek samping saat import dan tanpa jaringan.
// Data diambil dari data-state, data-facade, dan data-v23 yang sudah ada.
// Nama yang tidak ditemukan dikembalikan sebagai null atau larik kosong.

import * as state from "../data-state.js";
import { daftarModul } from "../data-facade.js";
import { datasetV23, ambilDataset, totalV23 } from "../data-v23/indeks.js";

const BATAS = 10;
const BATAS_TEKS = 200;
const BATAS_KOLAM = 100;

const objek = (nilai) => nilai !== null && typeof nilai === "object" && !Array.isArray(nilai);

function teks(nilai, batas = BATAS_TEKS) {
	return String(nilai ?? "").trim().slice(0, batas);
}

function kunci(nilai) {
	return teks(nilai, 60).toLowerCase();
}

function angkaAman(nilai, pengganti = 0) {
	if (typeof nilai === "number" && Number.isSafeInteger(nilai) && nilai >= 0) return nilai;
	if (typeof nilai === "string" && /^\d+$/.test(nilai.trim())) {
		const n = Number(nilai.trim());
		if (Number.isSafeInteger(n) && n >= 0) return n;
	}
	return pengganti;
}

function petaDari(nilai) {
	return objek(nilai) ? nilai : {};
}

function daftarDari(nilai) {
	return Array.isArray(nilai) ? nilai : [];
}

function bersih(nilai) {
	if (typeof nilai === "string") return teks(nilai, BATAS_TEKS);
	if (typeof nilai === "number") return Number.isFinite(nilai) ? nilai : null;
	if (typeof nilai === "boolean" || nilai === null) return nilai;
	if (Array.isArray(nilai)) return nilai.slice(0, BATAS).map(bersih);
	return null;
}

function salin(nilai) {
	return objek(nilai) ? Object.fromEntries(Object.entries(nilai).slice(0, BATAS).map(([k, v]) => [k, bersih(v)])) : bersih(nilai);
}

function ringkasEntri(entri) {
	if (typeof entri === "string") return teks(entri, BATAS_TEKS);
	if (Array.isArray(entri)) return entri.slice(0, 3).map((n) => teks(n, 80)).join(", ");
	if (objek(entri)) {
		return Object.entries(entri).slice(0, 3).map(([k, v]) => `${teks(k, 20)}: ${teks(v, 80)}`).join(", ");
	}
	return null;
}

function mengandung(entri, q) {
	try {
		return JSON.stringify(entri).toLowerCase().includes(q);
	} catch {
		return false;
	}
}

function cariDiPeta(peta, q) {
	return Object.entries(peta).find(([nama, data]) => kunci(nama) === q || (objek(data) && kunci(data.simbol) === q)) || null;
}

function cariDiDaftar(daftar, q) {
	const pasangan = daftar.find((entri) => objek(entri) && kunci(entri.nama) === q);
	if (pasangan) return pasangan;
	return daftar.find((entri) => objek(entri) && kunci(entri.nama).includes(q)) || null;
}

function kenali(nilai) {
	if (objek(nilai)) return salin(nilai);
	const q = kunci(nilai);
	if (!q) return null;
	return unsur(q) || planet(q) || fauna(q) || flora(q);
}

export function unsur(nama) {
	const q = kunci(nama);
	if (!q) return null;
	const pasangan = cariDiPeta(petaDari(state.UNSUR), q);
	if (!pasangan) return null;
	const [namaAsli, data] = pasangan;
	return salin({ nama: namaAsli, ...(objek(data) ? data : {}) });
}

export function planet(nama) {
	const q = kunci(nama);
	if (!q) return null;
	const pasangan = cariDiPeta(petaDari(state.PLANET), q);
	if (!pasangan) return null;
	const [namaAsli, data] = pasangan;
	return salin({ nama: namaAsli, ...(objek(data) ? data : {}) });
}

export function fauna(nama) {
	const q = kunci(nama);
	if (!q) return null;
	const entri = cariDiDaftar(daftarDari(state.FAUNA), q);
	return entri ? salin(entri) : null;
}

export function flora(nama) {
	const q = kunci(nama);
	if (!q) return null;
	const entri = cariDiDaftar(daftarDari(state.FLORA), q);
	return entri ? salin(entri) : null;
}

export function banding(a, b) {
	const kiri = kenali(a);
	const kanan = kenali(b);
	if (!kiri || !kanan) return null;
	const bidang = ["nomor", "simbol", "golongan", "jenis", "jarak", "diameter", "orbit", "bulan", "asal", "info"];
	const perbedaan = [];
	for (const k of bidang) {
		const adaKiri = Object.hasOwn(kiri, k);
		const adaKanan = Object.hasOwn(kanan, k);
		if (!adaKiri && !adaKanan) continue;
		const nilaiKiri = adaKiri ? kiri[k] : null;
		const nilaiKanan = adaKanan ? kanan[k] : null;
		perbedaan.push({ bidang: k, a: nilaiKiri, b: nilaiKanan, sama: JSON.stringify(nilaiKiri) === JSON.stringify(nilaiKanan) });
		if (perbedaan.length >= BATAS) break;
	}
	return {
		a: kunci(kiri.nama) || "entri pertama",
		b: kunci(kanan.nama) || "entri kedua",
		sama: perbedaan.length > 0 && perbedaan.every((x) => x.sama),
		perbedaan,
	};
}

const ALIAS_KUIS = {
	sains: "ipa",
	biologi: "ipa",
	fisika: "ipa",
	kimia: "ipa",
	mtk: "matematika",
	math: "matematika",
	sejarah: "sejarah",
	geografi: "geografi",
};

export function kuis(kategori) {
	const q = kunci(kategori);
	if (!q) return null;
	const bank = petaDari(state.SOAL);
	const nama = ALIAS_KUIS[q] || q;
	let daftar = daftarDari(bank[nama]);
	if (daftar.length === 0) {
		const kunciCocok = Object.keys(bank).find((k) => kunci(k).includes(q) || q.includes(kunci(k)));
		daftar = kunciCocok ? daftarDari(bank[kunciCocok]) : [];
	}
	if (daftar.length === 0) return null;
	const soal = daftar[Math.floor(Math.random() * daftar.length)];
	if (!objek(soal) || !Array.isArray(soal.o) || soal.o.length < 2) return null;
	const jawaban = angkaAman(soal.a, -1);
	if (jawaban < 0 || jawaban >= soal.o.length) return null;
	return {
		kategori: nama,
		q: teks(soal.q, 400),
		pertanyaan: teks(soal.q, 400),
		pilihan: soal.o.slice(0, 4).map((x) => teks(x, 200)),
		jawaban,
		pembahasan: teks(soal.p, 400),
	};
}

function kolamFakta() {
	const hasil = daftarDari(state.FAKTA).filter((x) => typeof x === "string").map((x) => teks(x)).filter(Boolean);
	const namaDataset = ["Gunung", "Danau", "Pulau", "Sungai", "Tokoh", "Budaya", "Kuliner"];
	for (const nama of namaDataset) {
		const set = ambilDataset(nama);
		for (const entri of daftarDari(set?.data).slice(0, BATAS)) {
			const ringkas = ringkasEntri(entri);
			if (ringkas) hasil.push(ringkas);
			if (hasil.length >= BATAS_KOLAM) break;
		}
		if (hasil.length >= BATAS_KOLAM) break;
	}
	return hasil.slice(0, BATAS_KOLAM);
}

export function acak() {
	const kolam = kolamFakta();
	if (kolam.length === 0) return null;
	return kolam[Math.floor(Math.random() * kolam.length)];
}

export function papan(db) {
	const ruang = objek(db) ? db.sainsV28 : null;
	if (!ruang) return [];
	const daftar = Array.isArray(ruang) ? ruang : Object.values(ruang);
	return daftar.filter(objek).slice(-BATAS).map(salin).reverse();
}

export function detail(topik) {
	const q = kunci(topik);
	if (!q) return null;
	const entri = unsur(q) || planet(q) || fauna(q) || flora(q);
	if (entri) return { topik: kunci(entri.nama) || q, kelas: "entri", sumber: "data-state", data: entri };
	const set = ambilDataset(topik);
	if (!set) return null;
	return {
		topik: teks(set.nama, 60),
		kelas: teks(set.kelas, 40),
		sumber: teks(set.sumber, BATAS_TEKS),
		jumlah: angkaAman(set.jumlah),
		contoh: daftarDari(set.data).slice(0, 3).map(ringkasEntri).filter(Boolean),
	};
}

const NAMA_DATASET_CARI = ["Gunung", "Danau", "Pulau", "Sungai", "Tokoh", "Budaya", "Kuliner", "Sejarah", "Olahraga"];

export function cari(kata) {
	const q = kunci(kata);
	if (!q) return [];
	const hasil = [];
	const tambah = (jenis, entri) => {
		if (hasil.length >= BATAS) return;
		const ringkas = ringkasEntri(entri);
		if (ringkas) hasil.push({ jenis, nama: ringkas, data: salin(entri) });
	};
	const pasangan = [
		["unsur", Object.values(petaDari(state.UNSUR)).slice(0, BATAS_KOLAM)],
		["planet", Object.values(petaDari(state.PLANET)).slice(0, BATAS_KOLAM)],
		["fauna", daftarDari(state.FAUNA).slice(0, BATAS_KOLAM)],
		["flora", daftarDari(state.FLORA).slice(0, BATAS_KOLAM)],
	];
	for (const [jenis, daftar] of pasangan) {
		for (const entri of daftar) {
			if (mengandung(entri, q)) tambah(jenis, entri);
			if (hasil.length >= BATAS) break;
		}
		if (hasil.length >= BATAS) break;
	}
	for (const nama of NAMA_DATASET_CARI) {
		const set = ambilDataset(nama);
		for (const entri of daftarDari(set?.data).slice(0, BATAS_KOLAM)) {
			if (mengandung(entri, q)) tambah(kunci(nama), entri);
			if (hasil.length >= BATAS) break;
		}
		if (hasil.length >= BATAS) break;
	}
	return hasil;
}

export function rekomendasi(u) {
	const sumber = objek(u) ? u.sainsDipelajariV28 : null;
	let daftar = [];
	if (Array.isArray(sumber)) daftar = sumber;
	else if (objek(sumber)) daftar = Object.keys(sumber);
	else return [];
	const dipelajari = daftar.map(kunci).filter(Boolean).slice(0, BATAS);
	if (dipelajari.length === 0) return [];
	const tersedia = ["Unsur", "Planet", "Fauna", "Flora", "Gunung", "Danau", "Pulau", "Sungai", "Matematika", "IPA", "Fisika", "Kimia", "Biologi"];
	const unik = [...new Set(tersedia.map(kunci).filter(Boolean))];
	const saran = unik.filter((topik) => !dipelajari.some((d) => topik === d || topik.includes(d) || d.includes(topik)));
	return saran.slice(0, BATAS).map((topik) => ({ topik, alasan: `Lanjutkan setelah ${dipelajari[0]}` }));
}

export function statistik(db) {
	const entri = papan(db);
	const topik = [...new Set(entri.map((e) => kunci(e.topik ?? e.judul ?? e.nama)).filter(Boolean))];
	return {
		entri: entri.length,
		batas: BATAS,
		topikUnik: topik.length,
		daftarTopik: topik.slice(0, BATAS),
		datasetV23: datasetV23().length,
		totalDatasetV23: angkaAman(totalV23()),
		unsur: Object.keys(petaDari(state.UNSUR)).length,
		planet: Object.keys(petaDari(state.PLANET)).length,
		fauna: daftarDari(state.FAUNA).length,
		flora: daftarDari(state.FLORA).length,
		modul: daftarModul().slice(0, BATAS),
	};
}

export function catat(u, db, topik) {
	const nama = String(topik ?? "").trim().slice(0, 80);
	if (!nama) return null;
	if (u && typeof u === "object" && !Array.isArray(u)) {
		if (!Array.isArray(u.sainsDipelajariV28)) u.sainsDipelajariV28 = [];
		if (!u.sainsDipelajariV28.includes(nama)) {
			u.sainsDipelajariV28.push(nama);
			u.sainsDipelajariV28 = u.sainsDipelajariV28.slice(-BATAS);
		}
	}
	if (db && typeof db === "object" && !Array.isArray(db)) {
		if (!Array.isArray(db.sainsV28)) db.sainsV28 = [];
		db.sainsV28.push({ topik: nama, jid: "", at: Date.now() });
		db.sainsV28 = db.sainsV28.slice(-BATAS);
	}
	return nama;
}
