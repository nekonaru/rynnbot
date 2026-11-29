// Bahasa dan kreativitas v29. Semua konten disusun dari pola aman, bukan klaim fakta.
// Modul murni: tidak menulis berkas, tidak mengubah objek global, tanpa efek saat impor.

import { PERIBAHASA } from "../data-peribahasa.js";
import { SURAT, cariSurat } from "../data-surat.js";
import { PANTUN_LANJUTAN, PUISI_LANJUTAN } from "../data-kreatif.js";
import { NAMA_BAYI_COWO, NAMA_BAYI_CEWE } from "../namabayi.js";
import { potongTeks } from "../teks.js";
import { slug } from "../slug.js";
import { ambilDataset } from "../data-v23/indeks.js";

const BATAS = 20;

const SINONIM = ambilDataset("Sinonim")?.data || [];
const ANTONIM = ambilDataset("Antonim")?.data || [];
const SINGKATAN = ambilDataset("Singkatan")?.data || [];

const POLA_PENUTUP_PANTUN = [
	"Ilmu kecil tentang {tema} terus dijalani,\nPelan-pelan tujuan tetap dekat kini.",
	"Kerja jujur soal {tema} takkan sia-sia,\nHasilnya kelak tampak juga.",
	"Pesan sederhana tentang {tema} kami bawa,\nSemoga hari ini lebih berarti juga.",
];

const POLA_PUISI = [
	"Di sela kegiatan, aku menulis tentang {tema}.\nSatu baris kecil, cukup untuk memulai.",
	"Tentang {tema}, aku belajar pelan-pelan.\nTidak perlu cepat, yang penting terus berjalan.",
	"Hari ini aku menyimpan {tema} di halaman.\nBesok dibaca lagi, saat dibutuhkan.",
];

const KATA_POOL = [...new Set([...SINONIM, ...ANTONIM]
	.flatMap(([a, b]) => [a, b])
	.filter((x) => typeof x === "string" && x.length > 1))];

function aman(teks, panjang = 60) {
	const mentah = String(teks ?? "").replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim();
	return potongTeks(mentah, panjang);
}

function indeksDari(teks, jumlah) {
	if (!jumlah) return 0;
	let n = 0;
	for (const karakter of String(teks || "")) n = (n + karakter.charCodeAt(0)) % jumlah;
	return n;
}

function semuaNama() {
	return [
		...NAMA_BAYI_COWO.map((x) => ({ ...x, jenis: "laki-laki" })),
		...NAMA_BAYI_CEWE.map((x) => ({ ...x, jenis: "perempuan" })),
	];
}

function pasanganCari(data, kunci, kata) {
	const k = aman(kata, 60).toLowerCase();
	if (!k) return [];
	const hasil = [];
	for (const pasangan of data) {
		if (!Array.isArray(pasangan) || pasangan.length < 2) continue;
		const [a, b] = pasangan;
		const depan = String(a ?? "").toLowerCase();
		const belakang = String(b ?? "").toLowerCase();
		if (depan.includes(k)) hasil.push({ kata: a, [kunci]: b });
		else if (belakang.includes(k)) hasil.push({ kata: b, [kunci]: a });
		if (hasil.length >= BATAS) break;
	}
	return hasil;
}

export function peribahasaCari(kata) {
	const k = aman(kata, 60).toLowerCase();
	if (!k) return [];
	return PERIBAHASA
		.filter((p) => String(p.pepatah || "").toLowerCase().includes(k) || String(p.makna || "").toLowerCase().includes(k))
		.slice(0, BATAS)
		.map((p) => ({ pepatah: p.pepatah, makna: p.makna }));
}

export function peribahasaMakna(nama) {
	const k = aman(nama, 100).toLowerCase();
	if (!k) return null;
	const tepat = PERIBAHASA.find((p) => String(p.pepatah || "").toLowerCase() === k);
	const cocok = tepat || PERIBAHASA.find((p) => String(p.pepatah || "").toLowerCase().includes(k));
	return cocok ? { pepatah: cocok.pepatah, makna: cocok.makna } : null;
}

