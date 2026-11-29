// Matematika v28: statistik, aljabar, vektor, geometri, dan konversi.
// Modul murni tanpa efek samping saat import. Tidak memakai eval.
// Semua angka divalidasi. Array dan matriks dibatasi 100 elemen.
// Input tidak valid atau hasil yang tidak aman dikembalikan sebagai null.

import { deretAritmetika as deretAritmetikaDasar, deretGeometri as deretGeometriDasar } from "../deret.js";
import { det2, invers2, kali2, transpose2 } from "../matriks.js";
import { crossVektor, kompleksBagi, kompleksKali, kompleksKonjugat, kompleksKurang, kompleksModulus, kompleksTambah } from "../vektor-kompleks.js";
import { luasBangun, volumeBangun } from "../geometri.js";
import { konversiBasis as konversiBasisDasar } from "../basis.js";
import { gcdDua, isPrima, faktorPrima, faktorial as faktorialDasar, statistik as statistikDasar } from "../kalkulator.js";

const BATAS_ELEMEN = 100;
const BATAS_BULAT = Number.MAX_SAFE_INTEGER;
const BATAS_FAKTOR = 1e12;

const objek = (nilai) => nilai !== null && typeof nilai === "object" && !Array.isArray(nilai);
const angka = (nilai) => typeof nilai === "number" && Number.isFinite(nilai);
const bulat = (nilai, min, maks) => Number.isSafeInteger(nilai) && nilai >= min && nilai <= maks;

function aman(nilai) {
	return angka(nilai) && Math.abs(nilai) <= BATAS_BULAT ? nilai : null;
}

function daftarAngka(nilai, min = 1) {
	if (!Array.isArray(nilai) || nilai.length < min || nilai.length > BATAS_ELEMEN) return null;
	if (!nilai.every(angka)) return null;
	return nilai;
}

function teks(nilai, batas = 120) {
	return String(nilai ?? "").trim().slice(0, batas);
}

// Menerima matriks larik datar atau matriks bersarang, maksimal 100 elemen.
function rapiMatriks(nilai, baris, kolom) {
	if (!Array.isArray(nilai) || nilai.length > BATAS_ELEMEN) return null;
	if (nilai.length === baris * kolom && nilai.every(angka)) return nilai;
	if (nilai.length === baris && nilai.every((b) => Array.isArray(b) && b.length === kolom && b.every(angka))) {
		return nilai.flat();
	}
	return null;
}

function nestedMatriks(nilai) {
	const dua = rapiMatriks(nilai, 2, 2);
	if (dua) return [dua.slice(0, 2), dua.slice(2)];
	const tiga = rapiMatriks(nilai, 3, 3);
	if (tiga) return [tiga.slice(0, 3), tiga.slice(3, 6), tiga.slice(6)];
	if (!Array.isArray(nilai) || nilai.length < 1 || nilai.length > BATAS_ELEMEN) return null;
	if (!nestedValid(nilai)) return null;
	return nilai;
}

function nestedValid(nilai) {
	if (!Array.isArray(nilai) || nilai.length < 1 || nilai.length > BATAS_ELEMEN) return false;
	if (!nilai.every((b) => Array.isArray(b) && b.length >= 1 && b.length <= BATAS_ELEMEN && b.every(angka))) return false;
	const kolom = nilai[0].length;
	return nilai.every((b) => b.length === kolom) && nilai.length * kolom <= BATAS_ELEMEN;
}

function det3(m) {
	const [a, b, c, d, e, f, g, h, i] = m;
	return a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
}

function semuaAman(daftar) {
	const hasil = daftar.map(aman);
	return hasil.includes(null) ? null : hasil;
}

function pasanganKompleks(nilai) {
	return Array.isArray(nilai) && nilai.length === 2 && nilai.every(angka) ? nilai : null;
}

function ambilUkuran(data) {
	if (angka(data)) return [data];
	if (Array.isArray(data)) {
		const nilai = daftarAngka(data);
		return nilai ? nilai.slice(0, 3) : null;
	}
	if (!objek(data)) return null;
	const kunci = ["a", "b", "c", "sisi", "panjang", "lebar", "alas", "tinggi", "jari", "jariJari", "radius", "atas", "bawah", "d1", "d2", "luasAlas"];
	const nilai = kunci.map((k) => data[k]).filter(angka);
	if (nilai.length === 0) nilai.push(...Object.values(data).filter(angka));
	return nilai.length >= 1 && nilai.length <= BATAS_ELEMEN ? nilai.slice(0, 3) : null;
}

