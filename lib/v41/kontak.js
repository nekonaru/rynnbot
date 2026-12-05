// Buku kontak pribadi v41. Data persisten dengan batas per pengguna.

const AKSI = ["tambah", "cari", "daftar", "hapus", "ekspor"];
const MAKS = 100;

function daftar(db, jid) {
	if (!db.kontakV41 || typeof db.kontakV41 !== "object") db.kontakV41 = {};
	if (!Array.isArray(db.kontakV41[jid])) db.kontakV41[jid] = [];
	return db.kontakV41[jid];
}

export function daftarKontak() {
	return AKSI;
}

export function jalankan(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^kontak/, "");
	if (!aksi) return `*Kontak*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .kontak tambah Budi | 0812xxxx\n.kontak cari budi\n.kontak daftar`;
	if (!AKSI.includes(aksi)) return `Aksi kontak tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const list = daftar(db, sender);
	const t = String(text || "").trim();
	if (aksi === "tambah") {
		const [nama, nomor] = t.split("|").map((x) => x.trim());
		if (!nama || !nomor) return "Format: .kontak tambah <nama> | <nomor>";
		if (list.length >= MAKS) return `Kontak penuh (${MAKS}).`;
		if (list.some((x) => x.nama.toLowerCase() === nama.toLowerCase())) return `Kontak ${nama} sudah ada.`;
		list.push({ nama: nama.slice(0, 40), nomor: nomor.slice(0, 30), at: Date.now() });
		return `Kontak ${nama} disimpan. Total: ${list.length}`;
	}
	if (aksi === "cari") {
		if (!t) return "Format: .kontak cari <nama>";
		const hasil = list.filter((x) => x.nama.toLowerCase().includes(t.toLowerCase()) || x.nomor.includes(t));
		if (!hasil.length) return `Tidak ada kontak yang cocok dengan ${t}.`;
		return `*Hasil ${t}*\n\n${hasil.slice(0, 10).map((x) => `- ${x.nama}: ${x.nomor}`).join("\n")}`;
	}
	if (aksi === "daftar" || aksi === "ekspor") {
		if (!list.length) return "Belum ada kontak.";
		const isi = list.slice(-20).map((x, i) => `${i + 1}. ${x.nama}: ${x.nomor}`).join("\n");
		return `*Kontak* (${list.length})\n\n${isi}`;
	}
	if (aksi === "hapus") {
		const i = Number(t) - 1;
		if (!Number.isInteger(i) || i < 0 || i >= list.length) return "Format: .kontak hapus <nomor>. Lihat nomor dengan .kontak daftar";
		const [x] = list.splice(i, 1);
		return `Kontak ${x.nama} dihapus.`;
	}
	return `Aksi kontak tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
