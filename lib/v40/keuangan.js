// Simulator keuangan v40. Semua hasil adalah estimasi, bukan nasihat keuangan.

const AKSI = ["bunga", "darurat", "pensiun", "zakat", "kpr", "tabungan"];

function angka(n, satuan = "") {
	if (!Number.isFinite(n)) return "-";
	return `${Math.round(n).toLocaleString("id-ID")}${satuan ? " " + satuan : ""}`;
}

function persen(n) {
	if (!Number.isFinite(n)) return "-";
	return `${n.toLocaleString("id-ID", { maximumFractionDigits: 2 })} persen`;
}

const CONTOH = {
	bunga: "keuangan bunga 1000000 6 5",
	darurat: "keuangan darurat 3000000",
	pensiun: "keuangan pensiun 25 55 5000000 4",
	zakat: "keuangan zakat 200000000 1500000",
	kpr: "keuangan kpr 500000000 8 15",
	tabungan: "keuangan tabungan 24000000 12",
};

const CATATAN = "Simulasi, bukan nasihat keuangan.";

export function daftarKeuangan() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^keuangan/, "");
	if (!aksi) return `*Keuangan*\n\nAksi: ${AKSI.join(", ")}\n\nKetik .keuangan <aksi> <angka>\nContoh: .${CONTOH.bunga}\n\n${CATATAN}`;
	if (!AKSI.includes(aksi)) return `Aksi keuangan tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const b = String(text || "").trim().split(/\s+/).map((x) => Number(String(x).replace(",", "."))).filter((x) => Number.isFinite(x));
	if (aksi === "bunga") {
		const [pokok, rate, tahun, n = 12] = b;
		if (!(pokok > 0) || !(rate >= 0) || !(tahun > 0) || !(n > 0)) return `Format: .${CONTOH.bunga} (pokok, persen per tahun, tahun, [frekuensi])`;
		const r = rate / 100;
		const hasil = pokok * Math.pow(1 + r / n, n * tahun);
		return `Pokok ${angka(pokok)}\nBunga majemuk ${persen(rate)} selama ${tahun} tahun\nHasil akhir: ${angka(hasil)}\nBunga total: ${angka(hasil - pokok)}\n\n${CATATAN}`;
	}
	if (aksi === "darurat") {
		const bulanan = b[0];
		if (!(bulanan > 0)) return `Format: .${CONTOH.darurat} (pengeluaran bulanan)`;
		return `Dana darurat:\n3 bulan: ${angka(bulanan * 3)}\n6 bulan: ${angka(bulanan * 6)}\n12 bulan: ${angka(bulanan * 12)}\n\n${CATATAN}`;
	}
	if (aksi === "pensiun") {
		const [usia, usiaPensiun, biaya, inflasi = 4] = b;
		if (!(usia > 0) || !(usiaPensiun > usia) || !(biaya > 0)) return `Format: .${CONTOH.pensiun} (usia, usia pensiun, biaya bulanan, [inflasi persen])`;
		const tahun = usiaPensiun - usia;
		const biayaNanti = biaya * Math.pow(1 + inflasi / 100, tahun);
		const korpus = biayaNanti * 12 * 25;
		return `Tahun menuju pensiun: ${tahun}\nPerkiraan biaya bulanan saat pensiun: ${angka(biayaNanti)}\nPerkiraan korpus (aturan 4 persen): ${angka(korpus)}\n\n${CATATAN}`;
	}
	if (aksi === "zakat") {
		const [harta, hargaEmas] = b;
		if (!(harta > 0) || !(hargaEmas > 0)) return `Format: .${CONTOH.zakat} (harta, harga emas per gram)`;
		const nisab = 85 * hargaEmas;
		const wajib = harta >= nisab;
		return `Nisab (85 gram emas): ${angka(nisab)}\nHarta: ${angka(harta)}\nStatus: ${wajib ? "mencapai nisab" : "belum mencapai nisab"}\nZakat 2,5 persen: ${angka(wajib ? harta * 0.025 : 0)}\n\nEstimasi. Aturan dan kondisi harta bisa berbeda, konsultasikan ke ahlinya.`;
	}
	if (aksi === "kpr") {
		const [pokok, rate, tahun] = b;
		if (!(pokok > 0) || !(rate >= 0) || !(tahun > 0)) return `Format: .${CONTOH.kpr} (pokok, bunga tahunan persen, tahun)`;
		const r = rate / 100 / 12;
		const n = tahun * 12;
		const cicilan = r > 0 ? (pokok * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : pokok / n;
		const total = cicilan * n;
		return `Cicilan per bulan: ${angka(cicilan)}\nTotal bayar: ${angka(total)}\nTotal bunga: ${angka(total - pokok)}\n\n${CATATAN}`;
	}
	if (aksi === "tabungan") {
		const [target, bulan] = b;
		if (!(target > 0) || !(bulan > 0)) return `Format: .${CONTOH.tabungan} (target, jumlah bulan)`;
		return `Target: ${angka(target)}\nWaktu: ${bulan} bulan\nPerlu disisihkan: ${angka(target / bulan)} per bulan\n\n${CATATAN}`;
	}
	return `Aksi keuangan tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
