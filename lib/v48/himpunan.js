// Operasi himpunan v48. Elemen dipisah spasi, antar himpunan dipisah titik koma.

const AKSI = ["gabung", "iris", "selisih", "bagian", "komplemen", "kardinal"];

function set(teks) {
	return new Set(String(teks || "").split(/[\s,]+/).map((x) => x.trim()).filter(Boolean));
}

function tampil(s) {
	return [...s].sort().join(" ") || "(kosong)";
}

function parses(teks) {
	return String(teks || "").split(";").map(set);
}

export function daftarHimpunan() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^himpunan/, "");
	if (!aksi) return `*Himpunan*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .himpunan gabung 1 2 3 ; 3 4\n.himpunan komplemen 1 2 3 ; 1 2 3 4 5`;
	if (!AKSI.includes(aksi)) return `Aksi himpunan tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const [a, b = new Set(), c = new Set()] = parses(text);
	if (!a.size) return `Masukkan elemen. Contoh: .himpunan ${aksi} 1 2 3 ; 3 4`;
	if (aksi === "gabung") return `Gabungan: ${tampil(new Set([...a, ...b]))}`;
	if (aksi === "iris") return `Irisan: ${tampil(new Set([...a].filter((x) => b.has(x))))}`;
	if (aksi === "selisih") return `Selisih A - B: ${tampil(new Set([...a].filter((x) => !b.has(x))))}`;
	if (aksi === "bagian") return a.size <= b.size && [...a].every((x) => b.has(x)) ? "A adalah himpunan bagian B." : "A bukan himpunan bagian B.";
	if (aksi === "komplemen") {
		const semesta = c.size ? c : b;
		if (!semesta.size) return "Format: .himpunan komplemen <A> ; <semesta>";
		return `Komplemen: ${tampil(new Set([...semesta].filter((x) => !a.has(x))))}`;
	}
	if (aksi === "kardinal") return `A: ${a.size}, B: ${b.size}, gabungan: ${new Set([...a, ...b]).size}, irisan: ${[...a].filter((x) => b.has(x)).length}`;
	return `Aksi himpunan tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
