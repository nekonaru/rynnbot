// Tantangan komunitas v41. Data persisten dengan batas ukuran.

const AKSI = ["buat", "ikut", "selesai", "papan", "tutup"];
const MAKS = 20;
const MAKS_PESERTA = 100;

function peta(db) {
	if (!db.tantanganV41 || typeof db.tantanganV41 !== "object") db.tantanganV41 = {};
	const p = db.tantanganV41;
	const kunci = Object.keys(p);
	if (kunci.length > MAKS) for (const k of kunci.slice(0, kunci.length - MAKS)) delete p[k];
	return p;
}

function kunci(nama) {
	return String(nama || "").toLowerCase().trim().replace(/\s+/g, "-").slice(0, 24);
}

export function daftarTantangan() {
	return AKSI;
}

export function jalankan(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^tantangan/, "");
	if (!aksi) return `*Tantangan*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .tantangan buat 7 hari menulis\n.tantangan ikut 7 hari menulis\n.tantangan selesai 7 hari menulis`;
	if (!AKSI.includes(aksi)) return `Aksi tantangan tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const p = peta(db);
	const nama = String(text || "").trim();
	if (aksi === "buat") {
		if (!nama) return "Format: .tantangan buat <nama tantangan>";
		const k = kunci(nama);
		if (p[k]) return "Tantangan itu sudah ada.";
		p[k] = { nama: nama.slice(0, 50), pembuat: sender, peserta: [], selesai: [], tutup: false, at: Date.now() };
		return `Tantangan *${p[k].nama}* dibuat.`;
	}
	if (aksi === "papan") {
		const isi = Object.values(p);
		if (!isi.length) return "Belum ada tantangan. Buat dengan .tantangan buat <nama>";
		return `*Papan Tantangan*\n\n${isi.slice(0, 10).map((x, i) => `${i + 1}. ${x.nama} (${x.selesai.length}/${x.peserta.length} selesai)${x.tutup ? " [tutup]" : ""}`).join("\n")}`;
	}
	const t = p[kunci(nama)];
	if (!t) return `Tantangan ${nama || "-"} tidak ditemukan.`;
	if (aksi === "ikut") {
		if (t.tutup) return "Tantangan sudah ditutup.";
		if (t.peserta.includes(sender)) return "Kamu sudah ikut.";
		if (t.peserta.length >= MAKS_PESERTA) return `Peserta penuh (${MAKS_PESERTA}).`;
		t.peserta.push(sender);
		return `Kamu ikut *${t.nama}*. Peserta: ${t.peserta.length}`;
	}
	if (aksi === "selesai") {
		if (!t.peserta.includes(sender)) return "Ikut dulu: .tantangan ikut <nama>";
		if (t.selesai.includes(sender)) return "Sudah ditandai selesai.";
		t.selesai.push(sender);
		return `Selesai dicatat untuk *${t.nama}*. Total selesai: ${t.selesai.length}`;
	}
	if (aksi === "tutup") {
		if (t.pembuat !== sender) return "Hanya pembuat yang bisa menutup.";
		t.tutup = true;
		return `Tantangan *${t.nama}* ditutup.`;
	}
	return `Aksi tantangan tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
