// Arcade v33. Permainan lokal tanpa taruhan, uang, atau hadiah nyata.
// State db.arcadeV33[jid] dibatasi dua puluh entri.
// Jawaban tidak dikembalikan pada hasil awal setiap permainan.

import { HANGMAN_KATA } from "../data-game.js";
import { SINONIM } from "../data-v23/kata.js";

const BATAS = 20;
const BATAS_TEKS = 120;
const BATAS_JID = 160;
const BATAS_ANGKA = 1000000;
const TARGET = 30;
const TANGGA = { 3: 11, 14: 22, 19: 27 };
const ULAR = { 12: 4, 20: 9, 26: 16 };

function objek(nilai) {
	return nilai !== null && typeof nilai === "object" && !Array.isArray(nilai);
}

function teks(nilai, batas = BATAS_TEKS) {
	return String(nilai ?? "")
		.replace(/[\u0000-\u001f\u007f]/g, " ")
		.trim()
		.slice(0, batas);
}

function angka(nilai, bawaan = 0, minimum = 0, maximum = BATAS_ANGKA) {
	if (nilai === null || nilai === undefined || typeof nilai === "boolean") return bawaan;
	const n = Number(nilai);
	if (!Number.isFinite(n)) return bawaan;
	return Math.min(maximum, Math.max(minimum, Math.round(n)));
}

function kunciJid(jid) {
	if (typeof jid !== "string" && typeof jid !== "number") return "";
	return teks(jid, BATAS_JID).replace(/^@/, "");
}

function ruang(db, jid) {
	const kunci = kunciJid(jid);
	if (!kunci || !objek(db)) return null;
	if (!objek(db.arcadeV33)) db.arcadeV33 = {};
	if (!Array.isArray(db.arcadeV33[kunci])) db.arcadeV33[kunci] = [];
	const daftar = db.arcadeV33[kunci];
	if (daftar.length > BATAS) daftar.splice(0, daftar.length - BATAS);
	return daftar;
}

function baca(db, jid) {
	const kunci = kunciJid(jid);
	if (!kunci || !objek(db) || !objek(db.arcadeV33)) return null;
	return Array.isArray(db.arcadeV33[kunci]) ? db.arcadeV33[kunci] : null;
}

function simpan(daftar, entri) {
	daftar.push(entri);
	if (daftar.length > BATAS) daftar.splice(0, daftar.length - BATAS);
	return entri;
}

function idBaru(daftar, prefiks) {
	let terbesar = 0;
	for (const entri of daftar) {
		const cocok = new RegExp(`^${prefiks}(\\d+)$`).exec(String(entri?.id ?? ""));
		if (cocok) terbesar = Math.max(terbesar, Number(cocok[1]));
	}
	return `${prefiks}${String(terbesar + 1).padStart(3, "0")}`;
}

function acak(minimum, maksimum) {
	return minimum + Math.floor(Math.random() * (maksimum - minimum + 1));
}

function pilih(daftar) {
	if (!Array.isArray(daftar) || daftar.length === 0) return null;
	return daftar[acak(0, daftar.length - 1)];
}

function acakan(daftar) {
	const hasil = Array.isArray(daftar) ? daftar.slice() : [];
	for (let i = hasil.length - 1; i > 0; i -= 1) {
		const j = acak(0, i);
		[hasil[i], hasil[j]] = [hasil[j], hasil[i]];
	}
	return hasil;
}

function normal(nilai) {
	return String(nilai ?? "")
		.toLowerCase()
		.replace(/[^\p{L}\p{N}\s]/gu, "")
		.replace(/\s+/g, " ")
		.trim();
}

function kataSumber() {
	const daftar = (Array.isArray(HANGMAN_KATA) ? HANGMAN_KATA : [])
		.map((x) => teks(x, 30).toLowerCase())
		.filter((x) => /^[a-z]+$/.test(x) && x.length >= 3 && x.length <= 10);
	const unik = [...new Set(daftar)];
	return unik.length >= 4 ? unik : ["meja", "kursi", "buku", "pena", "rumah"];
}

function pasanganSumber() {
	const daftar = (Array.isArray(SINONIM) ? SINONIM : [])
		.map((x) => [teks(x?.[0], 30).toLowerCase(), teks(x?.[1], 30).toLowerCase()])
		.filter(([a, b]) => /^[a-z]+$/.test(a) && /^[a-z]+$/.test(b) && a !== b);
	return daftar.length >= 6 ? daftar.slice(0, 40) : [
		["senang", "gembira"], ["sedih", "duka"], ["marah", "geram"],
		["takut", "gentar"], ["pintar", "cerdas"], ["rajin", "gigih"],
	];
}

const KATA = kataSumber();
const PASANGAN = pasanganSumber();

function sesiAktif(daftar, jenis) {
	return daftar.slice().reverse().find((entri) => entri.jenis === jenis && entri.status === "berjalan") || null;
}

