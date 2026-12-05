// Matematika v40. Rumus baku dengan validasi domain.

const AKSI = ["trig", "log", "eksponen", "peluang", "kombinatori", "permutasi", "simpangan", "kuartil", "korelasi", "regresi", "pecahancampur", "pembulatan", "rata", "modusmedian"];

function angka(n) {
	if (!Number.isFinite(n)) return "-";
	return n.toLocaleString("id-ID", { maximumFractionDigits: 6 });
}

function daftarAngka(teks) {
	return String(teks || "")
		.split(/[\s,;]+/)
		.filter((x) => x.trim() !== "")
		.map((x) => Number(String(x).replace(",", ".")))
		.filter((x) => Number.isFinite(x));
}

function faktorial(n) {
	if (!Number.isInteger(n) || n < 0 || n > 170) return null;
	let h = 1;
	for (let i = 2; i <= n; i++) h *= i;
	return h;
}

function kombinasi(n, k) {
	if (!Number.isInteger(n) || !Number.isInteger(k) || n < 0 || k < 0 || k > n) return null;
	const kk = Math.min(k, n - k);
	let h = 1;
	for (let i = 1; i <= kk; i++) h = (h * (n - kk + i)) / i;
	return h;
}

function rata(x) {
	return x.reduce((s, v) => s + v, 0) / x.length;
}

