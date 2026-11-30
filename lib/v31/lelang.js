// Lelang, iuran, dan koperasi simulasi v31. Modul murni tanpa jaringan atau berkas.
// Semua perubahan saldo memakai ubahSaldo dari lib/transaksi.js.
// State db.lelangV31 dan db.iuranV31 dibatasi dua puluh entri.

import { ubahSaldo } from "../transaksi.js";

const BATAS = 20;
const PANJANG_CHAT = 120;
const PANJANG_JID = 120;
const PANJANG_BARANG = 60;
const PANJANG_TEKS = 120;
const WAKTU_MAKS = 1000000000000000;

const IURAN = [
	{ jenis: "wajib", nama: "Iuran Wajib", keterangan: "Dibayar sesuai kemampuan." },
	{ jenis: "sukarela", nama: "Iuran Sukarela", keterangan: "Dibayar tanpa paksaan." },
	{ jenis: "koperasi", nama: "Iuran Koperasi", keterangan: "Dicetat sebagai simpanan." },
];

function objekValid(nilai) {
	return nilai !== null && typeof nilai === "object" && !Array.isArray(nilai);
}

function teksBersih(nilai, batas = PANJANG_TEKS) {
	return String(nilai ?? "")
		.replace(/[\u0000-\u001f\u007f]/g, " ")
		.trim()
		.slice(0, batas);
}

function angkaBulat(nilai) {
	if (nilai === null || nilai === undefined || typeof nilai === "boolean") return null;
	const n = Number(nilai);
	return Number.isSafeInteger(n) ? n : null;
}

function angkaWaktu(nilai) {
	const n = angkaBulat(nilai);
	return n !== null && n >= 0 && n <= WAKTU_MAKS ? n : 0;
}

function salin(entri) {
	if (!objekValid(entri)) return null;
	const hasil = {};
	for (const [kunci, nilai] of Object.entries(entri)) {
		if (typeof nilai === "string") hasil[kunci] = nilai.slice(0, PANJANG_TEKS);
		else if (typeof nilai === "number") hasil[kunci] = Number.isFinite(nilai) ? nilai : 0;
		else if (typeof nilai === "boolean" || nilai === null) hasil[kunci] = nilai;
	}
	return hasil;
}

function idBaru(list, awalan) {
	let terbesar = 0;
	for (const entri of list) {
		const cocok = /^([A-Z])(\d+)$/.exec(String(entri?.id ?? ""));
		if (cocok && cocok[1] === awalan) terbesar = Math.max(terbesar, Number(cocok[2]));
	}
	return `${awalan}${String(terbesar + 1).padStart(3, "0")}`;
}

function salinLelang(entri) {
	if (!objekValid(entri)) return null;
	const tawaran = Array.isArray(entri.tawaran)
		? entri.tawaran.slice(-BATAS).map(salin).filter(Boolean)
		: [];
	return {
		id: teksBersih(entri.id, 16).toUpperCase(),
		chat: teksBersih(entri.chat, PANJANG_CHAT),
		barang: teksBersih(entri.barang, PANJANG_BARANG),
		penjual: teksBersih(entri.penjual, PANJANG_JID),
		tawaran,
		tutup: Boolean(entri.tutup),
		pemenang: salin(entri.pemenang),
		at: angkaWaktu(entri.at),
	};
}

function cariLelang(db, chat, id) {
	const ruang = teksBersih(chat, PANJANG_CHAT);
	const kunci = teksBersih(id, 16).toUpperCase();
	if (!ruang || !kunci || !objekValid(db?.lelangV31)) return null;
	const list = Array.isArray(db.lelangV31[ruang]) ? db.lelangV31[ruang] : [];
	return list.find((entri) => teksBersih(entri?.id, 16).toUpperCase() === kunci) || null;
}

function tawaranTertinggi(lelang) {
	const tawaran = objekValid(lelang) && Array.isArray(lelang.tawaran) ? lelang.tawaran : [];
	return tawaran
		.slice()
		.sort((a, b) => (angkaBulat(b?.nominal) ?? 0) - (angkaBulat(a?.nominal) ?? 0))
		.slice(0, 5)
		.map(salin)
		.filter(Boolean);
}

