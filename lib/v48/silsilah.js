// Silsilah pribadi v48. Dicatat per pengguna dengan batas 50 entri.

const AKSI = ["tambah", "lihat", "cari", "hapus", "ekspor"];
const MAKS = 50;

function daftar(u) {
	if (!u) return null;
	u.silsilahV48 ||= [];
	return u.silsilahV48;
}

export function daftarSilsilah() {
	return AKSI;
}

export function jalankan(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^silsilah/, "");
	const list = daftar(db?.users?.[sender]);
	if (!list) return "Data pengguna belum ada.";
	if (!aksi) return `*Silsilah*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .silsilah tambah Budi | Ayah | Ibu\n.silsilah lihat\n.silsilah cari Budi`;
	if (!AKSI.includes(aksi)) return `Aksi silsilah tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const t = String(text || "").trim();
	if (aksi === "tambah") {
		const [nama, ayah = "", ibu = ""] = t.split("|").map((x) => x.trim());
		if (!nama) return "Format: .silsilah tambah <nama> | <ayah> | <ibu>";
		if (list.length >= MAKS) return `Silsilah penuh (${MAKS}).`;
		if (list.some((x) => x.nama.toLowerCase() === nama.toLowerCase())) return `${nama} sudah ada.`;
		list.push({ nama: nama.slice(0, 40), ayah: ayah.slice(0, 40), ibu: ibu.slice(0, 40), at: Date.now() });
		return `${nama} ditambahkan. Total ${list.length}.`;
	}
	if (aksi === "lihat" || aksi === "ekspor") {
		if (!list.length) return "Silsilah masih kosong.";
		return `*Silsilah* (${list.length})\n\n${list.map((x, i) => `${i + 1}. ${x.nama}${x.ayah ? `, ayah: ${x.ayah}` : ""}${x.ibu ? `, ibu: ${x.ibu}` : ""}`).join("\n")}`;
	}
	if (aksi === "cari") {
		if (!t) return "Format: .silsilah cari <nama>";
		const hasil = list.filter((x) => [x.nama, x.ayah, x.ibu].some((y) => y.toLowerCase().includes(t.toLowerCase())));
		if (!hasil.length) return `${t} tidak ditemukan.`;
		return hasil.map((x) => `- ${x.nama}${x.ayah ? `, ayah: ${x.ayah}` : ""}${x.ibu ? `, ibu: ${x.ibu}` : ""}`).join("\n");
	}
	if (aksi === "hapus") {
		const i = Number(t) - 1;
		if (!Number.isInteger(i) || i < 0 || i >= list.length) return `Format: .silsilah hapus <nomor 1-${list.length}>`;
		const [x] = list.splice(i, 1);
		return `${x.nama} dihapus.`;
	}
	return `Aksi silsilah tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
