// Distribusi peluang v41. Rumus baku dengan validasi domain.

const AKSI = ["binomial", "normal", "poisson", "zscore", "persentil"];

function angka(n) {
	if (!Number.isFinite(n)) return "-";
	return n.toLocaleString("id-ID", { maximumFractionDigits: 6 });
}

function faktorial(n) {
	let h = 1;
	for (let i = 2; i <= n; i++) h *= i;
	return h;
}

function kombinasi(n, k) {
	if (k < 0 || k > n) return 0;
	return faktorial(n) / (faktorial(k) * faktorial(n - k));
}

// Aproksimasi error function (Abramowitz dan Stegun 7.1.26).
function erf(x) {
	const t = 1 / (1 + 0.3275911 * Math.abs(x));
	const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
	return x >= 0 ? y : -y;
}

function normalCdf(x, mean, sd) {
	return 0.5 * (1 + erf((x - mean) / (sd * Math.SQRT2)));
}

function daftarAngka(teks) {
	return String(teks || "")
		.split(/[\s,;]+/)
		.filter((x) => x.trim() !== "")
		.map(Number)
		.filter((x) => Number.isFinite(x));
}

const CONTOH = {
	binomial: "distribusi binomial 10 0.5 3",
	normal: "distribusi normal 0 1 1.96",
	poisson: "distribusi poisson 3 2",
	zscore: "distribusi zscore 85 70 10",
	persentil: "distribusi persentil 1 2 3 4 5",
};

export function daftarDistribusi() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^distribusi/, "");
	if (!aksi) return `*Distribusi*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .${CONTOH.binomial}`;
	if (!AKSI.includes(aksi)) return `Aksi distribusi tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const b = String(text || "").trim().split(/[\s,;]+/).filter(Boolean).map(Number);
	if (aksi === "binomial") {
		const [n, p, k] = b;
		if (!Number.isInteger(n) || n < 1 || n > 1000 || !(p >= 0 && p <= 1) || !Number.isInteger(k) || k < 0 || k > n) return `Format: .${CONTOH.binomial} (percobaan, peluang 0..1, keberhasilan)`;
		const hasil = kombinasi(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
		return `P(X = ${k}) = ${angka(hasil)}\nP(X <= ${k}) = ${angka([...Array(k + 1)].reduce((s, _, i) => s + kombinasi(n, i) * Math.pow(p, i) * Math.pow(1 - p, n - i), 0))}`;
	}
	if (aksi === "normal") {
		const satu = b.length === 1;
		const mean = satu ? 0 : (b[0] ?? 0);
		const sd = satu ? 1 : (b[1] ?? 1);
		const x = satu ? b[0] : b[2];
		if (!(sd > 0) || !Number.isFinite(x)) return `Format: .${CONTOH.normal} (rata-rata, simpangan baku > 0, x)`;
		const z = (x - mean) / sd;
		return `Z = ${angka(z)}\nP(X <= ${x}) = ${angka(normalCdf(x, mean, sd))}\nP(X >= ${x}) = ${angka(1 - normalCdf(x, mean, sd))}`;
	}
	if (aksi === "poisson") {
		const [lambda, k] = b;
		if (!(lambda > 0) || !Number.isInteger(k) || k < 0) return `Format: .${CONTOH.poisson} (lambda > 0, kejadian)`;
		let p = 0;
		for (let i = 0; i <= k; i++) p += (Math.exp(-lambda) * Math.pow(lambda, i)) / faktorial(i);
		return `P(X = ${k}) = ${angka((Math.exp(-lambda) * Math.pow(lambda, k)) / faktorial(k))}\nP(X <= ${k}) = ${angka(p)}`;
	}
	if (aksi === "zscore") {
		const [x, mean, sd] = b;
		if (![x, mean, sd].every(Number.isFinite) || !(sd > 0)) return `Format: .${CONTOH.zscore} (nilai, rata-rata, simpangan baku > 0)`;
		const z = (x - mean) / sd;
		return `Z = ${angka(z)}\nPersentil perkiraan: ${angka(normalCdf(x, mean, sd) * 100)}`;
	}
	const data = daftarAngka(text);
	if (data.length < 2) return `Format: .${CONTOH.persentil} (minimal 2 angka)`;
	const urut = [...data].sort((a, b) => a - b);
	const q = (p) => {
		const pos = (urut.length - 1) * p;
		const bawah = Math.floor(pos);
		const atas = Math.ceil(pos);
		return urut[bawah] + (urut[atas] - urut[bawah]) * (pos - bawah);
	};
	return `P25: ${angka(q(0.25))}\nP50: ${angka(q(0.5))}\nP75: ${angka(q(0.75))}\nP90: ${angka(q(0.9))}`;
}
