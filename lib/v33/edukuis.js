// Kuis edukasi v33. Empat tema dengan soal dari dataset lokal yang sudah ada.
// Tidak ada taruhan atau hadiah nyata. State db.edukuisV33[jid] dibatasi dua puluh entri.
// Jawaban dan indeks jawaban tidak dikembalikan pada hasil awal.

import { SINONIM, ANTONIM } from "../data-v23/kata.js";
import { ambilDataset } from "../data-v23/indeks.js";
import { SEJARAH as SEJARAH_V5 } from "../data-v5.js";
import { GUNUNG } from "../data-gunung.js";
import { BUDAYA, DANAU_TAMBAHAN, SUNGAI_TAMBAHAN, PULAU_TAMBAHAN } from "../data-edukasi.js";

const BATAS = 20;
const BATAS_TEKS = 160;
const BATAS_JID = 160;
const BATAS_TEBAKAN = 10;
const MAKS_TEBAKAN = 3;
const SKOR_BENAR = 10;

function objek(nilai) {
	return nilai !== null && typeof nilai === "object" && !Array.isArray(nilai);
}

function teks(nilai, batas = BATAS_TEKS) {
	return String(nilai ?? "")
		.replace(/[\u0000-\u001f\u007f]/g, " ")
		.trim()
		.slice(0, batas);
}

function angka(nilai, bawaan = 0, minimum = 0, maximum = 1000000) {
	if (nilai === null || nilai === undefined || typeof nilai === "boolean") return bawaan;
	const n = Number(nilai);
	if (!Number.isFinite(n)) return bawaan;
	return Math.min(maximum, Math.max(minimum, Math.round(n)));
}

function kunciJid(jid) {
	if (typeof jid !== "string" && typeof jid !== "number") return "";
	return teks(jid, BATAS_JID).replace(/^@/, "");
}