const SATUAN_SUDUT = {
	derajat: "derajat",
	degree: "derajat",
	d: "derajat",
	radian: "radian",
	rad: "radian",
	r: "radian",
	gradian: "gradian",
	grad: "gradian",
	g: "gradian",
};

function satuanSudut(nilai) {
	return SATUAN_SUDUT[teks(nilai, 20).toLowerCase()] || null;
}

const NAMA_BASIS = {
	biner: 2,
	oktal: 8,
	desimal: 10,
	heksa: 16,
	heksadesimal: 16,
};

function basis(nilai) {
	if (bulat(nilai, 2, 36)) return nilai;
	const q = teks(nilai, 20).toLowerCase();
	if (Object.hasOwn(NAMA_BASIS, q)) return NAMA_BASIS[q];
	if (/^\d+$/.test(q)) {
		const n = Number(q);
		return bulat(n, 2, 36) ? n : null;
	}
	return null;
}

export function statistik(angkaInput) {
	const nilai = daftarAngka(angkaInput);
	if (!nilai) return null;
	const dasar = statistikDasar(nilai);
	if (!objek(dasar)) return null;
	if ([dasar.jumlah, dasar.total, dasar.rataRata, dasar.median, dasar.min, dasar.max].some((n) => aman(n) === null)) return null;
	const rentang = aman(dasar.max - dasar.min);
	if (rentang === null) return null;
	return { ...dasar, rentang };
}

export function varians(angkaInput) {
	const nilai = daftarAngka(angkaInput);
	if (!nilai) return null;
	const dasar = statistikDasar(nilai);
	if (!objek(dasar)) return null;
	const jumlahKuadrat = nilai.reduce((total, n) => total + (n - dasar.rataRata) ** 2, 0);
	return aman(jumlahKuadrat / nilai.length);
}

export function median(angkaInput) {
	const nilai = daftarAngka(angkaInput);
	if (!nilai) return null;
	return aman(statistikDasar(nilai)?.median ?? null);
}

export function modus(angkaInput) {
	const nilai = daftarAngka(angkaInput);
	if (!nilai) return null;
	const hitung = new Map();
	let terbanyak = 0;
	for (const n of nilai) {
		const jumlah = (hitung.get(n) || 0) + 1;
		hitung.set(n, jumlah);
		if (jumlah > terbanyak) terbanyak = jumlah;
	}
	if (terbanyak < 2) return [];
	return [...hitung].filter(([, jumlah]) => jumlah === terbanyak).map(([n]) => n).sort((a, b) => a - b);
}

export function peluang(sukses, total) {
	if (!bulat(sukses, 0, BATAS_BULAT) || !bulat(total, 1, BATAS_BULAT) || sukses > total) return null;
	return aman(sukses / total);
}

export function kombinasi(n, r) {
	if (!bulat(n, 0, 1000) || !bulat(r, 0, n)) return null;
	const k = Math.min(r, n - r);
	let hasil = 1n;
	for (let i = 1; i <= k; i++) hasil = (hasil * BigInt(n - k + i)) / BigInt(i);
	const konversi = Number(hasil);
	return Number.isSafeInteger(konversi) ? konversi : null;
}

export function permutasi(n, r) {
	if (!bulat(n, 0, 1000) || !bulat(r, 0, n)) return null;
	let hasil = 1n;
	for (let i = 0; i < r; i++) hasil *= BigInt(n - i);
	const konversi = Number(hasil);
	return Number.isSafeInteger(konversi) ? konversi : null;
}

export function faktorial(n) {
	if (!bulat(n, 0, 200)) return null;
	const hasil = faktorialDasar(n);
	if (typeof hasil !== "bigint") return null;
	if (n <= 18) return Number(hasil);
	const teksHasil = hasil.toString();
	return { nilai: teksHasil, digit: teksHasil.length };
}

export function fpb(a, b) {
	if (!bulat(a, -BATAS_BULAT, BATAS_BULAT) || !bulat(b, -BATAS_BULAT, BATAS_BULAT)) return null;
	return Math.abs(gcdDua(a, b));
}

export function kpk(a, b) {
	if (!bulat(a, -BATAS_BULAT, BATAS_BULAT) || !bulat(b, -BATAS_BULAT, BATAS_BULAT)) return null;
	if (a === 0 || b === 0) return 0;
	const f = gcdDua(Math.abs(a), Math.abs(b));
	const hasil = (Math.abs(a) / f) * Math.abs(b);
	return Number.isSafeInteger(hasil) ? hasil : null;
}

