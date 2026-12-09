// Polinom v47. Koefisien dari derajat tertinggi, dipisah spasi.

const AKSI = ["akar", "diskriminan", "turunan", "integral", "nilai", "faktor"];

function angka(n) {
	if (!Number.isFinite(n)) return "-";
	return n.toLocaleString("id-ID", { maximumFractionDigits: 6 });
}

function koef(teks) {
	return String(teks || "").trim().split(/\s+/).filter(Boolean).map(Number).filter((x) => Number.isFinite(x));
}

function tulis(k) {
	const derajat = k.length - 1;
	const bagian = [];
	k.forEach((c, i) => {
		if (!c) return;
		const p = derajat - i;
		const tanda = bagian.length ? (c < 0 ? " - " : " + ") : c < 0 ? "-" : "";
		const abs = Math.abs(c);
		const koefTeks = abs === 1 && p > 0 ? "" : String(abs);
		bagian.push(`${tanda}${koefTeks}${p > 0 ? "x" : ""}${p > 1 ? `^${p}` : ""}`);
	});
	return bagian.join("") || "0";
}

export function daftarPolinom() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^polinom/, "");
	if (!aksi) return `*Polinom*\n\nAksi: ${AKSI.join(", ")}\n\nKoefisien dari derajat tertinggi. Contoh x^2 - 3x + 2 adalah 1 -3 2.\n.polinom akar 1 -3 2\n.polinom nilai 1 -3 2 | 5\n.polinom turunan 1 -3 2`;
	if (!AKSI.includes(aksi)) return `Aksi polinom tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	if (aksi === "nilai") {
		const [kiri, kanan] = String(text || "").split("|");
		const k = koef(kiri);
		const x = Number(kanan);
		if (!k.length || !Number.isFinite(x)) return "Format: .polinom nilai <koefisien> | <x>";
		let hasil = 0;
		for (const c of k) hasil = hasil * x + c;
		return `P(${angka(x)}) = ${angka(hasil)} untuk P(x) = ${tulis(k)}`;
	}
	const k = koef(text);
	if (!k.length) return `Masukkan koefisien. Contoh: .polinom ${aksi} 1 -3 2`;
	if (aksi === "diskriminan") {
		if (k.length !== 3) return "Diskriminan butuh 3 koefisien ax2 + bx + c.";
		const [a, b, c] = k;
		return `D = b2 - 4ac = ${angka(b * b - 4 * a * c)}`;
	}
	if (aksi === "turunan") {
		const hasil = k.slice(0, -1).map((c, i) => c * (k.length - 1 - i));
		return `P(x) = ${tulis(k)}\nP'(x) = ${tulis(hasil.length ? hasil : [0])}`;
	}
	if (aksi === "integral") {
		const derajat = k.length - 1;
		const hasil = [...k.map((c, i) => c / (derajat - i + 1)), 0];
		return `P(x) = ${tulis(k)}\nIntegral = ${tulis(hasil)} + C`;
	}
	if (aksi === "akar" || aksi === "faktor") {
		if (k.length === 2) return `Akar: x = ${angka(-k[1] / k[0])}`;
		if (k.length !== 3) return "Akar dan faktor saat ini untuk derajat 1 dan 2.";
		const [a, b, c] = k;
		const d = b * b - 4 * a * c;
		if (d < 0) return `Diskriminan ${angka(d)}: tidak ada akar real.`;
		const x1 = (-b + Math.sqrt(d)) / (2 * a);
		const x2 = (-b - Math.sqrt(d)) / (2 * a);
		if (aksi === "akar") return `Akar: x1 = ${angka(x1)}, x2 = ${angka(x2)}`;
		return `Faktor: ${angka(a)}(x - ${angka(x1)})(x - ${angka(x2)})`;
	}
	return `Aksi polinom tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
