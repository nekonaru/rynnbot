// Kalkulator gizi v40. Estimasi dengan rumus baku, bukan diagnosis medis.

const AKSI = ["kalori", "air", "makro", "langkah", "denyut", "kaloribakar"];
const MET = { jalan: 3.5, lari: 8, sepeda: 6, renang: 7, senam: 5 };

function angka(n, satuan = "") {
	if (!Number.isFinite(n)) return "-";
	return `${n.toLocaleString("id-ID", { maximumFractionDigits: 1 })}${satuan ? " " + satuan : ""}`;
}

const CONTOH = {
	kalori: "gizi kalori l 60 170 25",
	air: "gizi air 60",
	makro: "gizi makro 2000",
	langkah: "gizi langkah 10000 170",
	denyut: "gizi denyut 25",
	kaloribakar: "gizi kaloribakar 60 30 lari",
};

const CATATAN = "Estimasi, bukan diagnosis medis.";

export function daftarGizi() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^gizi/, "");
	if (!aksi) return `*Gizi*\n\nAksi: ${AKSI.join(", ")}\n\nKetik .gizi <aksi> <angka>\nContoh: .${CONTOH.kalori}\n\n${CATATAN}`;
	if (!AKSI.includes(aksi)) return `Aksi gizi tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	const n = b.map((x) => Number(String(x).replace(",", ".")));
	if (aksi === "kalori") {
		const jenis = (b[0] || "").toLowerCase();
		const [berat, tinggi, umur] = [n[1], n[2], n[3]];
		if (!["l", "p"].includes(jenis) || !(berat > 0) || !(tinggi > 0) || !(umur > 0)) return `Format: .${CONTOH.kalori} (l atau p, kg, cm, tahun)`;
		const bmr = 10 * berat + 6.25 * tinggi - 5 * umur + (jenis === "l" ? 5 : -161);
		return `BMR: ${angka(bmr, "kkal/hari")}\nSedentary (x1,2): ${angka(bmr * 1.2, "kkal/hari")}\nRingan (x1,375): ${angka(bmr * 1.375, "kkal/hari")}\n\n${CATATAN}`;
	}
	if (aksi === "air") {
		if (!(n[0] > 0)) return `Format: .${CONTOH.air} (kg)`;
		return `Kebutuhan air sekitar ${angka((n[0] * 30) / 1000, "liter/hari")} (30 ml per kg).\n\n${CATATAN}`;
	}
	if (aksi === "makro") {
		if (!(n[0] > 0)) return `Format: .${CONTOH.makro} (kkal)`;
		const kal = n[0];
		return `Contoh pembagian 30/40/30:\nProtein: ${angka((kal * 0.3) / 4, "g")}\nKarbohidrat: ${angka((kal * 0.4) / 4, "g")}\nLemak: ${angka((kal * 0.3) / 9, "g")}\n\n${CATATAN}`;
	}
	if (aksi === "langkah") {
		if (!(n[0] > 0) || !(n[1] > 0)) return `Format: .${CONTOH.langkah} (langkah, tinggi cm)`;
		return `Perkiraan jarak: ${angka((n[0] * n[1] * 0.413) / 100000, "km")}\n\n${CATATAN}`;
	}
	if (aksi === "denyut") {
		if (!(n[0] > 0) || n[0] > 120) return `Format: .${CONTOH.denyut} (umur)`;
		const maks = 220 - n[0];
		return `Denyut maksimum perkiraan: ${angka(maks, "bpm")}\nZona ringan 50-70%: ${angka(maks * 0.5)}-${angka(maks * 0.7)}\nZona sedang 70-85%: ${angka(maks * 0.7)}-${angka(maks * 0.85)}\nZona berat 85-100%: ${angka(maks * 0.85)}-${angka(maks)}\n\n${CATATAN}`;
	}
	if (aksi === "kaloribakar") {
		const aktivitas = (b[2] || "").toLowerCase();
		if (!(n[0] > 0) || !(n[1] > 0) || !MET[aktivitas]) return `Format: .${CONTOH.kaloribakar} (kg, menit, ${Object.keys(MET).join("|")})`;
		const kal = (MET[aktivitas] * 3.5 * n[0] / 200) * n[1];
		return `Perkiraan terbakar: ${angka(kal, "kkal")} untuk ${aktivitas} ${angka(n[1], "menit")}.\n\n${CATATAN}`;
	}
	return `Aksi gizi tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