export function prima(n) {
	if (!bulat(n, 0, BATAS_BULAT)) return null;
	return isPrima(n);
}

export function faktor(n) {
	if (!bulat(n, 1, BATAS_FAKTOR)) return null;
	const peta = faktorPrima(n);
	if (!(peta instanceof Map)) return null;
	const daftar = [...peta].map(([primaDasar, pangkat]) => ({ prima: primaDasar, pangkat }));
	return daftar.length <= BATAS_ELEMEN ? daftar : null;
}

export function determinan(matriks) {
	const dua = rapiMatriks(matriks, 2, 2);
	if (dua) return aman(det2(dua));
	const tiga = rapiMatriks(matriks, 3, 3);
	if (tiga) return aman(det3(tiga));
	return null;
}

export function invers(matriks) {
	const dua = rapiMatriks(matriks, 2, 2);
	if (dua) {
		const hasil = invers2(dua);
		if (!Array.isArray(hasil)) return null;
		const amanHasil = semuaAman(hasil);
		return amanHasil ? [amanHasil.slice(0, 2), amanHasil.slice(2)] : null;
	}
	const tiga = rapiMatriks(matriks, 3, 3);
	if (tiga) {
		const [a, b, c, d, e, f, g, h, i] = tiga;
		const det = aman(det3(tiga));
		if (det === null || det === 0) return null;
		const adj = [
			e * i - f * h, c * h - b * i, b * f - c * e,
			f * g - d * i, a * i - c * g, c * d - a * f,
			d * h - e * g, b * g - a * h, a * e - b * d,
		];
		const hasil = semuaAman(adj.map((n) => n / det));
		if (!hasil) return null;
		return [hasil.slice(0, 3), hasil.slice(3, 6), hasil.slice(6)];
	}
	return null;
}

export function transpose(matriks) {
	const dua = rapiMatriks(matriks, 2, 2);
	if (dua) {
		const hasil = transpose2(dua);
		return Array.isArray(hasil) ? [hasil.slice(0, 2), hasil.slice(2)] : null;
	}
	const tiga = rapiMatriks(matriks, 3, 3);
	if (tiga) {
		return [
			[tiga[0], tiga[3], tiga[6]],
			[tiga[1], tiga[4], tiga[7]],
			[tiga[2], tiga[5], tiga[8]],
		];
	}
	if (!nestedValid(matriks)) return null;
	const kolom = matriks[0].length;
	return Array.from({ length: kolom }, (_, j) => matriks.map((baris) => baris[j]));
}

export function kaliMatriks(a, b) {
	const kiri = nestedMatriks(a);
	const kanan = nestedMatriks(b);
	if (!kiri || !kanan) return null;
	const baris = kiri.length;
	const kolom = kanan[0].length;
	if (kiri[0].length !== kanan.length || baris * kolom > BATAS_ELEMEN) return null;
	if (baris === 2 && kolom === 2) {
		const hasil = kali2(kiri.flat(), kanan.flat());
		if (!Array.isArray(hasil)) return null;
		const amanHasil = semuaAman(hasil);
		return amanHasil ? [amanHasil.slice(0, 2), amanHasil.slice(2)] : null;
	}
	const hasil = Array.from({ length: baris }, (_, i) => Array.from({ length: kolom }, (_, j) => {
		let total = 0;
		for (let k = 0; k < kanan.length; k++) total += kiri[i][k] * kanan[k][j];
		return total;
	}));
	return hasil.every((barisHasil) => barisHasil.every(angka)) && semuaAman(hasil.flat()) ? hasil : null;
}

export function dot(a, b) {
	const kiri = daftarAngka(a);
	const kanan = daftarAngka(b);
	if (!kiri || !kanan || kiri.length !== kanan.length) return null;
	return aman(kiri.reduce((total, n, i) => total + n * kanan[i], 0));
}

export function cross(a, b) {
	const hasil = crossVektor(a, b);
	if (!Array.isArray(hasil)) return null;
	return semuaAman(hasil);
}

export function panjang(a) {
	const nilai = daftarAngka(a);
	if (!nilai) return null;
	const hasil = Math.sqrt(nilai.reduce((total, n) => total + n * n, 0));
	return angka(hasil) && hasil <= BATAS_BULAT ? hasil : null;
}

