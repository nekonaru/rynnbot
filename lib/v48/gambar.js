// Utilitas gambar v48. Semua proses lokal dengan Jimp.
import { Jimp, JimpMime } from "jimp";

const AKSI = ["resize", "kompres", "thumb", "crop", "putar"];

function angkaList(teks) {
	return String(teks || "").split(/\s+/).map(Number).filter((x) => Number.isFinite(x));
}

export function daftarGambar() {
	return AKSI;
}

export async function jalankan(command, text, buffer) {
	const aksi = String(command || "").toLowerCase().replace(/^gambar/, "");
	if (!aksi) return { teks: `*Gambar*\n\nAksi: ${AKSI.join(", ")}\n\nKirim gambar dengan caption .gambar <aksi>\nContoh: .gambar resize 300 300` };
	if (!AKSI.includes(aksi)) return { teks: `Aksi gambar tidak dikenal. Pilihan: ${AKSI.join(", ")}` };
	if (!buffer) return { teks: "Kirim atau reply gambar." };
	const b = angkaList(text);
	try {
		const img = await Jimp.read(buffer);
		if (aksi === "resize") {
			const [w, h] = b;
			if (!(w > 0 && h > 0)) return { teks: "Format: .gambar resize <lebar> <tinggi>" };
			img.resize({ w: Math.min(2000, w), h: Math.min(2000, h) });
			return { buffer: await img.getBuffer(JimpMime.png), teks: `Diubah ke ${img.width}x${img.height}.` };
		}
		if (aksi === "kompres") {
			const kualitas = Math.min(100, Math.max(10, b[0] || 60));
			return { buffer: await img.getBuffer(JimpMime.jpeg, { quality: kualitas }), teks: `Dikompres JPEG kualitas ${kualitas}.` };
		}
		if (aksi === "thumb") {
			img.cover({ w: 150, h: 150 });
			return { buffer: await img.getBuffer(JimpMime.png), teks: "Thumbnail 150x150 dibuat." };
		}
		if (aksi === "crop") {
			const [x, y, w, h] = b;
			if (![x, y, w, h].every(Number.isFinite) || w <= 0 || h <= 0) return { teks: "Format: .gambar crop <x> <y> <lebar> <tinggi>" };
			if (x < 0 || y < 0 || x >= img.width || y >= img.height) return { teks: "Posisi crop di luar gambar." };
			img.crop({ x, y, w: Math.min(w, img.width - x), h: Math.min(h, img.height - y) });
			return { buffer: await img.getBuffer(JimpMime.png), teks: "Gambar dipotong." };
		}
		if (aksi === "putar") {
			img.rotate(b[0] || 90);
			return { buffer: await img.getBuffer(JimpMime.png), teks: `Diputar ${b[0] || 90} derajat.` };
		}
		return { teks: "Aksi gambar tidak dikenal." };
	} catch {
		return { teks: "Gagal memproses gambar. Pastikan gambarnya valid." };
	}
}
