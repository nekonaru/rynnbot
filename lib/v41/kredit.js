// Simulasi kredit v41. Bunga tetap 1 persen per bulan, bukan produk keuangan nyata.

const AKSI = ["ajukan", "status", "cicil", "riwayat", "lunas", "simulasi"];
const BUNGA = 0.01;
const MAKS_POKOK = 1000000;

function angka(n) {
	return Math.round(Number(n) || 0).toLocaleString("id-ID");
}

function hitung(pokok, tenor) {
	const total = pokok * (1 + BUNGA * tenor);
	return { total, cicilan: Math.ceil(total / tenor) };
}

function aktif(u) {
	const k = u?.kreditV41;
	return k && k.sisa > 0 ? k : null;
}

export function daftarKredit() {
	return AKSI;
}

export function jalankan(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^kredit/, "");
	if (!aksi) return `*Kredit (simulasi)*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .kredit simulasi 100000 5\n.kredit ajukan 100000 5\n.kredit cicil`;
	if (!AKSI.includes(aksi)) return `Aksi kredit tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const b = String(text || "").trim().split(/\s+/).filter(Boolean).map(Number);
	if (aksi === "simulasi") {
		const [pokok, tenor] = b;
		if (!Number.isInteger(pokok) || pokok < 10000 || pokok > MAKS_POKOK || !Number.isInteger(tenor) || tenor < 1 || tenor > 24) {
			return `Format: .kredit simulasi <pokok 10000..${angka(MAKS_POKOK)}> <tenor 1..24>\nBunga tetap 1 persen per bulan.`;
		}
		const { cicilan } = hitung(pokok, tenor);
		return `Simulasi kredit ${angka(pokok)} selama ${tenor} bulan:\nCicilan: ${angka(cicilan)}\nTotal bayar: ${angka(cicilan * tenor)}\nBunga: ${angka(cicilan * tenor - pokok)}`;
	}
	const u = db?.users?.[sender];
	if (!u) return "Data pengguna belum ada.";
	if (aksi === "ajukan") {
		const [pokok, tenor] = b;
		if (!Number.isInteger(pokok) || pokok < 10000 || pokok > MAKS_POKOK || !Number.isInteger(tenor) || tenor < 1 || tenor > 24) {
			return `Format: .kredit ${aksi} <pokok 10000..${angka(MAKS_POKOK)}> <tenor 1..24>\nBunga tetap 1 persen per bulan.`;
		}
		const { total, cicilan } = hitung(pokok, tenor);
		if (aksi === "simulasi") return `Simulasi kredit ${angka(pokok)} selama ${tenor} bulan:\nCicilan: ${angka(cicilan)}\nTotal bayar: ${angka(cicilan * tenor)}\nBunga: ${angka(cicilan * tenor - pokok)}`;
		if (aktif(u)) return `Masih ada kredit aktif dengan sisa ${angka(aktif(u).sisa)}. Selesaikan dulu: .kredit status`;
		// Pencairan hanya tercatat di state simulasi, tidak menambah uang utama.
		u.kreditV41 = { pokok, tenor, sisa: cicilan * tenor, cicilan, dibayar: 0, saldo: pokok, dibuatAt: Date.now(), riwayat: [] };
		return `Kredit disetujui (simulasi). Saldo kredit ${angka(pokok)}.\nCicilan ${angka(cicilan)} per bulan. Bayar: .kredit cicil`;
	}
	const k = aktif(u);
	if (aksi === "status") {
		if (!k) return "Tidak ada kredit aktif.";
		return `*Kredit Aktif*\n\nPokok: ${angka(k.pokok)}\nCicilan: ${angka(k.cicilan)} per bulan\nSisa: ${angka(k.sisa)}\nTerbayar: ${angka(k.dibayar)}`;
	}
	if (aksi === "riwayat") {
		const r = u.kreditRiwayatV41 || [];
		if (!r.length) return "Belum ada riwayat kredit.";
		return `*Riwayat Kredit*\n\n${r.slice(-10).map((x) => `- ${x.teks}`).join("\n")}`;
	}
	if (!k) return "Tidak ada kredit aktif.";
	if (aksi === "cicil" || aksi === "lunas") {
		const bayar = aksi === "cicil" ? Math.min(k.cicilan, k.sisa) : k.sisa;
		if ((u.money || 0) < bayar) return `Uang tidak cukup. Butuh ${angka(bayar)}, tersedia ${angka(u.money)}.`;
		u.money -= bayar;
		k.sisa -= bayar;
		k.dibayar += bayar;
		(u.kreditRiwayatV41 ||= []).push({ teks: `${aksi} ${angka(bayar)}`, at: Date.now() });
		u.kreditRiwayatV41 = u.kreditRiwayatV41.slice(-20);
		if (k.sisa <= 0) {
			delete u.kreditV41;
			return `Lunas. Pembayaran terakhir ${angka(bayar)}. Kredit selesai.`;
		}
		return `Pembayaran ${angka(bayar)} diterima. Sisa ${angka(k.sisa)}.`;
	}
	return `Aksi kredit tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