export function kompleks(a, b, operasi) {
	const kiri = pasanganKompleks(a);
	const kanan = pasanganKompleks(b);
	if (!kiri) return null;
	const op = ({
		"+": "tambah", "-": "kurang", "*": "kali", "/": "bagi",
		tambah: "tambah", kurang: "kurang", kali: "kali", bagi: "bagi",
		konjugat: "konjugat", modulus: "modulus",
	})[teks(operasi ?? "tambah", 20).toLowerCase()];
	if (!op) return null;
	let hasil = null;
	if (op === "tambah" && kanan) hasil = kompleksTambah(kiri, kanan);
	else if (op === "kurang" && kanan) hasil = kompleksKurang(kiri, kanan);
	else if (op === "kali" && kanan) hasil = kompleksKali(kiri, kanan);
	else if (op === "bagi" && kanan) hasil = kompleksBagi(kiri, kanan);
	else if (op === "konjugat") hasil = kompleksKonjugat(kiri);
	else if (op === "modulus") hasil = kompleksModulus(kiri);
	if (Array.isArray(hasil)) return semuaAman(hasil);
	return angka(hasil) ? aman(hasil) : null;
}

export function luas(bangun, data) {
	const nilai = ambilUkuran(data);
	if (!nilai) return null;
	const hasil = luasBangun(bangun, nilai[0], nilai[1], nilai[2]);
	if (!objek(hasil) || aman(hasil.hasil) === null) return null;
	return { bangun: teks(bangun, 40), hasil: hasil.hasil, rumus: teks(hasil.rumus, 120), label: teks(hasil.label, 120) };
}

export function volume(bangun, data) {
	const nilai = ambilUkuran(data);
	if (!nilai) return null;
	const hasil = volumeBangun(bangun, nilai[0], nilai[1], nilai[2]);
	if (!objek(hasil) || aman(hasil.hasil) === null) return null;
	return { bangun: teks(bangun, 40), hasil: hasil.hasil, rumus: teks(hasil.rumus, 120), label: teks(hasil.label, 120) };
}

export function sudut(nilai, dari, ke) {
	if (!angka(nilai)) return null;
	const sumber = satuanSudut(dari);
	const tujuan = satuanSudut(ke);
	if (!sumber || !tujuan) return null;
	const keRadian = {
		derajat: nilai * Math.PI / 180,
		radian: nilai,
		gradian: nilai * Math.PI / 200,
	};
	const dariRadian = {
		derajat: keRadian[sumber] * 180 / Math.PI,
		radian: keRadian[sumber],
		gradian: keRadian[sumber] * 200 / Math.PI,
	};
	return angka(dariRadian[tujuan]) ? aman(dariRadian[tujuan]) : null;
}

export function konversiBasis(nilai, dari, ke) {
	const sumber = basis(dari);
	const tujuan = basis(ke);
	if (sumber === null || tujuan === null) return null;
	let teksNilai = null;
	if (typeof nilai === "number") {
		if (!Number.isSafeInteger(nilai) || nilai < 0) return null;
		teksNilai = String(nilai);
	} else if (typeof nilai === "string") {
		teksNilai = nilai.trim();
	} else {
		return null;
	}
	if (!teksNilai) return null;
	const hasil = konversiBasisDasar(teksNilai, sumber, tujuan);
	return typeof hasil === "string" ? hasil : null;
}

export function deretAritmetika(a, b, n) {
	const hasil = deretAritmetikaDasar(a, b, n);
	if (!objek(hasil) || aman(hasil.sukuKe) === null || aman(hasil.jumlah) === null) return null;
	return hasil;
}

export function deretGeometri(a, r, n) {
	const hasil = deretGeometriDasar(a, r, n);
	if (!objek(hasil) || aman(hasil.sukuKe) === null || aman(hasil.jumlah) === null) return null;
	return hasil;
}

// Parser teks dari perintah: "1,2;3,4" menjadi matriks, "1,2,3" menjadi vektor.
export function parseVektor(teks) {
	const sumber = Array.isArray(teks) ? teks : String(teks ?? "").split(/[\\s,;]+/);
	const angka = sumber.map((x) => Number(x)).filter((x) => Number.isFinite(x));
	return angka.length && angka.length <= 100 ? angka : null;
}

export function parseMatriks(teks) {
	if (Array.isArray(teks)) return teks;
	const baris = String(teks ?? "").split(";").filter(Boolean).map((x) => parseVektor(x));
	if (!baris.length || baris.some((x) => !x)) return null;
	const lebar = baris[0].length;
	if (!lebar || lebar > 100 || baris.length > 100 || baris.some((x) => x.length !== lebar)) return null;
	return baris;
}

export function parseKompleks(a, b) {
	const x = parseVektor(a);
	const y = parseVektor(b);
	return x && y ? [x, y] : null;
}