/** Daftar permainan arcade yang tersedia. */
export function arcadeDaftar() {
	return [
		{ kunci: "ularTangga", nama: "Ular Tangga", pemain: 1, target: TARGET, aturan: "Lempar dadu sampai mencapai kotak akhir." },
		{ kunci: "memory", nama: "Memori", pemain: 1, pasangan: 6, aturan: "Cocokkan dua kartu dengan nilai yang sama." },
		{ kunci: "tebakKata", nama: "Tebak Kata", pemain: 1, percobaanMaks: 5, aturan: "Susun huruf acak menjadi kata yang benar." },
	];
}

/** Mulai sesi ular tangga baru untuk satu jid. */
export function ularTanggaMulai(db, jid) {
	const daftar = ruang(db, jid);
	if (!daftar) return { status: "gagal", pesan: "State atau jid tidak valid." };
	const entri = {
		id: idBaru(daftar, "A"),
		jenis: "ularTangga",
		status: "berjalan",
		posisi: 1,
		daduTerakhir: 0,
		putaran: 0,
		skor: 0,
		dibuatAt: Date.now(),
	};
	simpan(daftar, entri);
	return {
		status: "dimulai",
		id: entri.id,
		jenis: entri.jenis,
		posisi: entri.posisi,
		target: TARGET,
		putaran: entri.putaran,
		sisa: TARGET - entri.posisi,
		pesan: "Lempar dadu untuk naik. Kotak tangga menaikkan posisi, kotak ular menurunkan posisi.",
	};
}

/** Lempar dadu pada sesi ular tangga aktif. */
export function ularTanggaLempar(db, jid) {
	const daftar = baca(db, jid);
	if (!daftar) return { status: "gagal", pesan: "Tidak ada sesi untuk jid ini." };
	const entri = sesiAktif(daftar, "ularTangga");
	if (!entri) return { status: "gagal", pesan: "Tidak ada permainan ular tangga yang aktif." };
	const dadu = acak(1, 6);
	const sebelum = angka(entri.posisi, 1, 1, TARGET);
	entri.putaran = angka(entri.putaran) + 1;
	entri.daduTerakhir = dadu;
	let posisi = Math.min(TARGET, sebelum + dadu);
	let catatan = "Langsung.";
	if (Object.hasOwn(TANGGA, posisi)) {
		posisi = angka(TANGGA[posisi], posisi, 1, TARGET);
		catatan = "Naik tangga.";
	} else if (Object.hasOwn(ULAR, posisi)) {
		posisi = angka(ULAR[posisi], posisi, 1, TARGET);
		catatan = "Turun ular.";
	}
	entri.posisi = posisi;
	entri.skor = posisi;
	if (posisi >= TARGET) {
		entri.status = "menang";
		return {
			status: "menang",
			id: entri.id,
			jenis: entri.jenis,
			dadu,
			posisi,
			putaran: entri.putaran,
			skor: entri.skor,
			catatan,
			pesan: "Sampai di kotak akhir. Permainan selesai.",
		};
	}
	return {
		status: "dilempar",
		id: entri.id,
		jenis: entri.jenis,
		dadu,
		posisi,
		putaran: entri.putaran,
		sisa: TARGET - posisi,
		skor: entri.skor,
		catatan,
		pesan: "Lempar dadu lagi.",
	};
}

/** Mulai sesi memori baru dengan enam pasangan kartu. */
export function memoryMulai(db, jid) {
	const daftar = ruang(db, jid);
	if (!daftar) return { status: "gagal", pesan: "State atau jid tidak valid." };
	const kata = acakan(PASANGAN).slice(0, 6).map((pasangan) => pasangan[0]);
	while (kata.length < 6) kata.push(pilih(KATA) || "kata");
	const kartu = acakan([...kata, ...kata].map((nilai) => teks(nilai, 30)));
	const entri = {
		id: idBaru(daftar, "A"),
		jenis: "memory",
		status: "berjalan",
		kartu,
		cocok: kartu.map(() => false),
		dibuka: [],
		giliran: 0,
		skor: 0,
		dibuatAt: Date.now(),
	};
	simpan(daftar, entri);
	return {
		status: "dimulai",
		id: entri.id,
		jenis: entri.jenis,
		jumlahKartu: kartu.length,
		pasangan: kata.length,
		cocok: 0,
		skor: entri.skor,
		pesan: "Pilih dua kartu berurutan berdasarkan indeks, mulai dari nol.",
	};
}

