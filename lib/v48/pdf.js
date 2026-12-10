// PDF sederhana v48. Membuat dokumen satu halaman tanpa library.

function escapePdf(teks) {
	return String(teks || "")
		.replace(/[^\x20-\x7E\xA0-\xFF]/g, "?")
		.replace(/\\/g, "\\\\")
		.replace(/\(/g, "\\(")
		.replace(/\)/g, "\\)");
}

function bungkus(teks, maks = 80) {
	const kata = String(teks || "").split(/\s+/);
	const baris = [];
	let kini = "";
	for (const k of kata) {
		if ((kini + " " + k).trim().length > maks) {
			if (kini) baris.push(kini);
			kini = k.slice(0, maks);
		} else {
			kini = (kini + " " + k).trim();
		}
	}
	if (kini) baris.push(kini);
	return baris.length ? baris : [""];
}

function buatPdf(judul, isi) {
	const baris = [judul, "-".repeat(Math.min(60, judul.length)), "", ...isi].flatMap((x) => bungkus(x)).slice(0, 60);
	const konten = ["BT", "/F1 11 Tf", "15 TL", "50 800 Td", ...baris.map((l) => `(${escapePdf(l)}) Tj T*`), "ET"].join("\n");
	const objek = [
		"<< /Type /Catalog /Pages 2 0 R >>",
		"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
		"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
		`<< /Length ${Buffer.byteLength(konten, "latin1")} >>\nstream\n${konten}\nendstream`,
		"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
	];
	let pdf = "%PDF-1.4\n";
	const offset = [];
	objek.forEach((o, i) => {
		offset.push(Buffer.byteLength(pdf, "latin1"));
		pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
	});
	const xref = Buffer.byteLength(pdf, "latin1");
	pdf += `xref\n0 ${objek.length + 1}\n0000000000 65535 f \n`;
	for (const o of offset) pdf += `${String(o).padStart(10, "0")} 00000 n \n`;
	pdf += `trailer\n<< /Size ${objek.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
	return Buffer.from(pdf, "latin1");
}

const AKSI = ["teks", "tabel", "kartu", "daftar", "kode"];

export function daftarPdf() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^pdf/, "");
	if (!aksi) return {
		teks: `*PDF*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .pdf teks Judul | isi paragraf\n.pdf tabel nama,usia ; Budi,20 ; Ani,21\n.pdf kartu Judul | isi kartu`,
	};
	if (!AKSI.includes(aksi)) return { teks: `Aksi pdf tidak dikenal. Pilihan: ${AKSI.join(", ")}` };
	const t = String(text || "").trim();
	if (!t) return { teks: `Masukkan teksnya. Contoh: .pdf ${aksi} Judul | isi` };
	if (t.length > 3000) return { teks: "Teks terlalu panjang, maksimal 3000 karakter." };
	if (aksi === "teks") {
		const [judul, ...sisa] = t.split("|").map((x) => x.trim());
		const isi = sisa.join(" | ") || judul;
		return { buffer: buatPdf((judul || "Catatan").slice(0, 80), bungkus(isi, 80)), teks: "PDF teks dibuat.", nama: "catatan.pdf" };
	}
	if (aksi === "tabel") {
		const baris = t.split(";").map((x) => x.split(/[|,]/).map((y) => y.trim()));
		const lebar = Math.max(...baris.map((x) => x.length));
		const kolom = Array.from({ length: lebar }, (_, i) => Math.max(...baris.map((x) => (x[i] || "").length)));
		const rapi = baris.map((x) => x.map((y, i) => (y || "").padEnd(kolom[i])).join("  "));
		return { buffer: buatPdf("Tabel", rapi), teks: "PDF tabel dibuat.", nama: "tabel.pdf" };
	}
	if (aksi === "daftar") {
		const item = t.split(";").map((x) => x.trim()).filter(Boolean).slice(0, 30);
		return { buffer: buatPdf("Daftar", item.map((x) => `- ${x}`)), teks: "PDF daftar dibuat.", nama: "daftar.pdf" };
	}
	if (aksi === "kode") {
		return { buffer: buatPdf("Kode", t.split("\n").slice(0, 40)), teks: "PDF kode dibuat.", nama: "kode.pdf" };
	}
	const [judul, ...sisa] = t.split("|").map((x) => x.trim());
	return { buffer: buatPdf((judul || "Kartu").slice(0, 60), ["", ...bungkus(sisa.join(" | ") || "-", 70)]), teks: "PDF kartu dibuat.", nama: "kartu.pdf" };
}
