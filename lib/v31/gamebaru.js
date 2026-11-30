// Game baru v31. Semua hasil berupa objek dengan status yang jelas.
// Tidak ada taruhan atau uang. Setiap jid dibatasi 20 sesi.
// State hanya ditulis saat permainan dibuat atau dijawab.

import { SINONIM } from "../data-v23/kata.js";

const BATAS = 20;
const WARNA = ["merah", "kuning", "hijau", "biru", "ungu", "putih"];
const KATA_DATAS = (Array.isArray(SINONIM) ? SINONIM : [])
	.map((pasangan) => String(pasangan?.[0] ?? ""))
	.filter((kata) => /^[a-z]+$/.test(kata));
const KATA = KATA_DATAS.length ? KATA_DATAS : ["meja", "kursi", "buku", "pena", "rumah"];

function kunciJid(jid) {
	if (typeof jid !== "string" && typeof jid !== "number") return "";
	return String(jid).trim();
}

function ruang(db, jid) {
	const kunci = kunciJid(jid);
	if (!kunci || !db || typeof db !== "object" || Array.isArray(db)) return null;
	if (!db.gameBaruV31 || typeof db.gameBaruV31 !== "object" || Array.isArray(db.gameBaruV31)) {
		db.gameBaruV31 = {};
	}
	if (!Array.isArray(db.gameBaruV31[kunci])) db.gameBaruV31[kunci] = [];
	const list = db.gameBaruV31[kunci];
	if (list.length > BATAS) list.splice(0, list.length - BATAS);
	return list;
}

function baca(db, jid) {
	const kunci = kunciJid(jid);
	if (!kunci || !db || typeof db !== "object" || !db.gameBaruV31 || typeof db.gameBaruV31 !== "object") return null;
	return Array.isArray(db.gameBaruV31[kunci]) ? db.gameBaruV31[kunci] : null;
}

function idBaru(list) {
	let terbesar = 0;
	for (const entri of list) {
		const cocok = /^G(\d+)$/.exec(String(entri?.id ?? ""));
		if (cocok) terbesar = Math.max(terbesar, Number(cocok[1]));
	}
	return `G${String(terbesar + 1).padStart(3, "0")}`;
}

function acak(min, maks) {
	return min + Math.floor(Math.random() * (maks - min + 1));
}

function pilih(list) {
	if (!Array.isArray(list) || list.length === 0) return null;
	return list[acak(0, list.length - 1)];
}

function simpan(list, entri) {
	list.push(entri);
	if (list.length > BATAS) list.splice(0, list.length - BATAS);
	return entri;
}

function sesiAktif(list, jenis) {
	return list.slice().reverse().find((entri) => entri.jenis === jenis && entri.status === "berjalan") || null;
}

function sisaPercobaan(entri) {
	return Math.max(0, entri.percobaanMaks - entri.percobaan);
}

export function tebakAngkaMulai(db, jid) {
	const list = ruang(db, jid);
	if (!list) return { status: "gagal", pesan: "State atau jid tidak valid." };
	const entri = {
		id: idBaru(list),
		jenis: "tebakAngka",
		status: "berjalan",
		jawaban: acak(1, 100),
		batasBawah: 1,
		batasAtas: 100,
		percobaan: 0,
		percobaanMaks: 7,
		dibuatAt: Date.now(),
	};
	simpan(list, entri);
	return {
		status: "dimulai",
		id: entri.id,
		jenis: entri.jenis,
		batasBawah: entri.batasBawah,
		batasAtas: entri.batasAtas,
		percobaan: entri.percobaan,
		percobaanMaks: entri.percobaanMaks,
		sisa: entri.percobaanMaks,
		pesan: "Tebak angka dari 1 sampai 100. Maksimal tujuh percobaan.",
	};
}

