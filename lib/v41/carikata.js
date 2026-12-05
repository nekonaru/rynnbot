// Pencarian kata v41. Grid dibuat lokal dan disimpan per chat dengan TTL.
import { beriHadiah } from "../v40/hadiah.js";

const TTL = 30 * 60 * 1000;
const UKURAN = 10;
const MAKS_KATA = 5;
const KATA = [
	"buku", "meja", "laut", "hujan", "senja", "awan", "bunga", "kopi", "nasi", "jalan",
	"rumah", "angin", "tanah", "daun", "batu", "emas", "fajar", "ombak", "pelangi", "sawah",
];

function huruf() {
	return "abcdefghijklmnopqrstuvwxyz"[Math.floor(Math.random() * 26)];
}

function buatGrid() {
	const kata = [...KATA].sort(() => Math.random() - 0.5).slice(0, MAKS_KATA);
	const grid = Array.from({ length: UKURAN }, () => Array(UKURAN).fill(""));
	const barisDipakai = new Set();
	for (const k of kata) {
		let r;
		let coba = 0;
		do {
			r = Math.floor(Math.random() * UKURAN);
			coba++;
		} while (barisDipakai.has(r) && coba < 50);
		barisDipakai.add(r);
		const mulai = Math.floor(Math.random() * (UKURAN - k.length + 1));
		for (let i = 0; i < k.length; i++) grid[r][mulai + i] = k[i];
	}
	for (let r = 0; r < UKURAN; r++) for (let c = 0; c < UKURAN; c++) if (!grid[r][c]) grid[r][c] = huruf();
	return { grid: grid.map((x) => x.join("")), kata };
}

function ruang(db, chat) {
	if (!db.carikataV41 || typeof db.carikataV41 !== "object") db.carikataV41 = {};
	const peta = db.carikataV41;
	const kunci = Object.keys(peta);
	if (kunci.length > 20) for (const k of kunci.slice(0, kunci.length - 20)) delete peta[k];
	const s = peta[chat];
	if (s && (!Number.isFinite(s.at) || s.at < Date.now() - TTL)) {
		delete peta[chat];
		return null;
	}
	return s || null;
}

export function daftarCarikata() {
	return ["buat", "cek", "bantu", "skor"];
}

export function jalankan(command, text, { db, chat, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^carikata/, "");
	const t = String(text || "").trim().toLowerCase();
	if (!aksi || aksi === "buat") {
		const s = buatGrid();
		ruang(db, chat);
		db.carikataV41[chat] = { ...s, ditemukan: [], at: Date.now() };
		return `*Cari Kata*\n\n${s.grid.join("\n")}\n\nKata: ${s.kata.join(", ")}\nJawab: .carikata cek <kata>`;
	}
	if (aksi === "skor") {
		const u = db?.users?.[sender];
		return `Skor cari kata kamu: ${u?.skorCarikataV41 || 0} kata ditemukan.`;
	}
	const s = ruang(db, chat);
	if (!s) return "Belum ada permainan. Mulai dengan .carikata buat";
	if (aksi === "bantu") {
		const sisa = s.kata.filter((k) => !s.ditemukan.includes(k));
		if (!sisa.length) return "Semua kata sudah ditemukan.";
		return `Bantuan: ${sisa.length} kata tersisa. Salah satunya diawali "${sisa[0][0].toUpperCase()}" dengan ${sisa[0].length} huruf.`;
	}
	if (aksi === "cek") {
		if (!t) return "Format: .carikata cek <kata>";
		if (!s.kata.includes(t)) return `${t} bukan bagian dari daftar. Kata: ${s.kata.join(", ")}`;
		if (s.ditemukan.includes(t)) return `${t} sudah ditemukan.`;
		s.ditemukan.push(t);
		s.at = Date.now();
		const u = db?.users?.[sender];
		if (u) u.skorCarikataV41 = (u.skorCarikataV41 || 0) + 1;
		const selesai = s.ditemukan.length === s.kata.length;
		let hadiah = null;
		if (selesai) {
			hadiah = beriHadiah(db, sender, { poin: 10, uang: 200, sumber: "carikata" });
			delete db.carikataV41[chat];
		}
		return `Benar: ${t}. ${s.ditemukan.length}/${s.kata.length} kata.${selesai ? `\nSemua ditemukan.${hadiah ? ` Hadiah +${hadiah.poin} poin, +${hadiah.uang} uang.` : ""} Main lagi: .carikata buat` : ""}`;
	}
	return `Aksi carikata tidak dikenal. Pilihan: buat, cek, bantu, skor`;
}
