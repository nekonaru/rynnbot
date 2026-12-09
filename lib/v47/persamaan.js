// Persamaan v47. Solusi aljabar linear dan kuadrat dari koefisien.

const AKSI = ["linear", "kuadrat", "sistem2", "sistem3"];

function angka(n) {
	if (!Number.isFinite(n)) return "-";
	return n.toLocaleString("id-ID", { maximumFractionDigits: 6 });
}

export function daftarPersamaan() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^persamaan/, "");
	if (!aksi) return `*Persamaan*\n\nAksi: ${AKSI.join(", ")}\n\nlinear: ax + b = c dengan .persamaan linear a b c\nkuadrat: ax2 + bx + c = 0 dengan .persamaan kuadrat a b c\nsistem2: ax + by = c dan dx + ey = f dengan 6 angka\nsistem3: 12 angka untuk x, y, z`;
	if (!AKSI.includes(aksi)) return `Aksi persamaan tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const b = String(text || "").trim().split(/\s+/).filter(Boolean).map(Number);
	if (b.some((x) => !Number.isFinite(x))) return "Masukkan angka yang valid.";
	if (aksi === "linear") {
		const [a, bb, c] = b;
		if (b.length < 3 || a === 0) return "Format: .persamaan linear <a> <b> <c> untuk ax + b = c, a bukan 0.";
		return `x = (${c} - ${bb}) / ${a} = ${angka((c - bb) / a)}`;
	}
	if (aksi === "kuadrat") {
		const [a, bb, c] = b;
		if (b.length < 3 || a === 0) return "Format: .persamaan kuadrat <a> <b> <c>, a bukan 0.";
		const d = bb * bb - 4 * a * c;
		if (d < 0) return `Diskriminan ${angka(d)} < 0: tidak ada akar real.`;
		const x1 = (-bb + Math.sqrt(d)) / (2 * a);
		const x2 = (-bb - Math.sqrt(d)) / (2 * a);
		return `Diskriminan: ${angka(d)}\nx1 = ${angka(x1)}\nx2 = ${angka(x2)}`;
	}
	if (aksi === "sistem2") {
		const [a, bb, c, d, e, f] = b;
		if (b.length < 6) return "Format: .persamaan sistem2 a b c d e f untuk ax + by = c dan dx + ey = f";
		const det = a * e - bb * d;
		if (det === 0) return "Determinan 0: tidak ada solusi tunggal.";
		return `x = ${angka((c * e - bb * f) / det)}\ny = ${angka((a * f - c * d) / det)}`;
	}
	const [a1, b1, c1, d1, a2, b2, c2, d2, a3, b3, c3, d3] = b;
	if (b.length < 12) return "Format: .persamaan sistem3 a1 b1 c1 d1 a2 b2 c2 d2 a3 b3 c3 d3 untuk a1x + b1y + c1z = d1 dan seterusnya.";
	const det = a1 * (b2 * c3 - c2 * b3) - b1 * (a2 * c3 - c2 * a3) + c1 * (a2 * b3 - b2 * a3);
	if (Math.abs(det) < 1e-12) return "Determinan 0: tidak ada solusi tunggal.";
	const dx = d1 * (b2 * c3 - c2 * b3) - b1 * (d2 * c3 - c2 * d3) + c1 * (d2 * b3 - b2 * d3);
	const dy = a1 * (d2 * c3 - c2 * d3) - d1 * (a2 * c3 - c2 * a3) + c1 * (a2 * d3 - d2 * a3);
	const dz = a1 * (b2 * d3 - d2 * b3) - b1 * (a2 * d3 - d2 * a3) + d1 * (a2 * b3 - b2 * a3);
	return `x = ${angka(dx / det)}\ny = ${angka(dy / det)}\nz = ${angka(dz / det)}`;
}