/** Buat lelang baru di satu chat. Paling banyak dua puluh lelang per chat. */
export function lelangBuat(db, chat, barang, jid) {
	if (!objekValid(db)) return null;
	const ruang = teksBersih(chat, PANJANG_CHAT);
	const nama = teksBersih(barang, PANJANG_BARANG);
	const penjual = teksBersih(jid, PANJANG_JID);
	if (!ruang || !nama || !penjual) return null;
	if (!objekValid(db.lelangV31)) db.lelangV31 = {};
	const list = Array.isArray(db.lelangV31[ruang]) ? db.lelangV31[ruang] : [];
	const entri = {
		id: idBaru(list, "L"),
		chat: ruang,
		barang: nama,
		penjual,
		tawaran: [],
		tutup: false,
		pemenang: null,
		at: Date.now(),
	};
	list.push(entri);
	if (list.length > BATAS) list.splice(0, list.length - BATAS);
	db.lelangV31[ruang] = list;
	return salinLelang(entri);
}

/** Tawar lelang. Uang dipotong lewat ubahSaldo dengan sumber lelang:tawar. */
export function lelangTawar(db, chat, id, jid, nominal) {
	const n = angkaBulat(nominal);
	const penawar = teksBersih(jid, PANJANG_JID);
	if (!objekValid(db) || n === null || n < 1 || !penawar) return null;
	const lelang = cariLelang(db, chat, id);
	if (!lelang || lelang.tutup === true) return null;
	const potong = ubahSaldo(db, penawar, "money", -n, "lelang:tawar");
	if (!potong) return null;
	if (!Array.isArray(lelang.tawaran)) lelang.tawaran = [];
	const entri = { jid: penawar, nominal: n, at: Date.now() };
	lelang.tawaran.push(entri);
	if (lelang.tawaran.length > BATAS) lelang.tawaran.splice(0, lelang.tawaran.length - BATAS);
	return salin(entri);
}

/** Tutup lelang dan tentukan pemenang dari tawaran tertinggi. */
export function lelangTutup(db, chat, id) {
	const lelang = cariLelang(db, chat, id);
	if (!lelang) return null;
	if (lelang.tutup === true) return salin(lelang.pemenang);
	const urut = tawaranTertinggi(lelang);
	const teratas = urut[0];
	const pemenang = teratas
		? salin({ jid: teratas.jid, nominal: angkaBulat(teratas.nominal) ?? 0, at: angkaWaktu(teratas.at) })
		: null;
	const tawaran = Array.isArray(lelang.tawaran) ? lelang.tawaran : [];
	let indeksPemenang = -1;
	if (pemenang) {
		indeksPemenang = tawaran.findIndex((t) => t?.jid === pemenang.jid && angkaBulat(t?.nominal) === pemenang.nominal);
	}
	for (let i = 0; i < tawaran.length; i++) {
		if (i === indeksPemenang) continue;
		const kembali = angkaBulat(tawaran[i]?.nominal);
		const jid = teksBersih(tawaran[i]?.jid, PANJANG_JID);
		if (kembali && kembali > 0 && jid) ubahSaldo(db, jid, "money", kembali, "lelang:kembali");
	}
	if (pemenang && pemenang.nominal > 0 && lelang.penjual) {
		ubahSaldo(db, lelang.penjual, "money", pemenang.nominal, "lelang:hasil");
	}
	lelang.tutup = true;
	lelang.pemenang = pemenang;
	return pemenang;
}

/** Hasil lelang tanpa mengubah state. */
export function lelangHasil(db, chat, id) {
	const lelang = cariLelang(db, chat, id);
	if (!lelang) return null;
	const ringkas = salinLelang(lelang);
	return {
		id: ringkas.id,
		barang: ringkas.barang,
		tutup: ringkas.tutup,
		pemenang: ringkas.pemenang,
		jumlahTawaran: ringkas.tawaran.length,
		tawaranTertinggi: tawaranTertinggi(lelang),
	};
}