function normal(nilai) {
	return String(nilai ?? "")
		.toLowerCase()
		.replace(/[^\p{L}\p{N}\s]/gu, "")
		.replace(/\s+/g, " ")
		.trim();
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

function aliasDaerah(nilai) {
	return String(nilai ?? "")
		.split(/\s*(?:\/|dan|,)\s*/i)
		.map((x) => x.trim())
		.filter(Boolean)
		.slice(0, 5);
}

function soalBahasa() {
	const pasangan = [
		...(Array.isArray(SINONIM) ? SINONIM : []).map((x) => ({ jenis: "Sinonim", pasangan: x })),
		...(Array.isArray(ANTONIM) ? ANTONIM : []).map((x) => ({ jenis: "Antonim", pasangan: x })),
	];
	return pasangan
		.map((item) => ({
			pertanyaan: `${item.jenis} kata ${teks(item.pasangan?.[0], 40)} adalah?`,
			jawaban: teks(item.pasangan?.[1], 60),
			alias: [],
		}))
		.filter((soal) => soal.jawaban)
		.slice(0, 120);
}

function soalSejarah() {
	const dariIndeks = (Array.isArray(ambilDataset("Sejarah")?.data) ? ambilDataset("Sejarah").data : [])
		.map((x) => ({ tanggal: teks(x?.[0], 60), peristiwa: teks(x?.[1], 100) }));
	const dariV5 = (Array.isArray(SEJARAH_V5) ? SEJARAH_V5 : [])
		.map((x) => ({ tanggal: teks(x?.tanggal, 60), peristiwa: teks(x?.info, 100) }));
	return [...dariIndeks, ...dariV5]
		.filter((soal) => soal.tanggal && soal.peristiwa)
		.map((soal) => ({
			pertanyaan: `Apa peristiwa yang terjadi pada ${soal.tanggal}?`,
			jawaban: soal.peristiwa,
			alias: [],
		}))
		.slice(0, 120);
}

function soalGeografi() {
	const dariGunung = (Array.isArray(GUNUNG) ? GUNUNG : [])
		.map((item) => ({ nama: teks(item?.nama, 60), daerah: teks(item?.provinsi, 80) }));
	const pasangan = [
		...(Array.isArray(DANAU_TAMBAHAN) ? DANAU_TAMBAHAN : []),
		...(Array.isArray(SUNGAI_TAMBAHAN) ? SUNGAI_TAMBAHAN : []),
		...(Array.isArray(PULAU_TAMBAHAN) ? PULAU_TAMBAHAN : []),
	].map((item) => ({ nama: teks(item?.[0], 60), daerah: teks(item?.[1], 80) }));
	return [...dariGunung, ...pasangan]
		.filter((soal) => soal.nama && soal.daerah)
		.map((soal) => ({
			pertanyaan: `Di daerah manakah ${soal.nama} berada?`,
			jawaban: soal.daerah,
			alias: aliasDaerah(soal.daerah),
		}))
		.slice(0, 120);
}

function soalBudaya() {
	return (Array.isArray(BUDAYA) ? BUDAYA : [])
		.map((item) => ({
			pertanyaan: `Dari daerah manakah ${teks(item?.[0], 60)} berasal?`,
			jawaban: teks(item?.[2], 80),
			alias: aliasDaerah(item?.[2]),
		}))
		.filter((soal) => soal.jawaban)
		.slice(0, 120);
}

const TEMA = {
	bahasa: soalBahasa(),
	sejarah: soalSejarah(),
	geografi: soalGeografi(),
	budaya: soalBudaya(),
};

function ruang(db, jid) {
	const kunci = kunciJid(jid);
	if (!kunci || !objek(db)) return null;
	if (!objek(db.edukuisV33)) db.edukuisV33 = {};
	if (!Array.isArray(db.edukuisV33[kunci])) db.edukuisV33[kunci] = [];
	const daftar = db.edukuisV33[kunci];
	if (daftar.length > BATAS) daftar.splice(0, daftar.length - BATAS);
	return daftar;
}

function baca(db, jid) {
	const kunci = kunciJid(jid);
	if (!kunci || !objek(db) || !objek(db.edukuisV33)) return null;
	return Array.isArray(db.edukuisV33[kunci]) ? db.edukuisV33[kunci] : null;
}

function simpan(daftar, entri) {
	daftar.push(entri);
	if (daftar.length > BATAS) daftar.splice(0, daftar.length - BATAS);
	return entri;
}

function idBaru(daftar) {
	let terbesar = 0;
	for (const entri of daftar) {
		const cocok = /^E(\d+)$/.exec(String(entri?.id ?? ""));
		if (cocok) terbesar = Math.max(terbesar, Number(cocok[1]));
	}
	return `E${String(terbesar + 1).padStart(3, "0")}`;
}

function buatPilihan(soal, daftar) {
	const kunci = normal(soal.jawaban);
	const lain = acakan(daftar.filter((x) => normal(x.jawaban) !== kunci))
		.map((x) => teks(x.jawaban, 100))
		.filter((x) => x && normal(x) !== kunci);
	const pilihan = [teks(soal.jawaban, 100)];
	for (const nilai of lain) {
		if (pilihan.length >= 4) break;
		if (!pilihan.some((x) => normal(x) === normal(nilai))) pilihan.push(nilai);
	}
	while (pilihan.length < 4) pilihan.push(`Jawaban ${pilihan.length + 1}`);
	const acakPilihan = acakan(pilihan);
	return { pilihan: acakPilihan, benar: acakPilihan.findIndex((x) => normal(x) === kunci) };
}

function sesiAktif(daftar) {
	return daftar.slice().reverse().find((entri) => entri.status === "berjalan") || null;
}

function cocokJawaban(jawaban, entri) {
	const tebakan = normal(jawaban);
	if (!tebakan) return false;
	const kunci = [entri.jawaban, ...(Array.isArray(entri.alias) ? entri.alias : [])]
		.map(normal)
		.filter(Boolean);
	if (kunci.includes(tebakan)) return true;
	const indeks = Number(jawaban);
	if (Number.isInteger(indeks) && indeks >= 1 && indeks <= entri.pilihan.length) {
		return indeks - 1 === angka(entri.benar, -1);
	}
	const huruf = /^([a-d])$/i.exec(teks(jawaban, 4))?.[1]?.toLowerCase();
	if (huruf) return huruf.charCodeAt(0) - 97 === angka(entri.benar, -1);
	return false;
}

/** Mulai kuis untuk tema tertentu. */
export function edukuisMulai(db, jid, tema) {
	const kunciTema = teks(tema, 30).toLowerCase();
	if (!Object.hasOwn(TEMA, kunciTema)) {
		return { status: "gagal", pesan: "Tema tidak dikenal. Pilih bahasa, sejarah, geografi, atau budaya." };
	}
	const daftar = ruang(db, jid);
	if (!daftar) return { status: "gagal", pesan: "State atau jid tidak valid." };
	const sumber = TEMA[kunciTema].filter((x) => objek(x) && x.jawaban);
	const soal = pilih(sumber);
	if (!soal) return { status: "gagal", pesan: "Dataset untuk tema ini tidak tersedia." };
	const { pilihan, benar } = buatPilihan(soal, sumber);
	const entri = {
		id: idBaru(daftar),
		jenis: "edukuis",
		tema: kunciTema,
		status: "berjalan",
		pertanyaan: soal.pertanyaan,
		jawaban: soal.jawaban,
		alias: Array.isArray(soal.alias) ? soal.alias.slice(0, 5) : [],
		pilihan,
		benar,
		tebakan: [],
		skor: 0,
		dibuatAt: Date.now(),
	};
	simpan(daftar, entri);
	return {
		status: "soal",
		id: entri.id,
		tema: kunciTema,
		pertanyaan: entri.pertanyaan,
		pilihan: entri.pilihan.slice(),
		pesan: "Jawab dengan teks atau nomor pilihan, satu sampai empat.",
	};
}

/** Jawab kuis aktif untuk satu jid. */
export function edukuisJawab(db, jid, jawaban) {
	const daftar = baca(db, jid);
	if (!daftar) return { status: "gagal", pesan: "Tidak ada sesi untuk jid ini." };
	const entri = sesiAktif(daftar);
	if (!entri) return { status: "gagal", pesan: "Tidak ada kuis yang aktif." };
	if (!normal(jawaban)) return { status: "gagal", id: entri.id, pesan: "Jawaban tidak boleh kosong." };
	if (!Array.isArray(entri.tebakan)) entri.tebakan = [];
	entri.tebakan.push(teks(jawaban, 100));
	if (entri.tebakan.length > BATAS_TEBAKAN) entri.tebakan.shift();
	if (cocokJawaban(jawaban, entri)) {
		entri.status = "benar";
		entri.skor = SKOR_BENAR;
		return {
			status: "benar",
			id: entri.id,
			tema: entri.tema,
			jawaban: entri.jawaban,
			skor: entri.skor,
			pesan: "Jawaban benar.",
		};
	}
	const sisa = Math.max(0, MAKS_TEBAKAN - entri.tebakan.length);
	if (sisa === 0) {
		entri.status = "kalah";
		return {
			status: "kalah",
			id: entri.id,
			tema: entri.tema,
			jawaban: entri.jawaban,
			skor: entri.skor,
			pesan: "Percobaan habis.",
		};
	}
	return {
		status: "salah",
		id: entri.id,
		tema: entri.tema,
		sisa,
		pesan: "Belum benar, coba lagi.",
	};
}

/** Mulai kuis tema bahasa. */
export function edukuisBahasa(db, jid) {
	return edukuisMulai(db, jid, "bahasa");
}

/** Mulai kuis tema sejarah. */
export function edukuisSejarah(db, jid) {
	return edukuisMulai(db, jid, "sejarah");
}

/** Mulai kuis tema geografi. */
export function edukuisGeografi(db, jid) {
	return edukuisMulai(db, jid, "geografi");
}

/** Mulai kuis tema budaya. */
export function edukuisBudaya(db, jid) {
	return edukuisMulai(db, jid, "budaya");
}

/** Ringkasan skor kuis edukasi milik satu jid. */
export function edukuisSkor(db, jid) {
	const daftar = baca(db, jid);
	const id = kunciJid(jid);
	const perTema = { bahasa: 0, sejarah: 0, geografi: 0, budaya: 0 };
	if (!daftar) return { status: "skor", jid: id, total: 0, benar: 0, kalah: 0, sesi: 0, perTema };
	let total = 0;
	let benar = 0;
	let kalah = 0;
	for (const entri of daftar) {
		const tema = Object.hasOwn(perTema, entri?.tema) ? entri.tema : null;
		const nilai = angka(entri?.skor);
		total += nilai;
		if (entri?.status === "benar") benar += 1;
		if (entri?.status === "kalah") kalah += 1;
		if (tema) perTema[tema] += nilai;
	}
	return { status: "skor", jid: id, total, benar, kalah, sesi: daftar.length, perTema };
}

/** Papan peringkat kuis edukasi berdasarkan skor yang terkumpul. */
export function edukuisPapan(db) {
	if (!objek(db) || !objek(db.edukuisV33)) return [];
	return Object.entries(db.edukuisV33)
		.map(([jid, daftar]) => {
			let skor = 0;
			let benar = 0;
			if (Array.isArray(daftar)) {
				for (const entri of daftar) {
					skor += angka(entri?.skor);
					if (entri?.status === "benar") benar += 1;
				}
			}
			return { jid, skor, benar };
		})
		.filter((x) => x.skor > 0)
		.sort((a, b) => b.skor - a.skor || a.jid.localeCompare(b.jid))
		.slice(0, 10);
}
