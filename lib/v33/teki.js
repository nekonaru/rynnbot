// Teka-teki v33. Semua soal berasal dari dataset lokal yang sudah ada.
// Tidak ada taruhan. Hadiah hanya berupa poin kosmetik lewat tambahPoin.
// State db.tekiV33[jid] dibatasi dua puluh entri dan jawaban tidak dikembalikan saat mulai.

import { PERIBAHASA } from "../data-peribahasa.js";
import { TOKOH } from "../data-v5.js";
import { GUNUNG } from "../data-gunung.js";
import { KULINER } from "../data-indonesia.js";
import { tambahPoin } from "../v15/poin.js";

const BATAS = 20;
const BATAS_TEKS = 160;
const BATAS_JID = 160;
const BATAS_TEBAKAN = 10;
const HADIAH_POIN = 10;
const MAKS_TEBAKAN = 3;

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

function ruang(db, jid) {
	const kunci = kunciJid(jid);
	if (!kunci || !objek(db)) return null;
	if (!objek(db.tekiV33)) db.tekiV33 = {};
	if (!Array.isArray(db.tekiV33[kunci])) db.tekiV33[kunci] = [];
	const daftar = db.tekiV33[kunci];
	if (daftar.length > BATAS) daftar.splice(0, daftar.length - BATAS);
	return daftar;
}

function baca(db, jid) {
	const kunci = kunciJid(jid);
	if (!kunci || !objek(db) || !objek(db.tekiV33)) return null;
	return Array.isArray(db.tekiV33[kunci]) ? db.tekiV33[kunci] : null;
}

function simpan(daftar, entri) {
	daftar.push(entri);
	if (daftar.length > BATAS) daftar.splice(0, daftar.length - BATAS);
	return entri;
}

function idBaru(daftar) {
	let terbesar = 0;
	for (const entri of daftar) {
		const cocok = /^T(\d+)$/.exec(String(entri?.id ?? ""));
		if (cocok) terbesar = Math.max(terbesar, Number(cocok[1]));
	}
	return `T${String(terbesar + 1).padStart(3, "0")}`;
}

function soalPeribahasa() {
	return (Array.isArray(PERIBAHASA) ? PERIBAHASA : [])
		.map((item) => ({
			pertanyaan: `Peribahasa apa yang maknanya ${teks(item?.makna, 120)}?`,
			jawaban: teks(item?.pepatah, 80),
			alias: [],
		}))
		.filter((soal) => soal.jawaban && soal.pertanyaan.length > 20)
		.slice(0, 120);
}

function soalTokoh() {
	return (Array.isArray(TOKOH) ? TOKOH : [])
		.map((item) => ({
			pertanyaan: `Siapa tokoh dengan peran ${teks(item?.peran, 100)}?`,
			jawaban: teks(item?.nama, 60),
			alias: [],
		}))
		.filter((soal) => soal.jawaban && soal.pertanyaan.length > 20)
		.slice(0, 120);
}

function soalGunung() {
	return (Array.isArray(GUNUNG) ? GUNUNG : [])
		.map((item) => {
			const nama = teks(item?.nama, 60);
			const provinsi = teks(item?.provinsi, 80);
			return {
				pertanyaan: `Di provinsi manakah ${nama} berada?`,
				jawaban: provinsi,
				alias: provinsi.split("/").map((x) => x.trim()).filter(Boolean),
			};
		})
		.filter((soal) => soal.jawaban && soal.pertanyaan.length > 20)
		.slice(0, 120);
}

function soalKuliner() {
	return Object.entries(objek(KULINER) ? KULINER : {})
		.map(([kunci, isi]) => {
			const baris = String(isi ?? "");
			const judul = teks(baris.split("\n")[0].replace(/^\*+|\*+$/g, ""), 60);
			const asal = teks(/Asal:\s*([^\n]+)/i.exec(baris)?.[1], 100);
			if (!judul || !asal || /^lihat entri/i.test(judul)) return null;
			return {
				pertanyaan: `Apa nama kuliner khas ${asal.replace(/\.$/, "")}?`,
				jawaban: judul,
				alias: [teks(kunci, 60)],
			};
		})
		.filter(Boolean)
		.slice(0, 120);
}

const DATA_PERIBAHASA = soalPeribahasa();
const DATA_TOKOH = soalTokoh();
const DATA_GUNUNG = soalGunung();
const DATA_KULINER = soalKuliner();
const SEMUA = [...DATA_PERIBAHASA, ...DATA_TOKOH, ...DATA_GUNUNG, ...DATA_KULINER];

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

