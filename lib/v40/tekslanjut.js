// Transformasi teks lanjutan v40.

function kata(teks) {
	return String(teks || "").trim().split(/\s+/).filter(Boolean);
}

const AKSI = ["judul", "kapital", "kecil", "snake", "kebab", "camel", "pascal", "sortbaris", "unik", "hitungkata", "ganti", "potongbaris"];

export function daftarTeks() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^teks/, "");
	if (!aksi) return `*Teks*\n\nAksi: ${AKSI.join(", ")}\n\nKetik .teks <aksi> <teks>\nContoh: .teks judul halo dunia`;
	if (!AKSI.includes(aksi)) return `Aksi teks tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const t = String(text || "");
	if (!t.trim()) return `Masukkan teksnya. Contoh: .teks ${aksi} halo dunia`;
	if (aksi === "judul") return kata(t).map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
	if (aksi === "kapital") return t.toUpperCase();
	if (aksi === "kecil") return t.toLowerCase();
	if (aksi === "snake") return t.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
	if (aksi === "kebab") return t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
	if (aksi === "camel") return kata(t).map((w, i) => (i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())).join("");
	if (aksi === "pascal") return kata(t).map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join("");
	if (aksi === "sortbaris") return t.split("\n").sort((a, b) => a.localeCompare(b, "id")).join("\n");
	if (aksi === "unik") return [...new Set(t.split("\n"))].join("\n");
	if (aksi === "hitungkata") {
		const baris = t.split("\n");
		return `Kata: ${kata(t).length}\nKarakter: ${t.length}\nBaris: ${baris.length}`;
	}
	if (aksi === "ganti") {
		const bagian = t.split("|").map((x) => x.trim());
		if (bagian.length < 3) return "Format: .teks ganti <cari> | <ganti> | <teks>";
		return bagian[2].split(bagian[0]).join(bagian[1]);
	}
	if (aksi === "potongbaris") {
		const bagian = t.split("|").map((x) => x.trim());
		const lebar = Number(bagian[0]);
		if (!Number.isInteger(lebar) || lebar < 10 || lebar > 200 || !bagian[1]) return "Format: .teks potongbaris <lebar 10-200> | <teks>";
		const hasil = [];
		let sisa = bagian[1];
		while (sisa.length > lebar) {
			let potong = sisa.lastIndexOf(" ", lebar);
			if (potong < 1) potong = lebar;
			hasil.push(sisa.slice(0, potong).trim());
			sisa = sisa.slice(potong).trim();
		}
		if (sisa) hasil.push(sisa);
		return hasil.join("\n");
	}
	return `Aksi teks tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
