// Identitas v31. Modul murni, tanpa efek samping saat import.
// State per pengguna di u.identitasV31 dan daftar gelar di db.gelarV31[jid].
// gelarBeri hanya mencatat gelar tanpa memberi uang atau poin.
// Setiap daftar dibatasi dua puluh entri dan angka divalidasi.

import { hitungLevel } from "../handler/progres.js";

const BATAS = 20;
const BATAS_TEKS = 120;
const BATAS_KETERANGAN = 300;
const BATAS_ANGKA = 1000000000;
const BATAS_WAKTU = 1000000000000000;
const KUNCI_TERLARANG = new Set(["__proto__", "constructor", "prototype"]);
const BIDANG_ANGKA = new Set(["umur", "level", "skor", "poin"]);

const GELAR = [
	{ nama: "Pemula", keterangan: "Anggota baru yang mulai bergabung." },
	{ nama: "Penjelajah", keterangan: "Sering mencoba berbagai perintah." },
	{ nama: "Pustakawan", keterangan: "Rajin membaca dan mencari informasi." },
	{ nama: "Penulis", keterangan: "Sering menulis catatan dan artikel." },
	{ nama: "Kolektor", keterangan: "Mengumpulkan barang dan stiker." },
	{ nama: "Juara", keterangan: "Pernah memenangkan turnamen." },
	{ nama: "Dermawan", keterangan: "Sering berbagi dengan sesama." },
	{ nama: "Penjaga", keterangan: "Menjaga ketertiban grup." },
	{ nama: "Ahli", keterangan: "Mahir dalam banyak bidang." },
	{ nama: "Legenda", keterangan: "Menjadi contoh bagi anggota lain." },
];

function objekValid(nilai) {
	return nilai !== null && typeof nilai === "object" && !Array.isArray(nilai);
}

function teksAman(nilai, batas = BATAS_TEKS) {
	return String(nilai ?? "")
		.replace(/[\u0000-\u001f\u007f]/g, " ")
		.trim()
		.slice(0, batas);
}

function angkaAman(nilai, bawaan, minimum, maximum) {
	if (nilai === null || nilai === undefined || typeof nilai === "boolean") return bawaan;
	const n = Number(nilai);
	if (!Number.isFinite(n)) return bawaan;
	return Math.min(maximum, Math.max(minimum, Math.round(n)));
}

function kunciAman(nilai, batas = BATAS_TEKS) {
	const k = teksAman(nilai, batas).toLowerCase();
	if (!k || KUNCI_TERLARANG.has(k)) return "";
	return k;
}

function salinBidang(bidang) {
	const hasil = {};
	if (!objekValid(bidang)) return hasil;
	for (const k of Object.keys(bidang).slice(0, BATAS)) {
		const kunci = kunciAman(k, 60);
		if (!kunci) continue;
		const nilai = bidang[k];
		if (BIDANG_ANGKA.has(kunci)) {
			hasil[kunci] = angkaAman(nilai, 0, 0, BATAS_ANGKA);
		} else if (typeof nilai === "string" || typeof nilai === "number") {
			hasil[kunci] = teksAman(nilai, BATAS_TEKS);
		}
	}
	return hasil;
}

function kosongIdentitas() {
	const now = angkaAman(Date.now(), 0, 0, BATAS_WAKTU);
	return { nama: "", keterangan: "", bidang: {}, dibuat: now, diubah: now };
}

function ruangIdentitas(u, buat = false) {
	if (!objekValid(u)) return null;
	if (!objekValid(u.identitasV31)) {
		if (!buat) return kosongIdentitas();
		u.identitasV31 = kosongIdentitas();
	}
	return u.identitasV31;
}

function salinIdentitas(state) {
	const s = objekValid(state) ? state : kosongIdentitas();
	return {
		nama: teksAman(s.nama),
		keterangan: teksAman(s.keterangan, BATAS_KETERANGAN),
		bidang: salinBidang(s.bidang),
		dibuat: angkaAman(s.dibuat, 0, 0, BATAS_WAKTU),
		diubah: angkaAman(s.diubah, 0, 0, BATAS_WAKTU),
	};
}

/** Buat identitas baru. Nama kosong atau identitas lama ditolak. */
export function identitasBuat(u, nama, keterangan) {
	if (!objekValid(u)) return null;
	const namaAman = teksAman(nama);
	if (!namaAman) return null;
	if (objekValid(u.identitasV31) && teksAman(u.identitasV31.nama)) return null;
	const ruang = ruangIdentitas(u, true);
	if (!ruang) return null;
	ruang.nama = namaAman;
	ruang.keterangan = teksAman(keterangan, BATAS_KETERANGAN);
	ruang.bidang = salinBidang(ruang.bidang);
	ruang.diubah = angkaAman(Date.now(), 0, 0, BATAS_WAKTU);
	return salinIdentitas(ruang);
}

/** Lihat identitas tanpa mengubah state. */
export function identitasLihat(u) {
	return salinIdentitas(ruangIdentitas(u));
}

