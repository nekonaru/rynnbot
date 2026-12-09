// Analisis data v50. Statistik deskriptif dari daftar angka.

const AKSI = ["ringkas", "outlier", "tren", "modus", "sebaran"];

function daftar(teks) {
	return String(teks || "")
		.split(/[\s,;]+/)
		.filter((x) => x.trim() !== "")
		.map(Number)
		.filter((x) => Number.isFinite(x));
}

function rata(x) {
	return x.reduce((s, v) => s + v, 0) / x.length;
}

function median(x) {
	const u = [...x].sort((a, b) => a - b);
	const t = u.length;
	return t % 2 ? u[(t - 1) / 2] : (u[t / 2 - 1] + u[t / 2]) / 2;
}

function kuartil(x, p) {
	const u = [...x].sort((a, b) => a - b);
	const pos = (u.length - 1) * p;
	const bawah = Math.floor(pos);
	const atas = Math.ceil(pos);
	return u[bawah] + (u[atas] - u[bawah]) * (pos - bawah);
}

function angka(n) {
	if (!Number.isFinite(n)) return "-";
	return n.toLocaleString("id-ID", { maximumFractionDigits: 4 });
}

export function daftarAnalisis() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^analisis/, "");
	if (!aksi) return `*Analisis*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .analisis ringkas 1 2 3 4 5\n.analisis outlier 1 2 3 100`;
	if (!AKSI.includes(aksi)) return `Aksi analisis tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const x = daftar(text);
	if (!x.length) return "Masukkan angka, contoh: .analisis ringkas 1 2 3";
	const n = x.length;
	const r = rata(x);
	if (aksi === "ringkas") return `Jumlah: ${n}\nMin: ${angka(Math.min(...x))}\nMaks: ${angka(Math.max(...x))}\nRata-rata: ${angka(r)}\nMedian: ${angka(median(x))}`;
	if (aksi === "modus") {
		const hitung = new Map();
		for (const v of x) hitung.set(v, (hitung.get(v) || 0) + 1);
		const maks = Math.max(...hitung.values());
		const modus = [...hitung].filter(([, c]) => c === maks).map(([v]) => v);
		return `Modus: ${modus.join(", ")} (${maks} kali)`;
	}
	if (aksi === "sebaran") {
		const q1 = kuartil(x, 0.25);
		const q3 = kuartil(x, 0.75);
		const varian = x.reduce((s, v) => s + (v - r) ** 2, 0) / Math.max(1, n - 1);
		return `Ragam: ${angka(varian)}\nSimpangan baku: ${angka(Math.sqrt(varian))}\nJangkauan: ${angka(Math.max(...x) - Math.min(...x))}\nQ1: ${angka(q1)}\nQ3: ${angka(q3)}\nIQR: ${angka(q3 - q1)}`;
	}
	if (aksi === "outlier") {
		const q1 = kuartil(x, 0.25);
		const q3 = kuartil(x, 0.75);
		const iqr = q3 - q1;
		const bawah = q1 - 1.5 * iqr;
		const atas = q3 + 1.5 * iqr;
		const outlier = x.filter((v) => v < bawah || v > atas);
		return outlier.length ? `Pagar: ${angka(bawah)} sampai ${angka(atas)}\nOutlier: ${outlier.join(" ")}` : `Tidak ada outlier. Pagar ${angka(bawah)} sampai ${angka(atas)}.`;
	}
	if (aksi === "tren") {
		if (n < 2) return "Butuh minimal 2 angka untuk tren.";
		const xs = x.map((_, i) => i);
		const rx = rata(xs);
		const kov = xs.reduce((s, v, i) => s + (v - rx) * (x[i] - r), 0);
		const sx = xs.reduce((s, v) => s + (v - rx) ** 2, 0);
		const b = sx ? kov / sx : 0;
		return `Kemiringan: ${angka(b)} per langkah\nArah: ${b > 0 ? "naik" : b < 0 ? "turun" : "datar"}\nRata-rata: ${angka(r)}`;
	}
	return `Aksi analisis tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
