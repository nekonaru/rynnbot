// Voting grup v40. Satu voting aktif per chat dengan masa berlaku 60 menit.
import { kunciAman } from "../kunci-aman.js";

const AKSI = ["buat", "pilih", "hasil", "tutup", "ulang", "papan"];
const TTL = 60 * 60 * 1000;
const MAKS_OPSI = 10;
const MAKS_ROOM = 20;

function peta(db) {
	if (!db.votingV40 || typeof db.votingV40 !== "object") db.votingV40 = {};
	const p = db.votingV40;
	const kunci = Object.keys(p);
	if (kunci.length > MAKS_ROOM) for (const k of kunci.slice(0, kunci.length - MAKS_ROOM)) delete p[k];
	return p;
}

function aktif(db, chat) {
	const p = peta(db);
	const v = p[chat];
	if (!v) return null;
	if (!Number.isFinite(v.at) || v.at < Date.now() - TTL) {
		delete p[chat];
		return null;
	}
	return v;
}

function hasilTeks(v) {
	const hitung = Object.fromEntries(Object.keys(v.opsi).map((k) => [k, 0]));
	for (const opsi of Object.values(v.suara || {})) if (opsi in hitung) hitung[opsi]++;
	const total = Object.values(hitung).reduce((s, x) => s + x, 0);
	const baris = Object.entries(v.opsi).map(([nama], i) => {
		const n = hitung[nama] || 0;
		const persen = total ? Math.round((n / total) * 100) : 0;
		const bar = "#".repeat(Math.round(persen / 10));
		return `${i + 1}. ${nama}: ${n} suara (${persen}%) ${bar}`;
	});
	return `*${v.judul}*\n${v.aktif ? "(aktif)" : "(ditutup)"} Total suara: ${total}\n\n${baris.join("\n")}`;
}

export function daftarVoting() {
	return AKSI;
}

export function jalankan(command, text, { db, chat, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^voting/, "");
	if (!aksi) return `*Voting*\n\nAksi: ${AKSI.join(", ")}\n\nKetik .voting <aksi>\nContoh: .voting buat Judul | opsi 1 | opsi 2`;
	if (!AKSI.includes(aksi)) return `Aksi voting tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	if (aksi === "buat") {
		const bagian = String(text || "").split("|").map((x) => x.trim()).filter(Boolean);
		if (bagian.length < 3) return "Format: .voting buat <judul> | <opsi 1> | <opsi 2> ...";
		const judul = bagian[0].slice(0, 60);
		const opsi = {};
		for (const o of bagian.slice(1, MAKS_OPSI + 1)) {
			const k = kunciAman(o, 30);
			if (k) opsi[k] = true;
		}
		peta(db)[chat] = { judul, opsi, suara: {}, aktif: true, at: Date.now() };
		return `Voting dibuat:\n${hasilTeks(peta(db)[chat])}\n\nPilih: .voting pilih <nomor>`;
	}
	const v = aktif(db, chat);
	if (!v) return "Tidak ada voting aktif. Buat dengan .voting buat <judul> | <opsi> | <opsi>.";
	if (aksi === "pilih") {
		if (!v.aktif) return "Voting sudah ditutup.";
		const pilihan = String(text || "").trim();
		if (!pilihan) return "Format: .voting pilih <nomor atau nama opsi>";
		const namaOpsi = Object.keys(v.opsi);
		const nomor = Number(pilihan);
		const opsi = Number.isInteger(nomor) && nomor >= 1 && nomor <= namaOpsi.length ? namaOpsi[nomor - 1] : namaOpsi.find((x) => x.toLowerCase() === pilihan.toLowerCase());
		if (!opsi) return `Opsi tidak ditemukan. Pilihan: ${namaOpsi.map((x, i) => `${i + 1}. ${x}`).join(", ")}`;
		v.suara = v.suara || {};
		v.suara[sender] = opsi;
		v.at = Date.now();
		return `Suara kamu untuk *${opsi}* dicatat.`;
	}
	if (aksi === "hasil" || aksi === "papan") return hasilTeks(v);
	if (aksi === "tutup") {
		v.aktif = false;
		v.at = Date.now();
		return `Voting ditutup.\n\n${hasilTeks(v)}`;
	}
	if (aksi === "ulang") {
		v.suara = {};
		v.aktif = true;
		v.at = Date.now();
		return "Suara direset dan voting dibuka lagi.";
	}
	return `Aksi voting tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