export function peribahasaAcak() {
	if (!PERIBAHASA.length) return null;
	const p = PERIBAHASA[Math.floor(Math.random() * PERIBAHASA.length)];
	return { pepatah: p.pepatah, makna: p.makna };
}

export function pantunBuat(teks) {
	const tema = aman(teks, 40) || "belajar";
	const indeks = indeksDari(tema, PANTUN_LANJUTAN.length);
	const dasar = String(PANTUN_LANJUTAN[indeks] || "Pagi hari menyapa bunga,\nDi halaman tampak daun muda.").split("\n");
	const pembayang = [dasar[0] || "", dasar[1] || ""].join("\n");
	const penutup = POLA_PENUTUP_PANTUN[indeksDari(tema, POLA_PENUTUP_PANTUN.length)].replace("{tema}", tema);
	return `${pembayang}\n${penutup}`;
}

export function puisiBuat(teks) {
	const tema = aman(teks, 40) || "harapan";
	const indeks = indeksDari(tema, PUISI_LANJUTAN.length);
	const isi = String(PUISI_LANJUTAN[indeks] || POLA_PUISI[0].replace("{tema}", tema));
	return `${tema}\n\n${isi}`;
}

export function suratTemplat() {
	return SURAT.slice(0, BATAS).map((s) => ({ nama: s.nama, kunci: s.kunci, isi: s.isi }));
}

export function suratBuat(nama, isi) {
	const templat = cariSurat(nama);
	if (!templat) return null;
	const isiPokok = aman(isi, 500) || String(templat.isi || "").slice(0, 800);
	return `Judul: ${templat.nama}\n\n${isiPokok}\n\nDemikian surat ini saya sampaikan. Atas perhatiannya, saya ucapkan terima kasih.\n\nHormat saya,\n[Nama]`;
}

export function namaBayiCari(kata) {
	const k = aman(kata, 60).toLowerCase();
	if (!k) return [];
	return semuaNama()
		.filter((x) => x.nama.toLowerCase().includes(k) || String(x.arti || "").toLowerCase().includes(k))
		.slice(0, BATAS);
}

export function namaBayiRekomendasi(awalan) {
	const a = aman(awalan, 20).toLowerCase();
	if (!a) return [];
	return semuaNama().filter((x) => x.nama.toLowerCase().startsWith(a)).slice(0, BATAS);
}

export function sinonimCari(kata) {
	return pasanganCari(SINONIM, "sinonim", kata);
}

export function antonimCari(kata) {
	return pasanganCari(ANTONIM, "antonim", kata);
}

export function singkatanCari(kata) {
	const k = aman(kata, 60).toLowerCase();
	if (!k) return [];
	return SINGKATAN
		.filter(([s, p]) => String(s || "").toLowerCase().includes(k) || String(p || "").toLowerCase().includes(k))
		.slice(0, BATAS)
		.map(([s, p]) => ({ singkatan: s, kepanjangan: p }));
}

export function kataAcak() {
	if (!KATA_POOL.length) return null;
	return KATA_POOL[Math.floor(Math.random() * KATA_POOL.length)];
}

export function kataStatistik(db) {
	const jumlah = (nama) => ambilDataset(nama)?.jumlah || 0;
	const sinonim = jumlah("Sinonim");
	const antonim = jumlah("Antonim");
	const singkatan = jumlah("Singkatan");
	const tambahan = Array.isArray(db?.kataTambahan) ? db.kataTambahan.length : 0;
	return {
		sinonim,
		antonim,
		singkatan,
		peribahasa: PERIBAHASA.length,
		tambahan,
		total: sinonim + antonim + singkatan + PERIBAHASA.length + tambahan,
	};
}

export function terjemahCepat(kata) {
	const kunci = slug(aman(kata, 60).toLowerCase());
	if (!kunci) return null;
	const singkatan = SINGKATAN.find(([s]) => slug(String(s || "")) === kunci);
	if (singkatan) return singkatan[1];
	const padanan = SINONIM.find(([a, b]) => slug(String(a || "")) === kunci || slug(String(b || "")) === kunci);
	if (padanan) return slug(String(padanan[0] || "")) === kunci ? padanan[1] : padanan[0];
	const pepatah = peribahasaMakna(String(kata ?? ""));
	return pepatah ? pepatah.makna : null;
}
