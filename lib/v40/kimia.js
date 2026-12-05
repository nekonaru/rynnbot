// Kimia v40. Perhitungan dari input pengguna, tanpa tabel data karangan.

const AKSI = ["mol", "molaritas", "pengenceran", "ph", "gasideal"];
const R = 0.082057;

function angka(n) {
	if (!Number.isFinite(n)) return "-";
	return n.toLocaleString("id-ID", { maximumFractionDigits: 6 });
}

const CONTOH = {
	mol: "kimia mol 18 18",
	molaritas: "kimia molaritas 0.5 2",
	pengenceran: "kimia pengenceran 2 100 500",
	ph: "kimia ph 0.0001",
	gasideal: "kimia gasideal 1 300 24.5",
};

export function daftarKimia() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^kimia/, "");
	if (!aksi) return `*Kimia*\n\nAksi: ${AKSI.join(", ")}\n\nKetik .kimia <aksi> <angka>\nContoh: .${CONTOH.mol}`;
	if (!AKSI.includes(aksi)) return `Aksi kimia tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const b = String(text || "").trim().split(/\s+/).map((x) => Number(String(x).replace(",", "."))).filter((x) => Number.isFinite(x));
	if (!b.length) return `Format: .${CONTOH[aksi]}`;
	if (aksi === "mol") {
		if (b.length < 2 || b[1] <= 0) return `Format: .${CONTOH.mol} (massa gram, Mr)`;
		return `Mol = ${angka(b[0] / b[1])} mol`;
	}
	if (aksi === "molaritas") {
		if (b.length < 2 || b[1] <= 0) return `Format: .${CONTOH.molaritas} (mol, liter)`;
		return `Molaritas = ${angka(b[0] / b[1])} M`;
	}
	if (aksi === "pengenceran") {
		if (b.length < 3 || b[2] <= 0) return `Format: .${CONTOH.pengenceran} (M1, V1, V2)`;
		return `M2 = ${angka((b[0] * b[1]) / b[2])} M (M1 V1 = M2 V2)`;
	}
	if (aksi === "ph") {
		if (!(b[0] > 0)) return `Format: .${CONTOH.ph} (konsentrasi H+ > 0)`;
		return `pH = ${angka(-Math.log10(b[0]))}`;
	}
	if (aksi === "gasideal") {
		if (b.length < 3 || b[2] <= 0) return `Format: .${CONTOH.gasideal} (mol, Kelvin, liter)`;
		return `Tekanan = ${angka((b[0] * R * b[1]) / b[2])} atm (PV = nRT)`;
	}
	return `Aksi kimia tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
