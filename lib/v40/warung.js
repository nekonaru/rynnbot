// Simulasi warung v40. Ekonomi lokal terpisah dari uang utama pengguna.
import { kunciAman } from "../kunci-aman.js";

const AKSI = ["buka", "stok", "beli", "jual", "laporan", "upgrade", "tutup"];
const MAKS_JENIS = 20;
const MAKS_ROOM = 50;

function angka(n) {
	return Math.round(Number(n) || 0).toLocaleString("id-ID");
}

function ruang(db, chat, buat = false) {
	if (!db.warungV40 || typeof db.warungV40 !== "object") db.warungV40 = {};
	const peta = db.warungV40;
	if (!peta[chat] && buat) {
		const kunci = Object.keys(peta);
		if (kunci.length >= MAKS_ROOM) delete peta[kunci[0]];
		peta[chat] = { nama: "Warung", uang: 1000, stok: {}, level: 1, terjual: 0, at: Date.now() };
	}
	const w = peta[chat];
	if (w) {
		w.stok = w.stok || {};
		w.at = Date.now();
	}
	return w || null;
}

const CONTOH = {
	buka: "warung buka Warung Kopi",
	beli: "warung beli kopi 10 2000",
	jual: "warung jual kopi 2",
	upgrade: "warung upgrade",
};

export function daftarWarung() {
	return AKSI;
}

export function jalankan(command, text, { db, chat } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^warung/, "");
	if (!aksi) return `*Warung*\n\nAksi: ${AKSI.join(", ")}\n\nKetik .warung <aksi>\nContoh: .${CONTOH.buka}`;
	if (!AKSI.includes(aksi)) return `Aksi warung tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	if (aksi === "buka") {
		const w = ruang(db, chat, true);
		if (b.length) w.nama = b.join(" ").slice(0, 40);
		return `Warung *${w.nama}* dibuka.\nModal awal: ${angka(w.uang)}\nKetik .warung beli <barang> <jumlah> <harga> untuk stok.`;
	}
	const w = ruang(db, chat);
	if (!w) return "Warung belum dibuka. Mulai dengan .warung buka <nama>.";
	if (aksi === "stok" || aksi === "laporan") {
		const isi = Object.entries(w.stok);
		const nilai = isi.reduce((s, [, v]) => s + v.jumlah * v.harga, 0);
		const daftar = isi.length ? isi.map(([k, v]) => `- ${k}: ${v.jumlah} x ${angka(v.harga)}`).join("\n") : "- (kosong)";
		return `*${w.nama}* (level ${w.level})\nUang: ${angka(w.uang)}\nTerjual: ${w.terjual}\nNilai stok: ${angka(nilai)}\n\nStok:\n${daftar}`;
	}
	if (aksi === "beli") {
		const [barang, jumlahRaw, hargaRaw] = b;
		const jumlah = Number(jumlahRaw);
		const harga = Number(hargaRaw);
		const nama = kunciAman(String(barang || "").toLowerCase(), 20);
		if (!nama || !Number.isInteger(jumlah) || jumlah < 1 || !(harga > 0)) return `Format: .${CONTOH.beli} (barang, jumlah, harga satuan)`;
		if (!w.stok[nama] && Object.keys(w.stok).length >= MAKS_JENIS) return `Jenis barang maksimal ${MAKS_JENIS}.`;
		const biaya = jumlah * harga;
		if (biaya > w.uang) return `Uang tidak cukup. Butuh ${angka(biaya)}, tersedia ${angka(w.uang)}.`;
		w.uang -= biaya;
		const lama = w.stok[nama] || { jumlah: 0, harga };
		w.stok[nama] = { jumlah: Math.min(999, lama.jumlah + jumlah), harga };
		return `Beli ${jumlah} ${nama} seharga ${angka(biaya)}.\nUang: ${angka(w.uang)}`;
	}
	if (aksi === "jual") {
		const [barang, jumlahRaw] = b;
		const nama = kunciAman(String(barang || "").toLowerCase());
		const jumlah = Number(jumlahRaw || 1);
		const item = w.stok[nama];
		if (!item) return `Barang ${nama || "-"} tidak ada. Cek .warung stok.`;
		if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > item.jumlah) return `Jumlah tidak valid. Tersedia ${item.jumlah}.`;
		const bonusIklan = Number(w.iklanSampai) > Date.now() ? 1.1 : 1;
		const hargaJual = Math.round(item.harga * 1.25 * bonusIklan);
		const dapat = hargaJual * jumlah;
		item.jumlah -= jumlah;
		if (item.jumlah <= 0) delete w.stok[nama];
		w.uang += dapat;
		w.terjual += jumlah;
		return `Jual ${jumlah} ${nama} seharga ${angka(dapat)}.\nUang: ${angka(w.uang)}`;
	}
	if (aksi === "upgrade") {
		const biaya = 500 * w.level;
		if (w.uang < biaya) return `Upgrade butuh ${angka(biaya)}. Uang: ${angka(w.uang)}.`;
		w.uang -= biaya;
		w.level += 1;
		return `Warung naik ke level ${w.level}.\nUang: ${angka(w.uang)}`;
	}
	if (aksi === "tutup") {
		const laporan = `Warung *${w.nama}* ditutup.\nUang akhir: ${angka(w.uang)}\nTotal terjual: ${w.terjual}`;
		delete db.warungV40[chat];
		return laporan;
	}
	return `Aksi warung tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
