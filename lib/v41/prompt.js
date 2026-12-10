// Pustaka prompt pribadi v41. Data persisten dengan batas per pengguna.
import { kunciAman } from "../kunci-aman.js";

const AKSI = ["daftar", "lihat", "isi", "simpan", "hapus"];
const MAKS = 30;
const BAWAAN = {
	ringkas: "Ringkas teks berikut dalam poin penting: {{teks}}",
	jelaskan: "Jelaskan topik berikut dengan bahasa sederhana dan contoh: {{teks}}",
	review: "Review kode berikut. Sebut bug, risiko, dan perbaikan terkecil: {{teks}}",
	rencana: "Buat rencana langkah demi langkah untuk tujuan berikut: {{teks}}",
};

function daftar(db, jid) {
	if (!db.promptV41 || typeof db.promptV41 !== "object") db.promptV41 = {};
	if (!db.promptV41[jid] || typeof db.promptV41[jid] !== "object") db.promptV41[jid] = {};
	return db.promptV41[jid];
}

function semua(db, jid) {
	return { ...BAWAAN, ...daftar(db, jid) };
}

export function daftarPrompt() {
	return AKSI;
}

export function jalankan(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^prompt/, "");
	if (!aksi) return `*Prompt*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .prompt daftar\n.prompt isi ringkas | teks panjang\n.prompt simpan kode | Review ini: {{teks}}`;
	if (!AKSI.includes(aksi)) return `Aksi prompt tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const t = String(text || "").trim();
	const milik = daftar(db, sender);
	if (aksi === "daftar") {
		const gabung = semua(db, sender);
		const nama = Object.keys(gabung);
		return `*Prompt* (${nama.length})\n\n${nama.map((n) => `- ${n}${milik[n] ? " (milikmu)" : " (bawaan)"}`).join("\n")}`;
	}
	if (aksi === "lihat") {
		if (!t) return "Format: .prompt lihat <nama>";
		const isi = semua(db, sender)[t.toLowerCase()];
		return isi ? `*${t.toLowerCase()}*\n\n${isi}` : `Prompt ${t} tidak ada. Cek .prompt daftar`;
	}
	if (aksi === "isi") {
		const [nama, sisa] = t.split("|").map((x) => x.trim());
		if (!nama || !sisa) return "Format: .prompt isi <nama> | <teks>";
		const isi = semua(db, sender)[nama.toLowerCase()];
		if (!isi) return `Prompt ${nama} tidak ada. Cek .prompt daftar`;
		return isi.replace(/\{\{teks\}\}/g, sisa);
	}
	if (aksi === "simpan") {
		const [nama, isi] = t.split("|").map((x) => x.trim());
		if (!nama || !isi) return "Format: .prompt simpan <nama> | <isi>";
		const k = kunciAman(nama.toLowerCase(), 20);
		if (!k) return "Nama prompt tidak valid.";
		if (Object.keys(milik).length >= MAKS && !milik[k]) return `Prompt pribadi penuh (${MAKS}).`;
		milik[k] = isi.slice(0, 400);
		return `Prompt ${nama} disimpan.`;
	}
	if (aksi === "hapus") {
		const nama = t.toLowerCase();
		if (!milik[nama]) return "Hanya prompt milikmu yang bisa dihapus.";
		delete milik[nama];
		return `Prompt ${nama} dihapus.`;
	}
	return `Aksi prompt tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
