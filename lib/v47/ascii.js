// Seni ASCII v47. Font angka 5x5 dan bingkai teks.

const AKSI = ["teks", "angka", "bingkai", "daftar"];
const FONT = {
	"0": ["###", "# #", "# #", "# #", "###"],
	"1": [" # ", "## ", " # ", " # ", "###"],
	"2": ["###", "  #", "###", "#  ", "###"],
	"3": ["###", "  #", "###", "  #", "###"],
	"4": ["# #", "# #", "###", "  #", "  #"],
	"5": ["###", "#  ", "###", "  #", "###"],
	"6": ["###", "#  ", "###", "# #", "###"],
	"7": ["###", "  #", "  #", "  #", "  #"],
	"8": ["###", "# #", "###", "# #", "###"],
	"9": ["###", "# #", "###", "  #", "###"],
};

export function daftarAscii() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^ascii/, "");
	if (!aksi) return `*ASCII*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .ascii angka 2026\n.ascii bingkai halo\n.ascii teks halo dunia`;
	if (!AKSI.includes(aksi)) return `Aksi ascii tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const t = String(text || "").trim();
	if (aksi === "daftar") return `Aksi ASCII: ${AKSI.join(", ")}\nFont tersedia: angka 0 sampai 9.`;
	if (!t) return `Masukkan teksnya. Contoh: .ascii ${aksi} halo`;
	if (aksi === "teks") return t.split("").join(" ");
	if (aksi === "bingkai") {
		const baris = t.split("\n");
		const lebar = Math.max(...baris.map((x) => x.length));
		const atas = "╔" + "═".repeat(lebar + 2) + "╗";
		const bawah = "╚" + "═".repeat(lebar + 2) + "╝";
		const isi = baris.map((x) => `║ ${x.padEnd(lebar)} ║`);
		return [atas, ...isi, bawah].join("\n");
	}
	if (aksi === "daftar") return `Aksi ASCII: ${AKSI.join(", ")}\nFont tersedia: angka 0 sampai 9.`;
	const digit = t.replace(/[^0-9]/g, "");
	if (!digit) return "Format: .ascii angka <0-9>";
	const baris = [];
	for (let i = 0; i < 5; i++) baris.push(digit.split("").map((d) => FONT[d][i]).join(" "));
	return baris.join("\n");
}
