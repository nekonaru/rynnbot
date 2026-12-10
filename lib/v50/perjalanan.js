// Rencana perjalanan v50. State per pengguna dengan batas.

const AKSI = ["rencana", "anggaran", "packing", "simpan", "lihat"];
const MAKS_ITEM = 30;
const MAKS_ARSIP = 10;

function ruang(u) {
	if (!u) return null;
	u.perjalananV50 ||= { aktif: null, arsip: [] };
	return u.perjalananV50;
}

function angka(n) {
	return Number(n || 0).toLocaleString("id-ID");
}

export function daftarPerjalanan() {
	return AKSI;
}

export function jalankan(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^perjalanan/, "");
	if (!aksi) return `*Perjalanan*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .perjalanan rencana Bali 3\n.perjalanan anggaran 2000000\n.perjalanan packing baju\n.perjalanan lihat\n.perjalanan simpan`;
	const s = ruang(db?.users?.[sender]);
	if (!s) return "Data pengguna belum ada.";
	const t = String(text || "").trim();
	if (aksi === "rencana") {
		const m = t.match(/^(.*?)\s+(\d+)$/);
		if (!m) return "Format: .perjalanan rencana <nama> <jumlah hari>";
		s.aktif = { nama: m[1].slice(0, 40), hari: Math.min(60, Number(m[2])), anggaran: 0, packing: [], at: Date.now() };
		return `Rencana *${s.aktif.nama}* selama ${s.aktif.hari} hari dibuat.`;
	}
	if (aksi === "anggaran") {
		if (!s.aktif) return "Buat rencana dulu: .perjalanan rencana <nama> <hari>";
		if (!t) return "Format: .perjalanan anggaran <jumlah>";
		const n = Number(t.replace(/\./g, ""));
		if (!(n >= 0)) return "Format: .perjalanan anggaran <jumlah>";
		s.aktif.anggaran = Math.round(n);
		return `Anggaran: ${angka(s.aktif.anggaran)}. Per hari sekitar ${angka(s.aktif.anggaran / Math.max(1, s.aktif.hari))}.`;
	}
	if (aksi === "packing") {
		if (!s.aktif) return "Buat rencana dulu.";
		if (!t) return `Packing (${s.aktif.packing.length}): ${s.aktif.packing.join(", ") || "-"}`;
		if (s.aktif.packing.length >= MAKS_ITEM) return `Packing maksimal ${MAKS_ITEM}.`;
		s.aktif.packing.push(t.slice(0, 40));
		return `Ditambahkan. Total ${s.aktif.packing.length}.`;
	}
	if (aksi === "lihat") {
		if (!s.aktif) return `Belum ada rencana aktif. Arsip: ${s.arsip.length}.`;
		const p = s.aktif;
		return `*${p.nama}* (${p.hari} hari)\nAnggaran: ${angka(p.anggaran)}\nPacking: ${p.packing.join(", ") || "-"}\nDibuat: ${new Date(p.at).toLocaleDateString("id-ID")}`;
	}
	if (aksi === "simpan") {
		if (!s.aktif) return "Tidak ada rencana aktif.";
		s.arsip.push(s.aktif);
		if (s.arsip.length > MAKS_ARSIP) s.arsip = s.arsip.slice(-MAKS_ARSIP);
		s.aktif = null;
		return `Rencana disimpan. Arsip: ${s.arsip.length}.`;
	}
	return `Aksi perjalanan tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
