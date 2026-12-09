// Alat XML v50. Formatter ringan tanpa parser penuh.

const AKSI = ["format", "minify", "tag"];

function token(teks) {
	return String(teks || "").match(/<[^>]+>|[^<]+/g) || [];
}

export function daftarXml() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^xml/, "");
	const t = String(text || "").trim();
	if (!aksi) return `*XML*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .xml format <a><b>1</b></a>\n.xml tag <a><b>1</b></a>`;
	if (!AKSI.includes(aksi)) return `Aksi xml tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	if (!t) return `Masukkan XML. Contoh: .xml ${aksi} <a><b>1</b></a>`;
	if (aksi === "minify") return t.replace(/>\s+</g, "><").replace(/\s{2,}/g, " ").trim();
	if (aksi === "tag") {
		const hitung = new Map();
		for (const m of t.matchAll(/<\/?([a-zA-Z0-9:_-]+)/g)) hitung.set(m[1], (hitung.get(m[1]) || 0) + 1);
		return [...hitung].map(([n, c]) => `${n}: ${c}`).join("\n");
	}
	let level = 0;
	const baris = [];
	for (const x of token(t)) {
		const z = x.trim();
		if (!z) continue;
		const tutup = /^<\//.test(z);
		if (tutup) level = Math.max(0, level - 1);
		baris.push("  ".repeat(level) + z);
		const buka = /^<[a-zA-Z][^>]*>$/.test(z) && !/\/>$/.test(z);
		if (buka) level++;
	}
	return baris.join("\n");
}
