// Kalkulus numerik v50. Memakai evaluator ekspresi yang sama.

import { evaluasi } from "./ekspresi.js";

const AKSI = ["limit", "turunan", "integral", "deret", "maksimum"];

function nilai(ekspresi, x) {
	try {
		const v = evaluasi(ekspresi, x);
		return Number.isFinite(v) ? v : NaN;
	} catch {
		return NaN;
	}
}

function angka(n) {
	if (!Number.isFinite(n)) return "-";
	return n.toLocaleString("id-ID", { maximumFractionDigits: 6 });
}

export function daftarKalkulus() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^kalkulus/, "");
	if (!aksi) return `*Kalkulus*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .kalkulus turunan x^2 3\n.kalkulus integral x 0 2\n.kalkulus limit sin(x)/x 0\n.kalkulus deret 1/x 10\n.kalkulus maksimum 4x-x^2 0 5`;
	if (!AKSI.includes(aksi)) return `Aksi kalkulus tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const t = String(text || "").trim();
	if (!t) return `Masukkan ekspresi. Contoh: .kalkulus ${aksi} x^2 1`;
	let ekspresi = t;
	let angkaArg = [];
	const pipa = t.split("|");
	if (pipa.length === 2) {
		ekspresi = pipa[0].trim();
		angkaArg = pipa[1].trim().split(/\s+/).map(Number).filter((x) => Number.isFinite(x));
	} else {
		const bagian = t.match(/^(.*?)\s+(-?[\d.]+(?:\s+-?[\d.]+)*)$/);
		if (bagian && /[a-z]/i.test(bagian[1])) {
			ekspresi = bagian[1].trim();
			angkaArg = bagian[2].split(/\s+/).map(Number);
		}
	}
	if (aksi === "limit") {
		const x = angkaArg[0] ?? 0;
		const h = 1e-6;
		const kiri = nilai(ekspresi, x - h);
		const kanan = nilai(ekspresi, x + h);
		return `limit x mendekati ${x}: ${angka((kiri + kanan) / 2)} (kiri ${angka(kiri)}, kanan ${angka(kanan)})`;
	}
	if (aksi === "turunan") {
		const x = angkaArg[0] ?? 0;
		const h = 1e-6;
		return `Turunan di x = ${x}: ${angka((nilai(ekspresi, x + h) - nilai(ekspresi, x - h)) / (2 * h))}`;
	}
	if (aksi === "integral") {
		const [a, b] = angkaArg;
		if (!Number.isFinite(a) || !Number.isFinite(b)) return "Format: .kalkulus integral <ekspresi> <a> <b>";
		const n = 1000;
		const h = (b - a) / n;
		let total = 0;
		for (let i = 0; i <= n; i++) {
			const x = a + i * h;
			const v = nilai(ekspresi, x);
			if (!Number.isFinite(v)) continue;
			total += v * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2);
		}
		return `Integral dari ${a} sampai ${b}: ${angka((total * h) / 3)} (Simpson, ${n} bagian)`;
	}
	if (aksi === "deret") {
		const n = Math.min(100000, Math.max(1, Math.floor(angkaArg[0] || 10)));
		let total = 0;
		let valid = 0;
		for (let i = 1; i <= n; i++) {
			const v = nilai(ekspresi, i);
			if (Number.isFinite(v)) {
				total += v;
				valid++;
			}
		}
		return `Jumlah n=1 sampai ${n}: ${angka(total)} (${valid} suku valid)`;
	}
	const [a, b] = angkaArg;
	if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) return "Format: .kalkulus maksimum <ekspresi> <a> <b>";
	let maks = -Infinity;
	let xMaks = a;
	const n = 1000;
	for (let i = 0; i <= n; i++) {
		const x = a + ((b - a) * i) / n;
		const v = nilai(ekspresi, x);
		if (v > maks) {
			maks = v;
			xMaks = x;
		}
	}
	return `Maksimum perkiraan: ${angka(maks)} di x = ${angka(xMaks)}`;
}
