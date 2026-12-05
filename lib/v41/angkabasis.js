// Konversi basis bilangan v41.

const AKSI = ["biner", "oktal", "desimal", "heksa", "romawi"];
const ROMAWI = [
	[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
	[50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
];

function angka(teks) {
	const s = String(teks || "").trim().replace(/^0x/i, "0x").replace(/^0b/i, "0b").replace(/^0o/i, "0o");
	const n = Number(s);
	return Number.isSafeInteger(n) && n >= 0 ? n : null;
}

function keRomawi(n) {
	if (!Number.isSafeInteger(n) || n < 1 || n > 3999) return null;
	let sisa = n;
	let hasil = "";
	for (const [nilai, simbol] of ROMAWI) {
		while (sisa >= nilai) {
			hasil += simbol;
			sisa -= nilai;
		}
	}
	return hasil;
}

function dariRomawi(teks) {
	const s = String(teks || "").toUpperCase().trim();
	if (!/^[MDCLXVI]+$/.test(s)) return null;
	const peta = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
	let total = 0;
	for (let i = 0; i < s.length; i++) {
		const kini = peta[s[i]];
		const lanjut = peta[s[i + 1]] || 0;
		total += kini < lanjut ? -kini : kini;
	}
	return total > 0 ? total : null;
}

export function daftarAngkabasis() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^angkabasis/, "");
	if (!aksi) return `*Angka Basis*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .angkabasis biner 255\n.angkabasis romawi 1994\n.angkabasis desimal MCMXCIV`;
	if (!AKSI.includes(aksi)) return `Aksi basis tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const t = String(text || "").trim().split(/\s+/)[0];
	if (!t) return `Masukkan angkanya. Contoh: .angkabasis ${aksi} 255`;
	if (aksi === "romawi") {
		const hasil = keRomawi(angka(t));
		return hasil ? `${angka(t)} = ${hasil}` : "Romawi hanya untuk bilangan bulat 1 sampai 3999.";
	}
	if (aksi === "desimal" && /^[MDCLXVI]+$/i.test(t)) {
		const hasil = dariRomawi(t);
		return hasil ? `${t.toUpperCase()} = ${hasil}` : "Angka romawi tidak valid.";
	}
	const n = angka(t);
	if (n === null) return "Masukkan bilangan bulat tidak negatif. Basis lain bisa dengan awalan 0x, 0b, atau 0o.";
	if (aksi === "biner") return `${n} = ${n.toString(2)} (biner)`;
	if (aksi === "oktal") return `${n} = ${n.toString(8)} (oktal)`;
	if (aksi === "heksa") return `${n} = ${n.toString(16).toUpperCase()} (heksa)`;
	return `${n} = ${n} (desimal)`;
}
