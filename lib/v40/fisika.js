// Fisika v40. Rumus baku dengan satuan SI.

const AKSI = ["kecepatan", "gaya", "energi", "daya", "tekanan", "massajenis", "kalor", "gelombang", "ohm", "optik", "lensa", "momentum", "usaha", "gravitasi"];

function angka(n, satuan = "") {
	if (!Number.isFinite(n)) return "-";
	return `${n.toLocaleString("id-ID", { maximumFractionDigits: 4 })}${satuan ? " " + satuan : ""}`;
}

const CONTOH = {
	kecepatan: "fisika kecepatan 100 20",
	gaya: "fisika gaya 10 2",
	energi: "fisika energi 2 10",
	daya: "fisika daya 500 10",
	tekanan: "fisika tekanan 100 2",
	massajenis: "fisika massajenis 2 0.5",
	kalor: "fisika kalor 2 10",
	gelombang: "fisika gelombang 50 2",
	ohm: "fisika ohm 12 2",
	optik: "fisika optik 10 30",
	lensa: "fisika lensa 10 30",
	momentum: "fisika momentum 2 5",
	usaha: "fisika usaha 10 3",
	gravitasi: "fisika gravitasi 5.97e24 1000 6.37e6",
};

export function daftarFisika() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^fisika/, "");
	if (!aksi) return `*Fisika*\n\nAksi: ${AKSI.join(", ")}\n\nKetik .fisika <aksi> <angka> <angka>\nContoh: .${CONTOH.kecepatan}`;
	if (!AKSI.includes(aksi)) return `Aksi fisika tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const b = String(text || "").trim().split(/\s+/).map((x) => Number(String(x).replace(",", "."))).filter((x) => Number.isFinite(x));
	if (!b.length) return `Format: .${CONTOH[aksi]}`;
	if (aksi === "kecepatan") {
		if (b.length < 2 || b[1] <= 0) return `Format: .${CONTOH.kecepatan} (meter, detik)`;
		return `Kecepatan = ${angka(b[0] / b[1], "m/s")} (${angka((b[0] / b[1]) * 3.6, "km/jam")})`;
	}
	if (aksi === "gaya") {
		if (b.length < 2) return `Format: .${CONTOH.gaya} (kg, m/s2)`;
		return `Gaya = ${angka(b[0] * b[1], "N")}`;
	}
	if (aksi === "energi") {
		if (b.length < 2) return `Format: .${CONTOH.energi} (kg, m/s)`;
		return `Energi kinetik = ${angka(0.5 * b[0] * b[1] * b[1], "J")}`;
	}
	if (aksi === "daya") {
		if (b.length < 2 || b[1] <= 0) return `Format: .${CONTOH.daya} (joule, detik)`;
		return `Daya = ${angka(b[0] / b[1], "W")}`;
	}
	if (aksi === "tekanan") {
		if (b.length < 2 || b[1] <= 0) return `Format: .${CONTOH.tekanan} (newton, m2)`;
		return `Tekanan = ${angka(b[0] / b[1], "Pa")}`;
	}
	if (aksi === "massajenis") {
		if (b.length < 2 || b[1] <= 0) return `Format: .${CONTOH.massajenis} (kg, m3)`;
		return `Massa jenis = ${angka(b[0] / b[1], "kg/m3")}`;
	}
	if (aksi === "kalor") {
		if (b.length < 2) return `Format: .${CONTOH.kalor} (kg, deltaT) atau tambah kalor jenis`;
		const c = b[2] || 4200;
		return `Kalor = ${angka(b[0] * c * b[1], "J")} (kalor jenis ${angka(c, "J/kg.C")})`;
	}
	if (aksi === "gelombang") {
		if (b.length < 2) return `Format: .${CONTOH.gelombang} (Hz, meter)`;
		return `Cepat rambat = ${angka(b[0] * b[1], "m/s")}`;
	}
	if (aksi === "ohm") {
		if (b.length < 2 || b[1] <= 0) return `Format: .${CONTOH.ohm} (volt, ampere)`;
		return `Hambatan = ${angka(b[0] / b[1], "ohm")}\nDaya = ${angka(b[0] * b[1], "W")}`;
	}
	if (aksi === "optik" || aksi === "lensa") {
		if (b.length < 2 || b[0] === 0 || b[1] === b[0]) return `Format: .${CONTOH.optik} (jarak fokus, jarak benda)`;
		const f = b[0];
		const s = b[1];
		const s2 = 1 / (1 / f - 1 / s);
		const perbesaran = -s2 / s;
		return `Jarak bayangan = ${angka(s2, "cm")}\nPerbesaran = ${angka(perbesaran, "x")}\n${s2 > 0 ? "Bayangan nyata terbalik." : "Bayangan maya tegak."}`;
	}
	if (aksi === "momentum") {
		if (b.length < 2) return `Format: .${CONTOH.momentum} (kg, m/s)`;
		return `Momentum = ${angka(b[0] * b[1], "kg.m/s")}`;
	}
	if (aksi === "usaha") {
		if (b.length < 2) return `Format: .${CONTOH.usaha} (newton, meter)`;
		return `Usaha = ${angka(b[0] * b[1], "J")}`;
	}
	if (aksi === "gravitasi") {
		if (b.length < 3 || b[2] <= 0) return `Format: .${CONTOH.gravitasi} (massa1 kg, massa2 kg, jarak m)`;
		const G = 6.674e-11;
		return `Gaya gravitasi = ${angka((G * b[0] * b[1]) / (b[2] * b[2]), "N")}`;
	}
	return `Aksi fisika tidak dikenal. Pilihan: ${AKSI.join(", ")}`;

}
