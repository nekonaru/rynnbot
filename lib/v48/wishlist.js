// Wishlist pribadi v48. Maksimal 30 entri per pengguna.

const AKSI = ["tambah", "lihat", "hapus", "acak"];
const MAKS = 30;

function daftar(u) {
	if (!u) return null;
	u.wishlistV48 ||= [];
	return u.wishlistV48;
}

function angka(n) {
	return Number(n || 0).toLocaleString("id-ID");
}

export function daftarWishlist() {
	return AKSI;
}

export function jalankan(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^wishlist/, "");
	const list = daftar(db?.users?.[sender]);
	if (!list) return "Data pengguna belum ada.";
	if (!aksi) return `*Wishlist*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .wishlist tambah Headset 250000\n.wishlist lihat\n.wishlist acak`;
	if (!AKSI.includes(aksi)) return `Aksi wishlist tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const t = String(text || "").trim();
	if (aksi === "tambah") {
		const m = t.match(/^(.*?)\s+(\d+)$/);
		const nama = m ? m[1] : t;
		const harga = m ? Number(m[2]) : 0;
		if (!nama) return "Format: .wishlist tambah <nama> [harga]";
		if (list.length >= MAKS) return `Wishlist penuh (${MAKS}).`;
		list.push({ nama: nama.slice(0, 60), harga, at: Date.now() });
		return `${nama} ditambahkan${harga ? ` (${angka(harga)})` : ""}. Total ${list.length}.`;
	}
	if (aksi === "lihat") {
		if (!list.length) return "Wishlist masih kosong.";
		const total = list.reduce((s, x) => s + x.harga, 0);
		return `*Wishlist* (${list.length})\n\n${list.map((x, i) => `${i + 1}. ${x.nama}${x.harga ? `: ${angka(x.harga)}` : ""}`).join("\n")}\n\nTotal harga: ${angka(total)}`;
	}
	if (aksi === "acak") {
		if (!list.length) return "Wishlist masih kosong.";
		const x = list[Math.floor(Math.random() * list.length)];
		return `Pilihan acak: ${x.nama}${x.harga ? ` (${angka(x.harga)})` : ""}`;
	}
	const i = Number(t) - 1;
	if (!Number.isInteger(i) || i < 0 || i >= list.length) return `Format: .wishlist hapus <nomor 1-${list.length}>`;
	const [x] = list.splice(i, 1);
	return `${x.nama} dihapus.`;
}