export function tebakAngkaJawab(db, jid, tebakan) {
	const list = baca(db, jid);
	if (!list) return { status: "gagal", pesan: "Tidak ada sesi untuk jid ini." };
	const entri = sesiAktif(list, "tebakAngka");
	if (!entri) return { status: "gagal", pesan: "Tidak ada permainan tebak angka yang aktif." };
	const angka = Number(tebakan);
	if (!Number.isFinite(angka) || !Number.isInteger(angka) || angka < entri.batasBawah || angka > entri.batasAtas) {
		return {
			status: "gagal",
			id: entri.id,
			pesan: `Tebakan harus bilangan bulat dari ${entri.batasBawah} sampai ${entri.batasAtas}.`,
		};
	}
	entri.percobaan += 1;
	if (angka === entri.jawaban) {
		entri.status = "menang";
		return {
			status: "menang",
			id: entri.id,
			jawaban: entri.jawaban,
			percobaan: entri.percobaan,
			sisa: sisaPercobaan(entri),
			pesan: "Tebakan benar.",
		};
	}
	const sisa = sisaPercobaan(entri);
	if (sisa === 0) {
		entri.status = "kalah";
		return {
			status: "kalah",
			id: entri.id,
			jawaban: entri.jawaban,
			percobaan: entri.percobaan,
			sisa: 0,
			pesan: "Percobaan habis.",
		};
	}
	return {
		status: "salah",
		id: entri.id,
		percobaan: entri.percobaan,
		sisa,
		petunjuk: angka < entri.jawaban ? "Jawaban lebih besar." : "Jawaban lebih kecil.",
		pesan: "Belum benar, coba lagi.",
	};
}

export function tebakWarnaMulai(db, jid) {
	const list = ruang(db, jid);
	if (!list) return { status: "gagal", pesan: "State atau jid tidak valid." };
	const pilihan = [...WARNA];
	const entri = {
		id: idBaru(list),
		jenis: "tebakWarna",
		status: "berjalan",
		jawaban: pilih(pilihan),
		pilihan,
		percobaan: 0,
		percobaanMaks: 4,
		dibuatAt: Date.now(),
	};
	simpan(list, entri);
	return {
		status: "dimulai",
		id: entri.id,
		jenis: entri.jenis,
		pilihan: [...pilihan],
		percobaan: entri.percobaan,
		percobaanMaks: entri.percobaanMaks,
		sisa: entri.percobaanMaks,
		pesan: "Pilih salah satu warna yang tersedia.",
	};
}

export function tebakWarnaJawab(db, jid, warna) {
	const list = baca(db, jid);
	if (!list) return { status: "gagal", pesan: "Tidak ada sesi untuk jid ini." };
	const entri = sesiAktif(list, "tebakWarna");
	if (!entri) return { status: "gagal", pesan: "Tidak ada permainan tebak warna yang aktif." };
	const tebakan = String(warna ?? "").trim().toLowerCase();
	if (!tebakan || !entri.pilihan.includes(tebakan)) {
		return { status: "gagal", id: entri.id, pesan: "Warna tidak termasuk pilihan." };
	}
	entri.percobaan += 1;
	if (tebakan === entri.jawaban) {
		entri.status = "menang";
		return {
			status: "menang",
			id: entri.id,
			jawaban: entri.jawaban,
			percobaan: entri.percobaan,
			sisa: sisaPercobaan(entri),
			pesan: "Warna benar.",
		};
	}
	const sisa = sisaPercobaan(entri);
	if (sisa === 0) {
		entri.status = "kalah";
		return {
			status: "kalah",
			id: entri.id,
			jawaban: entri.jawaban,
			percobaan: entri.percobaan,
			sisa: 0,
			pesan: "Percobaan habis.",
		};
	}
	return {
		status: "salah",
		id: entri.id,
		percobaan: entri.percobaan,
		sisa,
		pilihan: [...entri.pilihan],
		pesan: "Belum benar, coba lagi.",
	};
}

export function tebakHurufMulai(db, jid) {
	const list = ruang(db, jid);
	if (!list) return { status: "gagal", pesan: "State atau jid tidak valid." };
	const kata = pilih(KATA) || "kata";
	const entri = {
		id: idBaru(list),
		jenis: "tebakHuruf",
		status: "berjalan",
		jawaban: kata,
		huruf: [],
		salah: 0,
		maksSalah: 6,
		dibuatAt: Date.now(),
	};
	simpan(list, entri);
	return {
		status: "dimulai",
		id: entri.id,
		jenis: entri.jenis,
		panjang: kata.length,
		tampilan: "_ ".repeat(kata.length).trim(),
		salah: entri.salah,
		maksSalah: entri.maksSalah,
		sisa: entri.maksSalah - entri.salah,
		pesan: "Tebak huruf satu per satu. Kirim huruf dengan .tebakhurufmulai <huruf>.",
	};
}

