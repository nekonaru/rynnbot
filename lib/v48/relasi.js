// Relasi v48. Pasangan ditulis a:b, dipisah spasi.

const AKSI = ["domain", "range", "invers", "komposisi", "sifat"];

function pasangan(teks) {
	const hasil = [];
	for (const x of String(teks || "").split(/[\s,;]+/).filter(Boolean)) {
		const m = x.match(/^([^:]+):([^:]+)$/);
		if (m) hasil.push([m[1], m[2]]);
	}
	return hasil;
}

function tampil(p) {
	return p.map(([a, b]) => `${a}:${b}`).join(" ") || "(kosong)";
}

export function daftarRelasi() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^relasi/, "");
	if (!aksi) return `*Relasi*\n\nAksi: ${AKSI.join(", ")}\n\nFormat pasangan: a:b, contoh 1:2 2:3 3:4\n.relasi domain 1:2 2:3`;
	if (!AKSI.includes(aksi)) return `Aksi relasi tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const bagian = String(text || "").split(";");
	const r = pasangan(bagian[0]);
	if (!r.length) return "Format pasangan a:b, contoh 1:2 2:3. Butuh minimal satu pasangan.";
	if (aksi === "domain") return `Domain: ${[...new Set(r.map((x) => x[0]))].join(" ")}`;
	if (aksi === "range") return `Range: ${[...new Set(r.map((x) => x[1]))].join(" ")}`;
	if (aksi === "invers") return `Invers: ${tampil(r.map(([a, b]) => [b, a]))}`;
	if (aksi === "komposisi") {
		const s = pasangan(bagian[1]);
		if (!s.length) return "Format: .relasi komposisi <R> ; <S>";
		const hasil = [];
		for (const [a, b] of r) for (const [c, d] of s) if (b === c) hasil.push([a, d]);
		return `R o S: ${tampil(hasil)}`;
	}
	const elemen = [...new Set(r.flat())];
	const refleksif = elemen.every((x) => r.some(([a, b]) => a === x && b === x));
	const simetris = r.every(([a, b]) => r.some(([c, d]) => c === b && d === a));
	const transitif = r.every(([a, b]) => r.filter(([c]) => c === b).every(([, d]) => r.some(([e, f]) => e === a && f === d)));
	return `Refleksif: ${refleksif}\nSimetris: ${simetris}\nTransitif: ${transitif}`;
}
