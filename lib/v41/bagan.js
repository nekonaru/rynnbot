// Bagan teks v41. Grafik sederhana dari daftar angka.

const AKSI = ["batang", "garis", "lingkar", "banding", "sparkline"];

function angkaList(teks) {
	return String(teks || "")
		.split(/[\s,;]+/)
		.filter((x) => x.trim() !== "")
		.map(Number)
		.filter((x) => Number.isFinite(x) && x >= 0);
}

function batang(data, lebar = 20) {
	const maks = Math.max(...data);
	return data.map((x, i) => `${String(i + 1).padStart(2)} ${"#".repeat(Math.round((x / maks) * lebar)).padEnd(lebar)} ${x}`).join("\n");
}

function garis(data, tinggi = 8) {
	const maks = Math.max(...data);
	const min = Math.min(...data);
	const span = maks - min || 1;
	const baris = Array.from({ length: tinggi }, () => Array(data.length).fill(" "));
	data.forEach((x, i) => {
		const y = tinggi - 1 - Math.round(((x - min) / span) * (tinggi - 1));
		baris[y][i] = "*";
	});
	return baris.map((r) => r.join("")).join("\n") + `\nmin ${min} maks ${maks}`;
}

function lingkar(data) {
	const total = data.reduce((s, x) => s + x, 0) || 1;
	return data.map((x, i) => {
		const persen = (x / total) * 100;
		return `${i + 1}. ${"#".repeat(Math.round(persen / 5)).padEnd(20)} ${persen.toFixed(1)} persen`;
	}).join("\n");
}

export function daftarBagan() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^bagan/, "");
	if (!aksi) return `*Bagan*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .bagan batang 3 7 2 9\n.bagan garis 1 5 3 8\n.bagan lingkar 30 20 50`;
	if (!AKSI.includes(aksi)) return `Aksi bagan tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const data = angkaList(text);
	if (data.length < 2) return `Masukkan minimal 2 angka. Contoh: .bagan ${aksi} 3 7 2 9`;
	if (data.length > 40) return "Maksimal 40 angka.";
	if (aksi === "batang") return batang(data);
	if (aksi === "garis") return garis(data);
	if (aksi === "lingkar") return lingkar(data);
	if (aksi === "banding") {
		const tengah = Math.ceil(data.length / 2);
		const a = data.slice(0, tengah);
		const b = data.slice(tengah);
		if (!b.length) return "Butuh dua set. Format: .bagan banding 1 2 3 4 5 6";
		return `Set A: rata ${(a.reduce((s, x) => s + x, 0) / a.length).toFixed(2)}\nSet B: rata ${(b.reduce((s, x) => s + x, 0) / b.length).toFixed(2)}\n\nA: ${a.join(" ")}\nB: ${b.join(" ")}`;
	}
	if (aksi === "sparkline") {
		const simbol = "▁▂▃▄▅▆▇█";
		const maks = Math.max(...data);
		const min = Math.min(...data);
		const span = maks - min || 1;
		return data.map((x) => simbol[Math.round(((x - min) / span) * 7)]).join("");
	}
	return `Aksi bagan tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
