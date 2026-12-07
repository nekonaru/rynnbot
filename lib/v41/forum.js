// Forum komunitas v41. Data persisten dengan batas ukuran.

const AKSI = ["buat", "jawab", "terima", "tutup", "papan", "cari"];
const MAKS_TOPIK = 30;
const MAKS_JAWABAN = 20;

function peta(db) {
	if (!db.forumV41 || typeof db.forumV41 !== "object") db.forumV41 = {};
	const p = db.forumV41;
	const kunci = Object.keys(p);
	if (kunci.length > MAKS_TOPIK) for (const k of kunci.slice(0, kunci.length - MAKS_TOPIK)) delete p[k];
	return p;
}

function kunci(judul) {
	return String(judul || "").toLowerCase().trim().replace(/\s+/g, "-").slice(0, 24);
}

export function daftarForum() {
	return AKSI;
}

export function jalankan(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^forum/, "");
	if (!aksi) return `*Forum*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .forum buat Judul | isi pertanyaan\n.forum jawab judul | jawaban`;
	if (!AKSI.includes(aksi)) return `Aksi forum tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const t = String(text || "").trim();
	const p = peta(db);
	if (aksi === "buat") {
		const [judul, isi] = t.split("|").map((x) => x.trim());
		if (!judul || !isi) return "Format: .forum buat <judul> | <isi>";
		const k = kunci(judul);
		if (p[k]) return `Topik ${judul} sudah ada.`;
		p[k] = { judul: judul.slice(0, 60), isi: isi.slice(0, 300), pembuat: sender, jawaban: [], terbaik: null, tutup: false, at: Date.now() };
		return `Topik *${p[k].judul}* dibuat.\nJawab: .forum jawab ${judul} | <jawaban>`;
	}
	if (aksi === "papan") {
		const isi = Object.values(p);
		if (!isi.length) return "Belum ada topik. Buat dengan .forum buat <judul> | <isi>";
		return `*Papan Forum*\n\n${isi.slice(0, 10).map((x, i) => `${i + 1}. ${x.judul} (${x.jawaban.length} jawaban)${x.tutup ? " [tutup]" : ""}`).join("\n")}`;
	}
	if (aksi === "cari") {
		if (!t) return "Format: .forum cari <kata>";
		const hasil = Object.values(p).filter((x) => x.judul.toLowerCase().includes(t.toLowerCase()) || x.isi.toLowerCase().includes(t.toLowerCase()));
		if (!hasil.length) return `Tidak ada topik yang cocok dengan ${t}.`;
		return `*Hasil ${t}*\n\n${hasil.slice(0, 10).map((x) => `- ${x.judul}`).join("\n")}`;
	}
	const [judul, isi] = t.split("|").map((x) => x.trim());
	const topik = p[kunci(judul)];
	if (!topik) return `Topik ${judul || "-"} tidak ditemukan. Cek .forum papan`;
	if (aksi === "jawab") {
		if (topik.tutup) return "Topik sudah ditutup.";
		if (!isi) return `Format: .forum jawab ${judul} | <jawaban>`;
		if (topik.jawaban.length >= MAKS_JAWABAN) return `Jawaban penuh (${MAKS_JAWABAN}).`;
		topik.jawaban.push({ oleh: sender, isi: isi.slice(0, 300), at: Date.now() });
		topik.at = Date.now();
		return `Jawaban ditambahkan ke *${topik.judul}*. Total: ${topik.jawaban.length}`;
	}
	if (aksi === "terima") {
		if (topik.pembuat !== sender) return "Hanya pembuat topik yang bisa memilih jawaban terbaik.";
		const nomor = Number(isi);
		if (!Number.isInteger(nomor) || nomor < 1 || nomor > topik.jawaban.length) return "Format: .forum terima <judul> | <nomor jawaban>";
		topik.terbaik = nomor - 1;
		return `Jawaban nomor ${nomor} ditandai terbaik.`;
	}
	if (aksi === "tutup") {
		if (topik.pembuat !== sender) return "Hanya pembuat topik yang bisa menutup.";
		topik.tutup = true;
		return `Topik *${topik.judul}* ditutup.`;
	}
	return `Aksi forum tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