/** Papan lelang satu chat, paling banyak dua puluh entri. */
export function lelangPapan(db, chat) {
	const ruang = teksBersih(chat, PANJANG_CHAT);
	if (!ruang || !objekValid(db?.lelangV31)) return [];
	const list = Array.isArray(db.lelangV31[ruang]) ? db.lelangV31[ruang] : [];
	const hasil = [];
	for (const entri of list.slice(-BATAS)) {
		const ringkas = salinLelang(entri);
		if (!ringkas) continue;
		const tertinggi = ringkas.tawaran.reduce((terbaik, tawaran) => {
			const n = angkaBulat(tawaran?.nominal) ?? 0;
			return n > terbaik ? n : terbaik;
		}, 0);
		hasil.push({
			id: ringkas.id,
			barang: ringkas.barang,
			penjual: ringkas.penjual,
			tutup: ringkas.tutup,
			jumlahTawaran: ringkas.tawaran.length,
			tawaranTertinggi: tertinggi,
			at: ringkas.at,
		});
	}
	return hasil;
}

/** Katalog iuran simulasi. Tidak menulis state dan tidak mengubah saldo. */
export function iuranDaftar() {
	return IURAN.map((item) => ({ jenis: item.jenis, nama: item.nama, keterangan: item.keterangan }));
}

/** Bayar iuran lewat ubahSaldo dan catat riwayatnya. */
export function iuranBayar(db, jid, jumlah) {
	const n = angkaBulat(jumlah);
	const id = teksBersih(jid, PANJANG_JID);
	if (!objekValid(db) || !id || n === null || n < 1) return null;
	if (!objekValid(db.iuranV31)) db.iuranV31 = {};
	const list = Array.isArray(db.iuranV31[id]) ? db.iuranV31[id] : [];
	const bayar = ubahSaldo(db, id, "money", -n, "iuran:bayar");
	if (!bayar) return null;
	const entri = { id: idBaru(list, "I"), jumlah: n, at: Date.now() };
	list.push(entri);
	if (list.length > BATAS) list.splice(0, list.length - BATAS);
	db.iuranV31[id] = list;
	return salin(entri);
}

/** Ringkasan dividen proporsional dari data koperasi atau iuran yang ada. */
export function koperasiDividen(db, chat) {
	const ruang = teksBersih(chat, PANJANG_CHAT);
	const simpanan = new Map();
	let dariKoperasi = false;
	if (ruang && objekValid(db?.koperasi)) {
		for (const [kunci, entri] of Object.entries(db.koperasi).slice(0, 60)) {
			if (!objekValid(entri)) continue;
			if (entri.chat !== ruang && !kunci.startsWith(`${ruang}:`)) continue;
			if (!objekValid(entri.simpanan)) continue;
			for (const [jid, nilai] of Object.entries(entri.simpanan)) {
				const n = angkaBulat(nilai);
				if (n === null || n < 1) continue;
				const id = teksBersih(jid, PANJANG_JID);
				if (id) simpanan.set(id, (simpanan.get(id) || 0) + n);
			}
			dariKoperasi = true;
		}
	}
	if (!dariKoperasi && objekValid(db?.iuranV31)) {
		for (const [jid, list] of Object.entries(db.iuranV31).slice(0, 60)) {
			if (!Array.isArray(list)) continue;
			const total = list.slice(-BATAS).reduce((n, entri) => n + Math.max(0, angkaBulat(entri?.jumlah) ?? 0), 0);
			if (total > 0) simpanan.set(teksBersih(jid, PANJANG_JID), total);
		}
	}
	const daftar = [...simpanan.entries()]
		.map(([jid, nilai]) => ({ jid, simpanan: nilai }))
		.filter((entri) => entri.jid && entri.simpanan > 0)
		.sort((a, b) => b.simpanan - a.simpanan)
		.slice(0, BATAS);
	const total = daftar.reduce((n, entri) => n + entri.simpanan, 0);
	if (!Number.isSafeInteger(total) || total < 1) return [];
	return daftar.map((entri) => ({
		jid: entri.jid,
		simpanan: entri.simpanan,
		bagian: Math.round((entri.simpanan / total) * 10000) / 100,
	}));
}
