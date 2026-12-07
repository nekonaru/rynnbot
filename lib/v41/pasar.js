// Simulasi pasar v41. Harga deterministik per hari, bukan harga nyata.

const AKSI = ["harga", "beli", "jual", "tren", "papan"];
const BARANG = {
	beras: 15000, minyak: 18000, gula: 16000, telur: 28000,
	kopi: 45000, teh: 12000, sabun: 8000, susu: 24000,
};
const MAKS_JENIS = 8;

function hash(teks) {
	let h = 2166136261;
	for (let i = 0; i < teks.length; i++) {
		h ^= teks.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return Math.abs(h);
}

function tanggalOffset(hari = 0) {
	const d = new Date();
	d.setDate(d.getDate() + hari);
	return d.toISOString().slice(0, 10);
}

export function hargaBarang(nama, hari = 0) {
	const dasar = BARANG[String(nama).toLowerCase()];
	if (!dasar) return null;
	const h = hash(`${nama}:${tanggalOffset(hari)}`);
	const variasi = (h % 1000) / 1000 - 0.5;
	return Math.max(500, Math.round(dasar * (1 + variasi * 0.2)));
}

function angka(n) {
	return Number(n || 0).toLocaleString("id-ID");
}

export function daftarPasar() {
	return AKSI;
}

export function jalankan(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^pasar/, "");
	if (!aksi) return `*Pasar (simulasi)*\n\nAksi: ${AKSI.join(", ")}\nBarang: ${Object.keys(BARANG).join(", ")}\n\nContoh: .pasar harga\n.pasar beli kopi 2\n.pasar tren kopi`;
	if (!AKSI.includes(aksi)) return `Aksi pasar tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	const nama = String(b[0] || "").toLowerCase();
	if (aksi === "harga") {
		return `*Harga pasar hari ini* (simulasi)\n\n${Object.keys(BARANG).map((k) => `${k}: ${angka(hargaBarang(k))}`).join("\n")}\n\nBeli: .pasar beli <barang> <jumlah>`;
	}
	if (aksi === "papan") {
		const isi = Object.entries(db?.users || {})
			.map(([jid, u]) => {
				const inv = u?.pasarV41 || {};
				const nilai = Object.entries(inv).reduce((s, [k, v]) => s + (hargaBarang(k) || 0) * v, 0);
				return { jid, nilai };
			})
			.filter((x) => x.nilai > 0)
			.sort((a, b2) => b2.nilai - a.nilai)
			.slice(0, 10);
		if (!isi.length) return "Papan pasar kosong. Mulai dengan .pasar beli";
		return `*Papan Pasar*\n\n${isi.map((x, i) => `${i + 1}. ${x.jid.split("@")[0]}: ${angka(x.nilai)}`).join("\n")}`;
	}
	if (aksi === "tren") {
		if (!BARANG[nama]) return `Barang tidak dikenal. Pilihan: ${Object.keys(BARANG).join(", ")}`;
		const baris = [6, 5, 4, 3, 2, 1, 0].map((h) => `H-${h}: ${angka(hargaBarang(nama, -h))}`);
		return `*Tren ${nama}*\n\n${baris.join("\n")}\n\nSimulasi, bukan harga nyata.`;
	}
	const u = db?.users?.[sender];
	if (!u) return "Data pengguna belum ada.";
	const jumlah = Number(b[1] || 1);
	const harga = hargaBarang(nama);
	if (!harga || !Number.isInteger(jumlah) || jumlah < 1 || jumlah > 999) return `Format: .pasar ${aksi} <barang> <jumlah>\nBarang: ${Object.keys(BARANG).join(", ")}`;
	u.pasarV41 = u.pasarV41 || {};
	if (aksi === "beli") {
		if (!u.pasarV41[nama] && Object.keys(u.pasarV41).length >= MAKS_JENIS) return `Maksimal ${MAKS_JENIS} jenis barang.`;
		const total = harga * jumlah;
		if ((u.money || 0) < total) return `Uang tidak cukup. Butuh ${angka(total)}, tersedia ${angka(u.money)}.`;
		u.money -= total;
		u.pasarV41[nama] = (u.pasarV41[nama] || 0) + jumlah;
		return `Beli ${jumlah} ${nama} seharga ${angka(total)}.\nUang: ${angka(u.money)}`;
	}
	if (aksi === "jual") {
		if ((u.pasarV41[nama] || 0) < jumlah) return `Stok tidak cukup. Kamu punya ${u.pasarV41[nama] || 0} ${nama}.`;
		const total = Math.round(harga * 0.9) * jumlah;
		u.pasarV41[nama] -= jumlah;
		if (u.pasarV41[nama] <= 0) delete u.pasarV41[nama];
		u.money = (u.money || 0) + total;
		return `Jual ${jumlah} ${nama} seharga ${angka(total)} (harga jual 90 persen).\nUang: ${angka(u.money)}`;
	}
	return `Aksi pasar tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