/** Pilih satu kartu memori berdasarkan indeks. */
export function memoryPilih(db, jid, indeks) {
	const daftar = baca(db, jid);
	if (!daftar) return { status: "gagal", pesan: "Tidak ada sesi untuk jid ini." };
	const entri = sesiAktif(daftar, "memory");
	if (!entri) return { status: "gagal", pesan: "Tidak ada permainan memori yang aktif." };
	const pilihan = angka(indeks, -1, 0, entri.kartu.length - 1);
	if (pilihan < 0 || pilihan >= entri.kartu.length) {
		return { status: "gagal", id: entri.id, pesan: "Indeks kartu tidak valid." };
	}
	if (!Array.isArray(entri.dibuka)) entri.dibuka = [];
	if (!Array.isArray(entri.cocok)) entri.cocok = entri.kartu.map(() => false);
	if (entri.cocok[pilihan] || entri.dibuka.includes(pilihan)) {
		return { status: "gagal", id: entri.id, pesan: "Kartu ini sudah dibuka." };
	}
	entri.dibuka.push(pilihan);
	if (entri.dibuka.length === 1) {
		return {
			status: "dibuka",
			id: entri.id,
			indeks: pilihan,
			dibuka: entri.dibuka.slice(),
			pesan: "Pilih satu kartu lagi.",
		};
	}
	const [a, b] = entri.dibuka;
	entri.dibuka = [];
	entri.giliran = angka(entri.giliran) + 1;
	if (entri.kartu[a] === entri.kartu[b]) {
		entri.cocok[a] = true;
		entri.cocok[b] = true;
		entri.skor = angka(entri.skor) + 1;
		const tersisa = entri.cocok.filter((x) => !x).length;
		if (tersisa === 0) entri.status = "menang";
		return {
			status: "cocok",
			id: entri.id,
			indeks: [a, b],
			nilai: entri.kartu[a],
			cocok: entri.cocok.filter(Boolean).length,
			tersisa,
			skor: entri.skor,
			pesan: tersisa === 0 ? "Semua pasangan cocok. Permainan selesai." : "Pasangan cocok.",
		};
	}
	return {
		status: "tidakCocok",
		id: entri.id,
		indeks: [a, b],
		giliran: entri.giliran,
		skor: entri.skor,
		pesan: "Kedua kartu berbeda. Coba lagi.",
	};
}

/** Mulai sesi tebak kata dari huruf acak. */
export function tebakKataMulai(db, jid) {
	const daftar = ruang(db, jid);
	if (!daftar) return { status: "gagal", pesan: "State atau jid tidak valid." };
	const kata = pilih(KATA) || "kata";
	const huruf = acakan(kata.split(""));
	const entri = {
		id: idBaru(daftar, "A"),
		jenis: "tebakKata",
		status: "berjalan",
		jawaban: kata,
		acakan: huruf.join(""),
		percobaan: 0,
		percobaanMaks: 5,
		skor: 0,
		dibuatAt: Date.now(),
	};
	simpan(daftar, entri);
	return {
		status: "dimulai",
		id: entri.id,
		jenis: entri.jenis,
		acakan: entri.acakan,
		panjang: kata.length,
		percobaan: entri.percobaan,
		percobaanMaks: entri.percobaanMaks,
		pesan: "Susun huruf menjadi kata yang benar.",
	};
}

/** Jawab sesi tebak kata aktif. */
export function tebakKataJawab(db, jid, kata) {
	const daftar = baca(db, jid);
	if (!daftar) return { status: "gagal", pesan: "Tidak ada sesi untuk jid ini." };
	const entri = sesiAktif(daftar, "tebakKata");
	if (!entri) return { status: "gagal", pesan: "Tidak ada permainan tebak kata yang aktif." };
	const tebakan = normal(kata);
	if (!tebakan) return { status: "gagal", id: entri.id, pesan: "Jawaban tidak boleh kosong." };
	entri.percobaan = angka(entri.percobaan) + 1;
	if (tebakan === normal(entri.jawaban)) {
		entri.status = "menang";
		entri.skor = (entri.percobaanMaks - entri.percobaan + 1) * 10;
		return {
			status: "menang",
			id: entri.id,
			jenis: entri.jenis,
			jawaban: entri.jawaban,
			percobaan: entri.percobaan,
			skor: entri.skor,
			pesan: "Kata benar.",
		};
	}
	const sisa = Math.max(0, entri.percobaanMaks - entri.percobaan);
	if (sisa === 0) {
		entri.status = "kalah";
		return {
			status: "kalah",
			id: entri.id,
			jenis: entri.jenis,
			jawaban: entri.jawaban,
			percobaan: entri.percobaan,
			skor: entri.skor,
			pesan: "Percobaan habis.",
		};
	}
	return {
		status: "salah",
		id: entri.id,
		jenis: entri.jenis,
		percobaan: entri.percobaan,
		sisa,
		petunjuk: `Huruf pertama adalah ${String(entri.jawaban).slice(0, 1)}.`,
		pesan: "Belum benar, coba lagi.",
	};
}

/** Ringkasan skor arcade milik satu jid. */
export function arcadeSkor(db, jid) {
	const daftar = baca(db, jid);
	const id = kunciJid(jid);
	if (!daftar) return { status: "skor", jid: id, total: 0, sesi: 0, menang: 0, perJenis: {} };
	const perJenis = {};
	let total = 0;
	let menang = 0;
	for (const entri of daftar) {
		const jenis = teks(entri?.jenis, 30) || "lain";
		if (!objek(perJenis[jenis])) perJenis[jenis] = { sesi: 0, menang: 0, skor: 0 };
		perJenis[jenis].sesi += 1;
		if (entri.status === "menang") {
			menang += 1;
			perJenis[jenis].menang += 1;
		}
		const nilai = angka(entri.skor);
		total += nilai;
		perJenis[jenis].skor += nilai;
	}
	return { status: "skor", jid: id, total, sesi: daftar.length, menang, perJenis };
}
