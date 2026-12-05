// Kas grup v41. Catatan keuangan komunitas per grup, bukan uang pribadi.

const AKSI = ["buka", "catat", "rekap", "utang", "lunas", "tutup"];
const MAKS_ROOM = 50;
const MAKS_CATATAN = 200;

function angka(n) {
	return Math.round(Number(n) || 0).toLocaleString("id-ID");
}

function ruang(db, chat, buat = false) {
	if (!db.kasV41 || typeof db.kasV41 !== "object") db.kasV41 = {};
	const p = db.kasV41;
	if (!p[chat] && buat) {
		const kunci = Object.keys(p);
		if (kunci.length >= MAKS_ROOM) delete p[kunci[0]];
		p[chat] = { saldo: 0, catatan: [], utang: {}, at: Date.now() };
	}
	if (p[chat]) p[chat].at = Date.now();
	return p[chat] || null;
}

export function daftarKas() {
	return AKSI;
}

export function jalankan(command, text, { db, chat, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^kas/, "");
	if (!aksi) return `*Kas Grup*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .kas buka\n.kas catat masuk 50000 iuran\n.kas utang @anggota 20000\n.kas rekap`;
	if (!AKSI.includes(aksi)) return `Aksi kas tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	if (aksi === "buka") {
		const k = ruang(db, chat, true);
		return `Kas grup dibuka. Saldo: ${angka(k.saldo)}`;
	}
	const k = ruang(db, chat);
	if (!k) return "Kas grup belum dibuka. Mulai dengan .kas buka";
	if (aksi === "catat") {
		const jenis = String(b[0] || "").toLowerCase();
		const jumlah = Number(b[1]);
		const ket = b.slice(2).join(" ").slice(0, 80) || "-";
		if (!["masuk", "keluar"].includes(jenis) || !Number.isInteger(jumlah) || jumlah < 1) return "Format: .kas catat <masuk|keluar> <jumlah> [keterangan]";
		if (jenis === "keluar" && jumlah > k.saldo) return `Saldo tidak cukup. Saldo: ${angka(k.saldo)}`;
		k.saldo += jenis === "masuk" ? jumlah : -jumlah;
		k.catatan.push({ jenis, jumlah, ket, oleh: sender, at: Date.now() });
		if (k.catatan.length > MAKS_CATATAN) k.catatan = k.catatan.slice(-MAKS_CATATAN);
		return `Kas ${jenis} ${angka(jumlah)}. Saldo: ${angka(k.saldo)}`;
	}
	if (aksi === "rekap") {
		const masuk = k.catatan.filter((x) => x.jenis === "masuk").reduce((s, x) => s + x.jumlah, 0);
		const keluar = k.catatan.filter((x) => x.jenis === "keluar").reduce((s, x) => s + x.jumlah, 0);
		const terakhir = k.catatan.slice(-5).map((x) => `- ${x.jenis} ${angka(x.jumlah)} ${x.ket}`).join("\n");
		return `*Rekap Kas*\n\nSaldo: ${angka(k.saldo)}\nMasuk: ${angka(masuk)}\nKeluar: ${angka(keluar)}\nCatatan: ${k.catatan.length}\n\nTerakhir:\n${terakhir || "-"}`;
	}
	const target = String(b[0] || "").replace(/^@/, "").slice(0, 40);
	const jumlah = Number(b[1]);
	if (aksi === "utang") {
		if (!target || !Number.isInteger(jumlah) || jumlah < 1) return "Format: .kas utang <nama> <jumlah>";
		k.utang[target] = (k.utang[target] || 0) + jumlah;
		k.saldo += jumlah;
		k.catatan.push({ jenis: "masuk", jumlah, ket: `utang ${target}`, oleh: sender, at: Date.now() });
		return `Utang ${target}: ${angka(k.utang[target])}. Saldo: ${angka(k.saldo)}`;
	}
	if (aksi === "lunas") {
		if (!target || !k.utang[target]) return "Format: .kas lunas <nama>. Nama harus punya utang.";
		const bayar = jumlah > 0 ? Math.min(jumlah, k.utang[target]) : k.utang[target];
		if (bayar > k.saldo) return `Saldo kas tidak cukup: ${angka(k.saldo)}.`;
		k.saldo -= bayar;
		k.utang[target] -= bayar;
		if (k.utang[target] <= 0) delete k.utang[target];
		k.catatan.push({ jenis: "keluar", jumlah: bayar, ket: `lunas ${target}`, oleh: sender, at: Date.now() });
		return `Lunas ${angka(bayar)} untuk ${target}. Saldo: ${angka(k.saldo)}`;
	}
	if (aksi === "tutup") {
		const laporan = `Kas grup ditutup. Saldo akhir: ${angka(k.saldo)}`;
		delete db.kasV41[chat];
		return laporan;
	}
	return `Aksi kas tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
