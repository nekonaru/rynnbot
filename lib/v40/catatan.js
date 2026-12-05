// Catatan pribadi v40. Data persisten dengan batas 50 catatan per pengguna.

const AKSI = ["tambah", "lihat", "pencarian", "tag", "hapus", "ekspor"];
const MAKS = 50;
const MAKS_TAG = 10;

function daftar(db, jid) {
	if (!db.catatanV40 || typeof db.catatanV40 !== "object") db.catatanV40 = {};
	if (!Array.isArray(db.catatanV40[jid])) db.catatanV40[jid] = [];
	return db.catatanV40[jid];
}

function nomorValid(list, n) {
	const i = Number(n) - 1;
	return Number.isInteger(i) && i >= 0 && i < list.length ? i : -1;
}

export function daftarCatatan() {
	return AKSI;
}

export function jalankan(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^catatan/, "");
	if (!aksi) return `*Catatan*\n\nAksi: ${AKSI.join(", ")}\n\nKetik .catatan <aksi> <teks>\nContoh: .catatan tambah beli susu`;
	if (!AKSI.includes(aksi)) return `Aksi catatan tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const list = daftar(db, sender);
	const t = String(text || "").trim();
	if (aksi === "tambah") {
		if (!t) return "Format: .catatan tambah <teks>";
		if (list.length >= MAKS) return `Catatan penuh (${MAKS}). Hapus beberapa dulu.`;
		list.push({ teks: t.slice(0, 200), tag: "", at: Date.now() });
		return `Catatan #${list.length} disimpan. Total: ${list.length}`;
	}
	if (aksi === "lihat") {
		if (!list.length) return "Belum ada catatan.";
		return `*Catatan* (${list.length})\n\n${list.slice(-10).map((x, i) => `${list.length - Math.min(10, list.length) + i + 1}. ${x.teks}${x.tag ? ` [${x.tag}]` : ""}`).join("\n")}`;
	}
	if (aksi === "pencarian") {
		if (!t) return "Format: .catatan pencarian <kata>";
		const hasil = list.map((x, i) => ({ ...x, n: i + 1 })).filter((x) => x.teks.toLowerCase().includes(t.toLowerCase()) || x.tag.toLowerCase().includes(t.toLowerCase()));
		if (!hasil.length) return `Tidak ada catatan yang cocok dengan ${t}.`;
		return `*Hasil ${t}*\n\n${hasil.slice(0, 10).map((x) => `${x.n}. ${x.teks}${x.tag ? ` [${x.tag}]` : ""}`).join("\n")}`;
	}
	if (aksi === "tag") {
		const [n, ...tag] = t.split(/\s+/);
		const i = nomorValid(list, n);
		if (i < 0) return "Format: .catatan tag <nomor> <tag>";
		list[i].tag = tag.join(" ").slice(0, MAKS_TAG);
		return `Catatan #${n} diberi tag [${list[i].tag}].`;
	}
	if (aksi === "hapus") {
		const i = nomorValid(list, t);
		if (i < 0) return "Format: .catatan hapus <nomor>. Lihat nomor dengan .catatan lihat";
		const [x] = list.splice(i, 1);
		return `Catatan dihapus: ${x.teks.slice(0, 60)}`;
	}
	if (aksi === "ekspor") {
		if (!list.length) return "Belum ada catatan.";
		return `*Ekspor Catatan* (${list.length})\n\n${list.map((x, i) => `${i + 1}. ${x.teks}${x.tag ? ` [${x.tag}]` : ""}`).join("\n")}`;
	}
	return `Aksi catatan tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
