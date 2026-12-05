// Simulasi saham v41. Harga deterministik per hari, bukan data pasar nyata.

const AKSI = ["harga", "beli", "jual", "portofolio", "riwayat"];
const SAHAM = {
	BBCA: 10000, BBRI: 5000, TLKM: 3000, ASII: 4000,
	GOTO: 100, ANTM: 1500, UNVR: 2500, ICBP: 11000,
};
const LOT = 100;
const MAKS_HOLDING = 8;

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

export function hargaSaham(kode, hari = 0) {
	const dasar = SAHAM[String(kode).toUpperCase()];
	if (!dasar) return null;
	const h = hash(`${kode}:${tanggalOffset(hari)}`);
	const variasi = (h % 1000) / 1000 - 0.5;
	return Math.max(1, Math.round(dasar * (1 + variasi * 0.1)));
}

function angka(n) {
	return Number(n || 0).toLocaleString("id-ID");
}

function catat(u, teks) {
	u.sahamRiwayatV41 = [...(u.sahamRiwayatV41 || []), { teks, at: Date.now() }].slice(-20);
}

export function daftarSaham() {
	return AKSI;
}

export function jalankan(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^saham/, "");
	if (!aksi) return `*Saham (simulasi)*\n\nAksi: ${AKSI.join(", ")}\nSaham: ${Object.keys(SAHAM).join(", ")}\n\nContoh: .saham harga\n.saham beli BBCA 1\n.saham portofolio`;
	if (!AKSI.includes(aksi)) return `Aksi saham tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const u = db?.users?.[sender];
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	if (aksi === "harga") {
		return `*Harga hari ini* (simulasi)\n\n${Object.keys(SAHAM).map((k) => `${k}: ${angka(hargaSaham(k))}`).join("\n")}\n\nBeli: .saham beli <kode> <lot>`;
	}
	if (!u) return "Data pengguna belum ada.";
	if (aksi === "beli" || aksi === "jual") {
		const kode = String(b[0] || "").toUpperCase();
		const lot = Number(b[1]);
		if (!SAHAM[kode] || !Number.isInteger(lot) || lot < 1 || lot > 1000) return `Format: .saham ${aksi} <kode> <lot>\nKode: ${Object.keys(SAHAM).join(", ")}`;
		const harga = hargaPerLembar(kode);
		const total = harga * lot * LOT;
		u.sahamV41 = u.sahamV41 || {};
		if (aksi === "beli") {
			if (!u.sahamV41[kode] && Object.keys(u.sahamV41).length >= MAKS_HOLDING) return `Maksimal ${MAKS_HOLDING} jenis saham.`;
			if ((u.money || 0) < total) return `Uang tidak cukup. Butuh ${angka(total)}, tersedia ${angka(u.money)}.`;
			u.money -= total;
			const lama = u.sahamV41[kode] || { lot: 0, total: 0 };
			u.sahamV41[kode] = { lot: lama.lot + lot, total: lama.total + total };
			catat(u, `beli ${kode} ${lot} lot @ ${harga}`);
			return `Beli ${kode} ${lot} lot seharga ${angka(total)}.\nUang: ${angka(u.money)}`;
		}
		const milik = u.sahamV41[kode];
		if (!milik || milik.lot < lot) return `Lot tidak cukup. Kamu punya ${milik?.lot || 0} lot ${kode}.`;
		const modal = (milik.total / milik.lot) * lot;
		u.money = (u.money || 0) + total;
		milik.lot -= lot;
		milik.total -= modal;
		if (milik.lot <= 0) delete u.sahamV41[kode];
		catat(u, `jual ${kode} ${lot} lot @ ${harga}`);
		return `Jual ${kode} ${lot} lot seharga ${angka(total)}.\nLaba: ${angka(total - modal)}\nUang: ${angka(u.money)}`;
	}
	if (aksi === "portofolio") {
		const isi = Object.entries(u.sahamV41 || {});
		if (!isi.length) return "Portofolio kosong. Beli: .saham beli BBCA 1";
		let nilaiTotal = 0;
		const baris = isi.map(([kode, v]) => {
			const nilai = hargaPerLembar(kode) * v.lot * LOT;
			nilaiTotal += nilai;
			return `${kode}: ${v.lot} lot, nilai ${angka(nilai)}, laba ${angka(nilai - v.total)}`;
		});
		return `*Portofolio* (simulasi)\n\n${baris.join("\n")}\n\nTotal nilai: ${angka(nilaiTotal)}\nUang: ${angka(u.money)}`;
	}
	if (aksi === "riwayat") {
		const r = u.sahamRiwayatV41 || [];
		if (!r.length) return "Belum ada riwayat transaksi saham.";
		return `*Riwayat Saham*\n\n${r.slice(-10).map((x) => `- ${x.teks}`).join("\n")}`;
	}
	return `Aksi saham tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}

function hargaPerLembar(kode) {
	return hargaSaham(kode);
}
