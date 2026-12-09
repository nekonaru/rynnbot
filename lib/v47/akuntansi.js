// Akuntansi v47. Perhitungan dasar pembukuan dari angka pengguna.

const AKSI = ["jurnal", "buku", "neraca", "labarugi", "aruskas", "rasio"];

function angka(teks) {
	return String(teks || "")
		.split(/[\s,;]+/)
		.filter((x) => x.trim() !== "")
		.map(Number)
		.filter((x) => Number.isFinite(x));
}

function format(n) {
	if (!Number.isFinite(n)) return "-";
	return n.toLocaleString("id-ID", { maximumFractionDigits: 2 });
}

export function daftarAkuntansi() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^akuntansi/, "");
	if (!aksi) return `*Akuntansi*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .akuntansi jurnal 1000 500 ; 1500\n.akuntansi neraca 5000 ; 2000\n.akuntansi labarugi 5000 1000 500`;
	if (!AKSI.includes(aksi)) return `Aksi akuntansi tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const t = String(text || "").trim();
	if (!t) return `Masukkan angkanya. Contoh: .akuntansi ${aksi} ...`;
	if (aksi === "jurnal") {
		const [d, k] = t.split(";");
		const debit = angka(d);
		const kredit = angka(k);
		if (!debit.length || !kredit.length) return "Format: .akuntansi jurnal <debit...> ; <kredit...>";
		const sd = debit.reduce((s, x) => s + x, 0);
		const sk = kredit.reduce((s, x) => s + x, 0);
		return `Total debit: ${format(sd)}\nTotal kredit: ${format(sk)}\nStatus: ${Math.abs(sd - sk) < 0.01 ? "seimbang" : "tidak seimbang, selisih " + format(sd - sk)}`;
	}
	if (aksi === "buku") {
		const x = angka(t);
		if (!x.length) return "Format: .akuntansi buku <saldo awal> <mutasi...>\nMutasi negatif untuk pengeluaran.";
		return `Saldo akhir: ${format(x.reduce((s, v) => s + v, 0))}`;
	}
	if (aksi === "neraca") {
		const [a, k] = t.split(";");
		const aset = angka(a).reduce((s, x) => s + x, 0);
		const kewajiban = angka(k).reduce((s, x) => s + x, 0);
		return `Aset: ${format(aset)}\nKewajiban: ${format(kewajiban)}\nEkuitas: ${format(aset - kewajiban)}`;
	}
	if (aksi === "labarugi") {
		const x = angka(t);
		if (!x.length) return "Format: .akuntansi labarugi <pendapatan> <beban...>";
		const laba = x[0] - x.slice(1).reduce((s, v) => s + v, 0);
		return `Pendapatan: ${format(x[0])}\nBeban: ${format(x.slice(1).reduce((s, v) => s + v, 0))}\nLaba bersih: ${format(laba)}`;
	}
	if (aksi === "aruskas") {
		const [masuk, keluar] = t.split(";");
		const m = angka(masuk).reduce((s, x) => s + x, 0);
		const k = angka(keluar).reduce((s, x) => s + x, 0);
		return `Kas masuk: ${format(m)}\nKas keluar: ${format(k)}\nArus kas bersih: ${format(m - k)}`;
	}
	if (aksi === "rasio") {
		const [al, ul, totalUtang, ekuitas] = angka(t);
		if (![al, ul, totalUtang, ekuitas].every((x) => Number.isFinite(x))) return "Format: .akuntansi rasio <aset lancar> <utang lancar> <total utang> <ekuitas>";
		return `Rasio lancar: ${format(ul ? al / ul : NaN)}\nRasio utang terhadap ekuitas: ${format(ekuitas ? totalUtang / ekuitas : NaN)}`;
	}
	return `Aksi akuntansi tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
