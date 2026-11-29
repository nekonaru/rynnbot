// Game v28. Werewolf, tic tac toe, tebak jawaban, dan MBTI memakai state lokal yang berbatas.
// Modul murni: tidak ada jaringan, tidak ada penulisan berkas, tidak ada efek samping saat import.
// State: db.werewolfV28[chat], db.tictactoeV28[chat], db.tebakSkorV28[jid], dan mbtiV28.

import { MBTI_PERTANYAAN, MBTI_TIPES, hitungMBTI } from "../mbti.js";
import { bersihkanJawaban, cocokJawaban } from "../game-jawaban.js";

const BATAS = 20;
const BATAS_TEKS = 120;
const BATAS_JID = 80;
const BATAS_SKOR = 1000000;
const KOMBINASI = [
	[0, 1, 2],
	[3, 4, 5],
	[6, 7, 8],
	[0, 3, 6],
	[1, 4, 7],
	[2, 5, 8],
	[0, 4, 8],
	[2, 4, 6],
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

function tambah(nilai, langkah) {
	return angkaAman(Number(nilai) + langkah, 0, 0, BATAS_SKOR);
}

function waktuAman(nilai) {
	const n = Number(nilai);
	return Number.isSafeInteger(n) && n > 0 && n < 4102444800000 ? n : 0;
}

function idBaru(awalan) {
	return `${awalan}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`.slice(0, 24);
}

function potong(daftar) {
	return daftar.slice(-BATAS);
}

function batasiPeta(peta) {
	const kunci = Object.keys(peta);
	while (kunci.length > BATAS) delete peta[kunci.shift()];
}

function ruang(db, field, kunci, buat) {
	if (!objekValid(db)) return null;
	const id = teksAman(kunci, BATAS_JID);
	if (!id) return null;
	if (buat && (!objekValid(db[field]) || Array.isArray(db[field]))) db[field] = {};
	if (!objekValid(db[field]) || Array.isArray(db[field])) return buat ? null : [];
	return db[field];
}

function jumlahSuara(suara) {
	return Object.values(suara).reduce((total, daftar) => total + (Array.isArray(daftar) ? daftar.length : 0), 0);
}

function selPapan(papan) {
	return papan.map((isi) => {
		const tanda = teksAman(isi, 2).toUpperCase();
		return tanda === "X" || tanda === "O" ? tanda : ".";
	});
}

function tandaPemain(pemain) {
	const s = teksAman(pemain, 20).toLowerCase();
	if (s === "x" || s === "1" || s.startsWith("x")) return "X";
	if (s === "o" || s === "0" || s === "2" || s.startsWith("o")) return "O";
	return null;
}

export function tictactoeTanda(sesi, jid) {
	if (!objekValid(sesi) || !objekValid(sesi.pemain)) return null;
	const id = teksAman(jid, BATAS_JID);
	if (!id) return null;
	if (teksAman(sesi.pemain.X, BATAS_JID) === id) return "X";
	if (teksAman(sesi.pemain.O, BATAS_JID) === id) return "O";
	return null;
}

export function daftarGame() {
	return [
		{ id: "werewolf", nama: "Werewolf", kunci: "werewolfV28", minimum: 1, maksimum: BATAS },
		{ id: "tictactoe", nama: "Tic Tac Toe", kunci: "tictactoeV28", minimum: 2, maksimum: 2 },
		{ id: "tebak", nama: "Tebak Jawaban", kunci: "tebakSkorV28", minimum: 1, maksimum: BATAS },
		{ id: "mbti", nama: "Tes MBTI", kunci: "mbtiV28", minimum: 1, maksimum: BATAS },
	];
}

export function werewolfMulai(db, chat, pemain) {
	const peta = ruang(db, "werewolfV28", chat, true);
	if (!peta) return null;
	const id = teksAman(chat, BATAS_JID);
	if (objekValid(peta[id])) {
		const lama = peta[id];
		const status = teksAman(lama.status, 30).toLowerCase();
		if (status !== "selesai" && status !== "selesai-vote" && status !== "selesai-voting") return lama;
		delete peta[id];
	}
	const daftar = (Array.isArray(pemain) ? pemain : []).map((orang) => teksAman(orang, BATAS_JID)).filter(Boolean);
	if (!daftar.length) return null;
	const sesi = {
		id: idBaru("ww"),
		chat: id,
		pemain: [...new Set(daftar)].slice(0, BATAS),
		fase: "malam",
		hari: 1,
		giliran: 0,
		suara: {},
		at: Date.now(),
	};
	peta[id] = sesi;
	batasiPeta(peta);
	return sesi;
}

export function werewolfPemain(sesi) {
	if (!objekValid(sesi) || !Array.isArray(sesi.pemain)) return [];
	return sesi.pemain.slice(0, BATAS).map((orang) => teksAman(orang, BATAS_JID)).filter(Boolean);
}

export function werewolfGiliran(sesi) {
	if (!objekValid(sesi)) return null;
	const daftar = werewolfPemain(sesi);
	if (!daftar.length) return null;
	const indeks = angkaAman(sesi.giliran, 0, 0, daftar.length - 1);
	return {
		sesi: teksAman(sesi.id, 24),
		fase: teksAman(sesi.fase, 20) || "malam",
		hari: angkaAman(sesi.hari, 1, 1, BATAS),
		urut: indeks + 1,
		pemain: daftar[indeks],
		jumlah: daftar.length,
	};
}

export function werewolfSuara(sesi, voter, target) {
	if (!objekValid(sesi)) return null;
	const daftar = werewolfPemain(sesi);
	const v = teksAman(voter, BATAS_JID);
	const t = teksAman(target, BATAS_JID);
	if (!daftar.includes(v) || !daftar.includes(t)) return null;
	if (!objekValid(sesi.suara)) sesi.suara = {};
	const sudah = Object.values(sesi.suara).some((daftarSuara) => Array.isArray(daftarSuara) && daftarSuara.includes(v));
	if (sudah) return { status: "sudah", voter: v, target: t, total: jumlahSuara(sesi.suara) };
	if (!Array.isArray(sesi.suara[t])) sesi.suara[t] = [];
	sesi.suara[t].push(v);
	sesi.suara[t] = potong(sesi.suara[t]);
	batasiPeta(sesi.suara);
	sesi.giliran = (angkaAman(sesi.giliran, 0, 0, daftar.length) + 1) % daftar.length;
	return {
		status: "tercatat",
		voter: v,
		target: t,
		suaraTarget: sesi.suara[t].length,
		total: jumlahSuara(sesi.suara),
		giliran: werewolfGiliran(sesi),
	};
}

export function werewolfHasil(sesi) {
	if (!objekValid(sesi)) return null;
	const suara = objekValid(sesi.suara) ? sesi.suara : {};
	const hitung = {};
	for (const [target, daftar] of Object.entries(suara)) {
		const jumlah = Array.isArray(daftar) ? daftar.length : 0;
		if (jumlah > 0) hitung[teksAman(target, BATAS_JID)] = jumlah;
	}
	const tertinggi = Math.max(0, ...Object.values(hitung));
	const pemenang = tertinggi > 0 ? Object.keys(hitung).filter((target) => hitung[target] === tertinggi) : [];
	return {
		sesi: teksAman(sesi.id, 24),
		suara: hitung,
		total: Object.values(hitung).reduce((a, b) => a + b, 0),
		tertinggi,
		pemenang,
		seri: pemenang.length > 1,
		status: pemenang.length ? "selesai-vote" : "belum-ada-suara",
	};
}

export function tictactoeBuat(db, chat, a, b) {
	const peta = ruang(db, "tictactoeV28", chat, true);
	if (!peta) return null;
	const id = teksAman(chat, BATAS_JID);
	const x = teksAman(a, BATAS_JID);
	const o = teksAman(b, BATAS_JID);
	if (!x || !o || x === o) return null;
	if (objekValid(peta[id]) && Array.isArray(peta[id].papan)) return peta[id].papan;
	const papan = Array(9).fill("");
	peta[id] = {
		id: idBaru("tt"),
		chat: id,
		papan,
		pemain: { X: x, O: o },
		giliran: "X",
		at: Date.now(),
	};
	batasiPeta(peta);
	return papan;
}

export function tictactoeLangkah(papan, pemain, pos) {
	if (!Array.isArray(papan) || papan.length !== 9) return null;
	const tanda = tandaPemain(pemain);
	if (!tanda) return null;
	const mentah = Number(pos);
	if (!Number.isFinite(mentah) || !Number.isInteger(mentah) || mentah < 1 || mentah > 9) {
		return { status: "ditolak", alasan: "posisi tidak valid", papan: [...papan] };
	}
	const p = mentah;
	const indeks = p - 1;
	if (selPapan(papan)[indeks] !== ".") {
		return { status: "ditolak", alasan: "posisi terisi", papan: [...papan] };
	}
	const isi = selPapan(papan);
	const giliran = isi.filter((s) => s === "X").length === isi.filter((s) => s === "O").length ? "X" : "O";
	if (tanda !== giliran) {
		return { status: "ditolak", alasan: "bukan giliran", papan: [...papan], giliran };
	}
	papan[indeks] = tanda;
	return { status: "ok", posisi: p, pemain: tanda, papan: [...papan], hasil: tictactoeHasil(papan) };
}

export function tictactoePapan(papan) {
	if (!Array.isArray(papan) || papan.length !== 9) return null;
	const isi = selPapan(papan);
	return [0, 3, 6].map((baris) => isi.slice(baris, baris + 3).join(" | ")).join("\n");
}

export function tictactoeHasil(papan) {
	if (!Array.isArray(papan) || papan.length !== 9) return null;
	const isi = selPapan(papan);
	let pemenang = null;
	for (const [a, b, c] of KOMBINASI) {
		if (isi[a] !== "." && isi[a] === isi[b] && isi[a] === isi[c]) {
			pemenang = isi[a];
			break;
		}
	}
	const penuh = isi.every((s) => s !== ".");
	return {
		status: pemenang ? "menang" : penuh ? "seri" : "berlangsung",
		pemenang,
		penuh,
		langkah: isi.filter((s) => s !== ".").length,
	};
}

export function tebakJawab(db, jid, jawaban) {
	const peta = ruang(db, "tebakSkorV28", jid, true);
	if (!peta) return null;
	const id = teksAman(jid, BATAS_JID);
	const tebakan = bersihkanJawaban(jawaban);
	if (!tebakan) return null;
	if (!objekValid(peta[id])) {
		const entri = {
			id: idBaru("tb"),
			jid: id,
			kunci: tebakan,
			skor: 0,
			benar: 0,
			salah: 0,
			riwayat: [],
			at: Date.now(),
		};
		peta[id] = entri;
		batasiPeta(peta);
		return { status: "kunci-disimpan", jid: id, skor: 0, benar: 0, salah: 0, percobaan: 0, kunci: entri.kunci };
	}
	const entri = peta[id];
	const kunci = bersihkanJawaban(entri.kunci);
	const cocok = kunci ? cocokJawaban(tebakan, kunci) : false;
	if (cocok) {
		entri.skor = tambah(entri.skor, 1);
		entri.benar = tambah(entri.benar, 1);
	} else {
		entri.salah = tambah(entri.salah, 1);
	}
	if (!Array.isArray(entri.riwayat)) entri.riwayat = [];
	entri.riwayat.push({ tebakan, cocok, at: Date.now() });
	entri.riwayat = potong(entri.riwayat);
	return {
		status: cocok ? "benar" : "salah",
		jid: id,
		tebakan,
		cocok,
		skor: angkaAman(entri.skor, 0, 0, BATAS_SKOR),
		benar: angkaAman(entri.benar, 0, 0, BATAS_SKOR),
		salah: angkaAman(entri.salah, 0, 0, BATAS_SKOR),
		percobaan: entri.riwayat.length,
	};
}

export function tebakSkor(db, jid) {
	const peta = ruang(db, "tebakSkorV28", jid, false);
	if (!peta) return null;
	const id = teksAman(jid, BATAS_JID);
	const entri = peta[id];
	if (!objekValid(entri)) return null;
	const riwayat = Array.isArray(entri.riwayat)
		? potong(entri.riwayat).filter(objekValid).map((item) => ({
			tebakan: teksAman(item.tebakan, BATAS_TEKS),
			cocok: Boolean(item.cocok),
			at: waktuAman(item.at),
		}))
		: [];
	return {
		jid: id,
		skor: angkaAman(entri.skor, 0, 0, BATAS_SKOR),
		benar: angkaAman(entri.benar, 0, 0, BATAS_SKOR),
		salah: angkaAman(entri.salah, 0, 0, BATAS_SKOR),
		percobaan: riwayat.length,
		riwayat,
		at: waktuAman(entri.at),
	};
}

export function mbtiUji(u, jawaban) {
	if (!objekValid(u)) return null;
	const daftar = Array.isArray(jawaban) ? jawaban.slice(0, MBTI_PERTANYAAN.length) : [];
	if (!daftar.length) return null;
	const kode = [];
	for (let i = 0; i < MBTI_PERTANYAAN.length; i++) {
		const pertanyaan = MBTI_PERTANYAAN[i];
		const jawab = daftar[i];
		let pilihan = null;
		if (Number.isInteger(jawab)) {
			if (jawab === 0) pilihan = pertanyaan.a;
			else if (jawab === 1) pilihan = pertanyaan.b;
		} else {
			const s = teksAman(jawab, 20).toLowerCase();
			if (s === "a" || s === "1") pilihan = pertanyaan.a;
			else if (s === "b" || s === "2") pilihan = pertanyaan.b;
			else if (s === pertanyaan.a[1].toLowerCase()) pilihan = pertanyaan.a;
			else if (s === pertanyaan.b[1].toLowerCase()) pilihan = pertanyaan.b;
		}
		if (pilihan && pilihan[1]) kode.push(pilihan[1]);
	}
	if (!kode.length) return null;
	const tipe = hitungMBTI(kode);
	const skor = {};
	for (const huruf of kode) skor[huruf] = angkaAman((skor[huruf] || 0) + 1, 0, 0, MBTI_PERTANYAAN.length);
	const entri = { id: idBaru("mb"), tipe, skor, jawaban: kode.slice(), at: Date.now() };
	if (!objekValid(u.mbtiV28)) u.mbtiV28 = { riwayat: [], terakhir: null };
	if (!Array.isArray(u.mbtiV28.riwayat)) u.mbtiV28.riwayat = [];
	u.mbtiV28.riwayat.push(entri);
	u.mbtiV28.riwayat = potong(u.mbtiV28.riwayat);
	u.mbtiV28.terakhir = entri.id;
	return {
		id: entri.id,
		tipe,
		skor,
		jawaban: entri.jawaban,
		jumlah: u.mbtiV28.riwayat.length,
		deskripsi: MBTI_TIPES[tipe] || "",
	};
}

export function mbtiHasil(u) {
	if (!objekValid(u) || !objekValid(u.mbtiV28)) return null;
	const riwayat = Array.isArray(u.mbtiV28.riwayat) ? potong(u.mbtiV28.riwayat).filter(objekValid) : [];
	if (!riwayat.length) return null;
	const entri = riwayat[riwayat.length - 1];
	const tipe = teksAman(entri.tipe, 4).toUpperCase();
	return {
		id: teksAman(entri.id, 24),
		tipe,
		deskripsi: MBTI_TIPES[tipe] || "",
		skor: objekValid(entri.skor) ? { ...entri.skor } : {},
		jawaban: Array.isArray(entri.jawaban) ? entri.jawaban.slice(0, MBTI_PERTANYAAN.length) : [],
		jumlah: riwayat.length,
		at: waktuAman(entri.at),
	};
}

export function mbtiPapan(db) {
	if (!objekValid(db)) return [];
	const hasil = [];
	const langsung = objekValid(db.mbtiV28) && Array.isArray(db.mbtiV28.riwayat) ? db.mbtiV28.riwayat : [];
	for (const entri of langsung.slice(0, BATAS).filter(objekValid)) {
		hasil.push({
			id: teksAman(entri.id, 24),
			tipe: teksAman(entri.tipe, 4).toUpperCase(),
			skor: objekValid(entri.skor) ? { ...entri.skor } : {},
			at: waktuAman(entri.at),
		});
	}
	for (const [jid, u] of Object.entries(db.users || {})) {
		if (!objekValid(u?.mbtiV28)) continue;
		const riwayat = Array.isArray(u.mbtiV28.riwayat) ? u.mbtiV28.riwayat : [];
		const entri = riwayat[riwayat.length - 1];
		if (!objekValid(entri)) continue;
		hasil.push({
			jid: teksAman(jid, BATAS_JID),
			id: teksAman(entri.id, 24),
			tipe: teksAman(entri.tipe, 4).toUpperCase(),
			skor: objekValid(entri.skor) ? { ...entri.skor } : {},
			at: waktuAman(entri.at),
		});
	}
	return hasil.slice(0, BATAS);
}