/** Ubah nama, keterangan, atau bidang tambahan. Angka dibatasi. */
export function identitasUbah(u, bidang, nilai) {
	if (!objekValid(u)) return null;
	const kunci = kunciAman(bidang, 60);
	if (!kunci) return null;
	const ruang = ruangIdentitas(u, true);
	if (!ruang) return null;
	ruang.bidang = salinBidang(ruang.bidang);
	if (kunci === "nama") {
		const t = teksAman(nilai);
		if (!t) return null;
		ruang.nama = t;
	} else if (kunci === "keterangan") {
		ruang.keterangan = teksAman(nilai, BATAS_KETERANGAN);
	} else {
		if (!Object.prototype.hasOwnProperty.call(ruang.bidang, kunci) && Object.keys(ruang.bidang).length >= BATAS) return null;
		if (BIDANG_ANGKA.has(kunci)) {
			ruang.bidang[kunci] = angkaAman(nilai, 0, 0, BATAS_ANGKA);
		} else if (typeof nilai === "string" || typeof nilai === "number") {
			ruang.bidang[kunci] = teksAman(nilai, BATAS_TEKS);
		} else {
			return null;
		}
	}
	ruang.diubah = angkaAman(Date.now(), 0, 0, BATAS_WAKTU);
	return salinIdentitas(ruang);
}

/** Teks identitas siap dibagikan. */
export function identitasBagikan(u) {
	const s = identitasLihat(u);
	const bidang = Object.entries(s.bidang)
		.slice(0, BATAS)
		.map(([k, v]) => `${k}: ${v}`)
		.join("\n");
	return `*Identitas*\nNama: ${s.nama || "-"}\nKeterangan: ${s.keterangan || "-"}${bidang ? `\n${bidang}` : ""}`.slice(0, 2000);
}

/** Papan identitas dari db.users. Level dan skor diambil dari progres bawaan. */
export function identitasPapan(db) {
	if (!objekValid(db) || !objekValid(db.users)) return [];
	return Object.entries(db.users)
		.map(([jid, u]) => {
			if (!objekValid(u) || !objekValid(u.identitasV31) || !teksAman(u.identitasV31.nama)) return null;
			const s = salinIdentitas(u.identitasV31);
			const progres = hitungLevel(u);
			return {
				jid: teksAman(jid, 160),
				nama: s.nama,
				bidang: Object.keys(s.bidang).length,
				level: angkaAman(progres.level, 1, 1, BATAS_ANGKA),
				skor: angkaAman(progres.skor, 0, 0, BATAS_ANGKA),
			};
		})
		.filter((x) => x && x.jid && x.nama)
		.sort((a, b) => b.skor - a.skor || a.jid.localeCompare(b.jid))
		.slice(0, BATAS);
}

/** Daftar gelar yang dikenal, paling banyak dua puluh entri. */
export function gelarDaftar() {
	return GELAR.slice(0, BATAS).map((g) => ({ ...g }));
}

/** Catat gelar untuk satu jid tanpa memberi uang atau poin. */
export function gelarBeri(db, jid, gelar) {
	if (!objekValid(db)) return null;
	const kunciJid = kunciAman(jid, 160);
	if (!kunciJid) return null;
	const nama = objekValid(gelar) ? teksAman(gelar.nama) : teksAman(gelar);
	if (!nama) return null;
	const cocok = gelarDaftar().find((g) => g.nama.toLowerCase() === nama.toLowerCase());
	const gelarAkhir = cocok ? cocok.nama : nama;
	if (!objekValid(db.gelarV31)) db.gelarV31 = {};
	const lama = objekValid(db.gelarV31[kunciJid]) ? db.gelarV31[kunciJid] : {};
	const daftarLama = Array.isArray(lama.gelar) ? lama.gelar : [];
	const namaLama = daftarLama
		.map((g) => teksAman(typeof g === "string" ? g : g?.nama))
		.filter(Boolean);
	if (!namaLama.some((g) => g.toLowerCase() === gelarAkhir.toLowerCase())) {
		if (namaLama.length >= BATAS) return null;
		namaLama.push(gelarAkhir);
	}
	const entri = {
		jid: kunciJid,
		gelar: namaLama.slice(0, BATAS),
		utama: namaLama[0] || gelarAkhir,
		jumlah: Math.min(namaLama.length, BATAS),
		at: angkaAman(lama.at || Date.now(), 0, 0, BATAS_WAKTU),
	};
	db.gelarV31[kunciJid] = entri;
	const kunci = Object.keys(db.gelarV31);
	for (const k of kunci.slice(0, Math.max(0, kunci.length - BATAS))) {
		if (kunciAman(k, 160) === k) delete db.gelarV31[k];
	}
	return { ...entri, gelar: [...entri.gelar] };
}

/** Papan jumlah gelar dari db.gelarV31 tanpa mengubah db. */
export function gelarPapan(db) {
	if (!objekValid(db) || !objekValid(db.gelarV31)) return [];
	return Object.entries(db.gelarV31)
		.filter(([jid]) => kunciAman(jid, 160) === jid)
		.map(([jid, entri]) => {
			const daftar = Array.isArray(entri?.gelar)
				? entri.gelar.map((g) => teksAman(typeof g === "string" ? g : g?.nama)).filter(Boolean).slice(0, BATAS)
				: [];
			return {
				jid: teksAman(jid, 160),
				gelar: daftar,
				jumlah: angkaAman(entri?.jumlah ?? daftar.length, 0, 0, BATAS),
				utama: daftar[0] || teksAman(entri?.utama),
				at: angkaAman(entri?.at, 0, 0, BATAS_WAKTU),
			};
		})
		.filter((x) => x.jid && x.jumlah > 0)
		.sort((a, b) => b.jumlah - a.jumlah || a.jid.localeCompare(b.jid))
		.slice(0, BATAS);
}
