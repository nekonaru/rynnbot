// CSV v48. Parser kecil dengan dukungan tanda kutip.

const AKSI = ["tabel", "format", "info"];
const MAKS_BARIS = 100;

function pisah(teks, delim) {
	const hasil = [];
	let baris = [];
	let sel = "";
	let kutip = false;
	const s = String(teks || "");
	for (let i = 0; i < s.length; i++) {
		const c = s[i];
		if (kutip) {
			if (c === '"' && s[i + 1] === '"') {
				sel += '"';
				i++;
			} else if (c === '"') kutip = false;
			else sel += c;
		} else if (c === '"') kutip = true;
		else if (c === delim) {
			baris.push(sel.trim());
			sel = "";
		} else if (c === "\n") {
			baris.push(sel.trim());
			hasil.push(baris);
			baris = [];
			sel = "";
		} else if (c !== "\r") sel += c;
	}
	if (sel || baris.length) {
		baris.push(sel.trim());
		hasil.push(baris);
	}
	return hasil.filter((x) => x.some((y) => y !== "")).slice(0, MAKS_BARIS);
}

function deteksi(teks) {
	const baris = String(teks || "").split(/\r?\n/)[0] || "";
	return baris.split(";").length > baris.split(",").length ? ";" : ",";
}

export function daftarCsv() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^csv/, "");
	if (!aksi) return `*CSV*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .csv tabel nama,usia\nBudi,20\nAni,21\n.csv info <csv>\n.csv format <csv> | ;`;
	if (!AKSI.includes(aksi)) return `Aksi csv tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const t = String(text || "").trim();
	if (!t) return `Masukkan data CSV. Contoh: .csv ${aksi} a,b 1,2`;
	const delim = deteksi(t);
	const data = pisah(t, delim);
	if (!data.length) return "Data CSV kosong.";
	if (aksi === "info") {
		const kolom = Math.max(...data.map((x) => x.length));
		return `Baris: ${data.length}\nKolom: ${kolom}\nHeader: ${data[0].join(" | ")}\nContoh baris: ${(data[1] || []).join(" | ") || "-"}`;
	}
	if (aksi === "format") {
		const [isi, d] = t.split("|").map((x) => x.trim());
		const target = d && d.length === 1 ? d : ",";
		const rows = pisah(isi || t, delim);
		return rows.map((x) => x.map((y) => (y.includes(target) || y.includes('"') ? `"${y.replace(/"/g, '""')}"` : y)).join(target)).join("\n");
	}
	const kolom = Math.max(...data.map((x) => x.length));
	const lebar = Array.from({ length: kolom }, (_, i) => Math.max(...data.map((x) => (x[i] || "").length)));
	const header = data[0].map((x, i) => x.padEnd(lebar[i])).join(" | ");
	const garis = lebar.map((x) => "-".repeat(x)).join("-+-");
	return [header, garis, ...data.slice(1).map((x) => x.map((y, i) => (y || "").padEnd(lebar[i])).join(" | "))].join("\n");
}
