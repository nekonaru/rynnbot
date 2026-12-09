// Ensiklopedia lokal v48. Satu pintu pencarian seluruh dataset yang ada.
import { siapkanData } from "../data-state.js";
import * as data from "../data-state.js";

const AKSI = ["cari", "acak", "daftar", "detail", "kategori"];

const SUMBER = [
	["Negara", "NEGARA"], ["Provinsi", "PROVINSI"], ["Gunung", "GUNUNG"], ["Danau", "DANAU"],
	["Pulau", "PULAU"], ["Sungai", "SUNGAI"], ["Kuliner", "KULINER"], ["Resep", "RESEP"],
	["Wayang", "WAYANG"], ["Suku", "SUKU"], ["Bahasa", "BAHASA"], ["Planet", "PLANET"],
	["Unsur", "UNSUR"], ["Fauna", "FAUNA"], ["Flora", "FLORA"], ["Wisata", "WISATA"],
	["Lagu Daerah", "LAGU_DAERAH"], ["Nama Bayi", "NAMA_BAYI_COWO"], ["Surat", "SURAT"],
	["Peribahasa", "PERIBAHASA"], ["Fakta", "FAKTA"], ["Puisi", "PUISI"], ["Pantun", "PANTUN"],
];

function nilai(nama) {
	return data[nama];
}

function daftarSumber() {
	return SUMBER.map(([label, nama]) => ({ label, nama, nilai: nilai(nama) })).filter((x) => x.nilai);
}

function jumlah(v) {
	return Array.isArray(v) ? v.length : v && typeof v === "object" ? Object.keys(v).length : 0;
}

function entri(v) {
	if (Array.isArray(v)) return v.map((x, i) => ({ nama: typeof x === "object" ? x.nama || x.judul || `#${i + 1}` : String(x).slice(0, 40), isi: x }));
	if (v && typeof v === "object") return Object.entries(v).map(([nama, isi]) => ({ nama, isi }));
	return [];
}

function teksDari(isi) {
	if (isi === null || isi === undefined) return "";
	if (typeof isi === "string") return isi;
	if (typeof isi === "number" || typeof isi === "boolean") return String(isi);
	if (Array.isArray(isi)) return isi.map(teksDari).join(", ");
	return Object.entries(isi).map(([k, v]) => `${k}: ${teksDari(v)}`).join(", ");
}

function cariSumber(label) {
	const l = String(label || "").toLowerCase();
	return daftarSumber().find((x) => x.label.toLowerCase() === l || x.nama.toLowerCase() === l);
}

// Indeks pencarian dibangun sekali. Ukurannya mengikuti dataset statis di repo.
let _indeks = null;
function indeks() {
	if (_indeks) return _indeks;
	_indeks = [];
	for (const s of daftarSumber()) {
		for (const x of entri(s.nilai)) {
			const isi = teksDari(x.isi);
			_indeks.push({ label: s.label, nama: x.nama, isi, teks: `${x.nama} ${isi}`.toLowerCase() });
		}
	}
	return _indeks;
}

export function daftarEnsiklopedia() {
	return AKSI;
}

export async function jalankan(command, text) {
	await siapkanData();
	const aksi = String(command || "").toLowerCase().replace(/^ensiklopedia/, "");
	const t = String(text || "").trim();
	if (!aksi) return `*Ensiklopedia*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .ensiklopedia cari rendang\n.ensiklopedia acak planet\n.ensiklopedia detail negara Indonesia`;
	if (!AKSI.includes(aksi)) return `Aksi ensiklopedia tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	if (aksi === "daftar" || aksi === "kategori") {
		const sumber = daftarSumber();
		return `*Dataset* (${sumber.length})\n\n${sumber.map((x) => `- ${x.label}: ${jumlah(x.nilai)}`).join("\n")}`;
	}
	if (aksi === "acak") {
		const sumber = t ? [cariSumber(t)].filter(Boolean) : daftarSumber();
		if (!sumber.length) return `Dataset ${t} tidak ada. Cek .ensiklopedia daftar`;
		const s = sumber[Math.floor(Math.random() * sumber.length)];
		const isi = entri(s.nilai);
		if (!isi.length) return `${s.label} kosong.`;
		const x = isi[Math.floor(Math.random() * isi.length)];
		return `*${s.label}: ${x.nama}*\n\n${teksDari(x.isi).slice(0, 800)}`;
	}
	if (aksi === "detail") {
		const [label, ...sisa] = t.split(/\s+/);
		const nama = sisa.join(" ");
		const s = cariSumber(label);
		if (!s) return `Dataset ${label} tidak ada. Cek .ensiklopedia daftar`;
		const x = entri(s.nilai).find((e) => e.nama.toLowerCase() === nama.toLowerCase());
		if (!x) return `Entri ${nama} tidak ditemukan di ${s.label}.`;
		return `*${s.label}: ${x.nama}*\n\n${teksDari(x.isi).slice(0, 900)}`;
	}
	if (aksi === "cari") {
		if (t.length < 2) return "Masukkan minimal 2 huruf. Contoh: .ensiklopedia cari rendang";
		const q = t.toLowerCase();
		const hasil = indeks().filter((x) => x.teks.includes(q)).slice(0, 10);
		if (!hasil.length) return `Tidak ada yang cocok dengan ${t}.`;
		return `*Hasil ${t}*\n\n${hasil.map((x) => `- [${x.label}] ${x.nama}: ${x.isi.slice(0, 90)}`).join("\n")}`;
	}
	return `Aksi ensiklopedia tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