export function tebakHurufJawab(db, jid, huruf) {
	const list = ruang(db, jid);
	const entri = Array.isArray(list) ? list.find((x) => x?.jenis === "tebakHuruf" && x.status === "berjalan") : null;
	const tebakan = String(huruf || "").trim().toLowerCase().slice(0, 1);
	if (!entri || !/^[a-z]$/.test(tebakan)) return { status: "gagal", pesan: " Belum ada sesi atau huruf tidak valid." };
	if (!Array.isArray(entri.huruf)) entri.huruf = [];
	const jawaban = String(entri.jawaban || "").toLowerCase();
	if (entri.huruf.includes(tebakan)) return { status: "salah", pesan: "Huruf sudah ditebak.", salah: entri.salah };
	entri.huruf.push(tebakan);
	if (!jawaban.includes(tebakan)) {
		entri.salah = Number(entri.salah || 0) + 1;
		if (entri.salah >= entri.maksSalah) entri.status = "kalah";
		return { status: entri.status === "kalah" ? "kalah" : "salah", salah: entri.salah, sisa: entri.maksSalah - entri.salah, pesan: "Huruf tidak ada." };
	}
	const tampilan = [...jawaban].map((c) => (entri.huruf.includes(c) ? c : "_")).join(" ");
	if (!tampilan.includes("_")) {
		entri.status = "menang";
		return { status: "menang", tampilan, pesan: `Kata benar: ${jawaban}` };
	}
	return { status: "benar", tampilan, salah: entri.salah, sisa: entri.maksSalah - entri.salah, pesan: "Huruf benar." };
}

export function puzzleAngkaBuat(db, jid) {
	const list = ruang(db, jid);
	if (!list) return { status: "gagal", pesan: "State atau jid tidak valid." };
	const awal = acak(1, 20);
	const langkah = acak(2, 9);
	const deret = [awal, awal + langkah, awal + langkah * 2, awal + langkah * 3, awal + langkah * 4];
	const indeks = acak(1, 3);
	const jawaban = deret[indeks];
	const entri = {
		id: idBaru(list),
		jenis: "puzzleAngka",
		status: "dibuat",
		deret,
		indeks,
		jawaban,
		dibuatAt: Date.now(),
	};
	simpan(list, entri);
	return {
		status: "dibuat",
		id: entri.id,
		jenis: entri.jenis,
		deret: deret.map((nilai, posisi) => (posisi === indeks ? "?" : nilai)),
		panjang: deret.length,
		pesan: "Isi angka yang hilang pada deret.",
	};
}

export function puzzleKataBuat(db, jid) {
	const list = ruang(db, jid);
	if (!list) return { status: "gagal", pesan: "State atau jid tidak valid." };
	const kata = pilih(KATA) || "kata";
	const huruf = kata.split("");
	for (let i = huruf.length - 1; i > 0; i -= 1) {
		const j = acak(0, i);
		[huruf[i], huruf[j]] = [huruf[j], huruf[i]];
	}
	const acakan = huruf.join("");
	const entri = {
		id: idBaru(list),
		jenis: "puzzleKata",
		status: "dibuat",
		jawaban: kata,
		acakan,
		dibuatAt: Date.now(),
	};
	simpan(list, entri);
	return {
		status: "dibuat",
		id: entri.id,
		jenis: entri.jenis,
		acakan,
		panjang: kata.length,
		pesan: "Susun kembali huruf menjadi kata yang benar.",
	};
}

export function sudokuSpec() {
	return {
		status: "spesifikasi",
		nama: "Sudoku",
		ukuran: 9,
		blok: [3, 3],
		tingkat: ["mudah", "sedang", "sulit"],
		aturan: [
			"Isi setiap baris dengan angka 1 sampai 9 tanpa pengulangan.",
			"Isi setiap kolom dengan angka 1 sampai 9 tanpa pengulangan.",
			"Isi setiap blok 3 kali 3 dengan angka 1 sampai 9 tanpa pengulangan.",
		],
		taruhan: false,
		hadiah: false,
		keterangan: "Spesifikasi statis. Tidak menyimpan state dan tidak membuat papan.",
	};
}

export function spec2048() {
	return {
		status: "spesifikasi",
		nama: "2048",
		ukuran: [4, 4],
		arah: ["atas", "bawah", "kiri", "kanan"],
		nilaiAwal: [2, 4],
		target: 2048,
		taruhan: false,
		hadiah: false,
		keterangan: "Spesifikasi statis. Tidak menyimpan state dan tidak membuat papan.",
	};
}

export function wordleSpec() {
	return {
		status: "spesifikasi",
		nama: "Wordle",
		panjangKata: 5,
		maksTebakan: 6,
		penanda: ["benar", "salah tempat", "tidak ada"],
		sumberKata: "data-v23",
		taruhan: false,
		hadiah: false,
		keterangan: "Spesifikasi statis. Tidak menyimpan state dan tidak membuat sesi.",
	};
}