export function daftarMatematika() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^matematika/, "");
	if (!aksi) return `*Matematika*\n\nAksi: ${AKSI.join(", ")}\n\nKetik .matematika <aksi> <angka>\nContoh: .matematika trig sin 30`;
	if (!AKSI.includes(aksi)) return `Aksi matematika tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const bagian = String(text || "").trim().split(/\s+/).filter(Boolean);
	if (aksi === "trig") {
		const fungsi = (bagian[0] || "").toLowerCase();
		const sudut = Number(bagian[1]);
		if (!["sin", "cos", "tan"].includes(fungsi) || !Number.isFinite(sudut)) return "Format: .matematika trig sin|cos|tan <derajat>";
		const rad = (sudut * Math.PI) / 180;
		const hasil = fungsi === "sin" ? Math.sin(rad) : fungsi === "cos" ? Math.cos(rad) : Math.tan(rad);
		return `${fungsi}(${angka(sudut)} derajat) = ${angka(hasil)}`;
	}
	if (aksi === "log") {
		const nilai = Number(bagian[0]);
		const basis = bagian[1] ? Number(bagian[1]) : 10;
		if (!(nilai > 0) || !(basis > 0) || basis === 1) return "Format: .matematika log <nilai > 0> [basis > 0, bukan 1]";
		return `log basis ${angka(basis)} dari ${angka(nilai)} = ${angka(Math.log(nilai) / Math.log(basis))}`;
	}
	if (aksi === "eksponen") {
		const a = Number(bagian[0]);
		const b = Number(bagian[1]);
		if (!Number.isFinite(a) || !Number.isFinite(b)) return "Format: .matematika eksponen <basis> <pangkat>";
		return `${angka(a)} pangkat ${angka(b)} = ${angka(Math.pow(a, b))}`;
	}
	if (aksi === "peluang") {
		const a = Number(bagian[0]);
		const b = Number(bagian[1]);
		if (!(a >= 0) || !(b > 0) || a > b) return "Format: .matematika peluang <kejadian 0..total> <total > 0>";
		return `Peluang ${angka(a)} dari ${angka(b)} = ${angka(a / b)} (${angka((a / b) * 100)} persen)`;
	}
	if (aksi === "kombinatori" || aksi === "permutasi") {
		const n = Number(bagian[0]);
		const k = Number(bagian[1]);
		if (!Number.isInteger(n) || !Number.isInteger(k) || n < 0 || k < 0 || k > n) return `Format: .matematika ${aksi} <n bulat> <k bulat, k <= n>`;
		if (aksi === "kombinatori") return `C(${n}, ${k}) = ${angka(kombinasi(n, k))}`;
		const fn = faktorial(n);
		const fk = faktorial(n - k);
		return `P(${n}, ${k}) = ${angka(fn / fk)}`;
	}
	if (aksi === "simpangan" || aksi === "kuartil") {
		const x = daftarAngka(text);
		if (x.length < 2) return `Format: .matematika ${aksi} <angka> <angka> ...`;
		const r = rata(x);
		const varian = x.reduce((s, v) => s + (v - r) ** 2, 0) / x.length;
		if (aksi === "simpangan") {
			const sampel = Math.sqrt(x.reduce((s, v) => s + (v - r) ** 2, 0) / (x.length - 1));
			return `Rata-rata: ${angka(r)}\nSimpangan baku populasi: ${angka(Math.sqrt(varian))}\nSimpangan baku sampel: ${angka(sampel)}`;
		}
		const urut = [...x].sort((a, b) => a - b);
		const q = (p) => {
			const pos = (urut.length - 1) * p;
			const bawah = Math.floor(pos);
			const atas = Math.ceil(pos);
			return urut[bawah] + (urut[atas] - urut[bawah]) * (pos - bawah);
		};
		return `Q1: ${angka(q(0.25))}\nQ2 (median): ${angka(q(0.5))}\nQ3: ${angka(q(0.75))}`;
	}
	if (aksi === "korelasi" || aksi === "regresi") {
		const [kiri, kanan] = String(text || "").split(";");
		const x = daftarAngka(kiri);
		const y = daftarAngka(kanan);
		if (x.length < 2 || x.length !== y.length) return `Format: .matematika ${aksi} <x1 x2 ...> ; <y1 y2 ...>\nJumlah x dan y harus sama, minimal 2.`;
		const rx = rata(x);
		const ry = rata(y);
		const sx = Math.sqrt(x.reduce((s, v) => s + (v - rx) ** 2, 0));
		const sy = Math.sqrt(y.reduce((s, v) => s + (v - ry) ** 2, 0));
		const kov = x.reduce((s, v, i) => s + (v - rx) * (y[i] - ry), 0);
		const r = sx && sy ? kov / (sx * sy) : 0;
		if (aksi === "korelasi") return `Korelasi Pearson: ${angka(r)} (${Math.abs(r) >= 0.7 ? "kuat" : Math.abs(r) >= 0.4 ? "sedang" : "lemah"})`;
		const b = sx ? kov / (sx * sx) : 0;
		const a = ry - b * rx;
		return `Regresi linear: y = ${angka(a)} + ${angka(b)}x\nKorelasi: ${angka(r)}`;
	}
	if (aksi === "pecahancampur") {
		const t = String(text || "").trim();
		const m = t.match(/^(-?\d+)\s*\/\s*(\d+)$/) || t.match(/^(-?\d+)\s+(\d+)$/);
		if (!m || Number(m[2]) === 0) return "Format: .matematika pecahancampur 7/2 atau 7 2";
		const pembilang = Number(m[1]);
		const penyebut = Number(m[2]);
		const bulat = Math.trunc(pembilang / penyebut);
		const sisa = Math.abs(pembilang % penyebut);
		return sisa === 0 ? `${bulat}` : `${bulat} ${sisa}/${penyebut}`;
	}
	if (aksi === "pembulatan") {
		const [nilai, desimal = 0] = daftarAngka(text);
		if (!Number.isFinite(nilai)) return "Format: .matematika pembulatan 3.14159 [desimal]";
		const d = Math.min(10, Math.max(0, Math.trunc(desimal)));
		return Number(nilai).toFixed(d);
	}
	if (aksi === "rata" || aksi === "modusmedian") {
		const x = daftarAngka(text);
		if (!x.length) return `Format: .matematika ${aksi} <angka...>`;
		const urut = [...x].sort((a, b) => a - b);
		const median = urut.length % 2 ? urut[(urut.length - 1) / 2] : (urut[urut.length / 2 - 1] + urut[urut.length / 2]) / 2;
		if (aksi === "rata") return `Rata-rata: ${angka(rata(x))}\nJumlah: ${angka(x.reduce((s, v) => s + v, 0))}\nData: ${x.length}`;
		const frek = new Map();
		for (const v of x) frek.set(v, (frek.get(v) || 0) + 1);
		const maks = Math.max(...frek.values());
		const modus = [...frek].filter(([, n]) => n === maks).map(([v]) => v);
		return `Median: ${angka(median)}\nModus: ${modus.join(", ")} (${maks}x)\nData: ${x.length}`;
	}
	return `Aksi matematika tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