function buatSesi(daftar, jenis, soal, sumber) {
	const { pilihan, benar } = buatPilihan(soal, sumber.length >= 4 ? sumber : SEMUA);
	const entri = {
		id: idBaru(daftar),
		jenis,
		status: "berjalan",
		pertanyaan: soal.pertanyaan,
		jawaban: soal.jawaban,
		alias: Array.isArray(soal.alias) ? soal.alias.slice(0, 5) : [],
		pilihan,
		benar,
		tebakan: [],
		skor: 0,
		hadiah: false,
		dibuatAt: Date.now(),
	};
	simpan(daftar, entri);
	return {
		status: "soal",
		id: entri.id,
		jenis,
		pertanyaan: entri.pertanyaan,
		pilihan: entri.pilihan.slice(),
		pesan: "Jawab dengan teks atau nomor pilihan, satu sampai empat.",
	};
}

function mulai(db, jid, jenis, sumber) {
	const daftar = ruang(db, jid);
	if (!daftar) return { status: "gagal", pesan: "State atau jid tidak valid." };
	const sumberValid = sumber.filter((x) => objek(x) && x.jawaban);
	const soal = pilih(sumberValid);
	if (!soal) return { status: "gagal", pesan: "Dataset untuk teka-teki ini tidak tersedia." };
	return buatSesi(daftar, jenis, soal, sumberValid);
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

/** Teka-teki umum dari seluruh dataset lokal. */
export function tekiTebakan(db, jid) {
	return mulai(db, jid, "tebakan", SEMUA);
}

/** Teka-teki peribahasa dari dataset peribahasa. */
export function tekiPeribahasa(db, jid) {
	return mulai(db, jid, "peribahasa", DATA_PERIBAHASA);
}

/** Teka-teki tokoh dari dataset tokoh. */
export function tekiTokoh(db, jid) {
	return mulai(db, jid, "tokoh", DATA_TOKOH);
}

/** Teka-teki gunung dari dataset gunung. */
export function tekiGunung(db, jid) {
	return mulai(db, jid, "gunung", DATA_GUNUNG);
}

/** Teka-teki kuliner dari dataset kuliner. */
export function tekiKuliner(db, jid) {
	return mulai(db, jid, "kuliner", DATA_KULINER);
}

/** Jawab sesi teka-teki aktif untuk satu jid. */
export function tekiJawab(db, jid, jawaban) {
	const daftar = baca(db, jid);
	if (!daftar) return { status: "gagal", pesan: "Tidak ada sesi untuk jid ini." };
	const entri = sesiAktif(daftar);
	if (!entri) return { status: "gagal", pesan: "Tidak ada teka-teki yang aktif." };
	if (!normal(jawaban)) return { status: "gagal", id: entri.id, pesan: "Jawaban tidak boleh kosong." };
	if (!Array.isArray(entri.tebakan)) entri.tebakan = [];
	entri.tebakan.push(teks(jawaban, 100));
	if (entri.tebakan.length > BATAS_TEBAKAN) entri.tebakan.shift();
	if (cocokJawaban(jawaban, entri)) {
		entri.status = "benar";
		entri.skor = 10;
		return {
			status: "benar",
			id: entri.id,
			jenis: entri.jenis,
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
			jenis: entri.jenis,
			jawaban: entri.jawaban,
			skor: entri.skor,
			pesan: "Percobaan habis.",
		};
	}
	return {
		status: "salah",
		id: entri.id,
		jenis: entri.jenis,
		sisa,
		pesan: "Belum benar, coba lagi.",
	};
}

/** Papan peringkat teka-teki berdasarkan skor yang terkumpul. */
export function tekiPapan(db) {
	if (!objek(db) || !objek(db.tekiV33)) return [];
	return Object.entries(db.tekiV33)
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

/** Beri hadiah poin sekali untuk sesi teka-teki yang berhasil. */
export function tekiHadiah(db, jid) {
	const daftar = baca(db, jid);
	const kunci = kunciJid(jid);
	if (!daftar || !kunci || !objek(db)) return null;
	const entri = daftar.slice().reverse().find((x) => x?.status === "benar" && x.hadiah === false);
	if (!entri) return null;
	if (!objek(db.users)) db.users = {};
	if (!objek(db.users[kunci])) db.users[kunci] = {};
	const hasil = tambahPoin(db.users[kunci], HADIAH_POIN, "teka-teki v33");
	if (hasil === null) return null;
	entri.hadiah = true;
	return hasil;
}
