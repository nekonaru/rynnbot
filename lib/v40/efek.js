// Efek gambar v40. Semua proses lokal memakai Jimp yang sudah terpasang.
import { Jimp, JimpMime } from "jimp";

const AKSI = ["mirror", "putar", "potong", "blur", "tajam", "kontras", "saturasi", "vignette", "border", "pixelate"];

const CONTOH = {
	mirror: "efek mirror",
	putar: "efek putar 90",
	potong: "efek potong 10 10 200 200",
	blur: "efek blur 5",
	tajam: "efek tajam",
	kontras: "efek kontras 30",
	saturasi: "efek saturasi 50",
	vignette: "efek vignette",
	border: "efek border 10",
	pixelate: "efek pixelate 8",
};

export function daftarEfek() {
	return AKSI;
}

export function petunjuk() {
	return `*Efek Gambar*\n\nAksi: ${AKSI.join(", ")}\n\nKirim atau reply gambar dengan caption .efek <aksi>\nContoh: .${CONTOH.mirror}`;
}

export async function jalankan(command, text, buffer) {
	const aksi = String(command || "").toLowerCase().replace(/^efek/, "");
	if (!aksi) return { teks: petunjuk() };
	if (!AKSI.includes(aksi)) return { teks: `Aksi efek tidak dikenal. Pilihan: ${AKSI.join(", ")}` };
	if (!buffer) return { teks: "Kirim atau reply gambar." };
	const b = String(text || "").trim().split(/\s+/).map((x) => Number(x)).filter((x) => Number.isFinite(x));
	try {
		const img = await Jimp.read(buffer);
		if (aksi === "mirror") img.flip({ horizontal: true });
		else if (aksi === "putar") img.rotate(b[0] || 90);
		else if (aksi === "potong") {
			const [x = 0, y = 0, w = img.width, h = img.height] = b;
			img.crop({ x: Math.max(0, x), y: Math.max(0, y), w: Math.min(w, img.width - x), h: Math.min(h, img.height - y) });
		} else if (aksi === "blur") img.blur(Math.min(20, Math.max(1, b[0] || 3)));
		else if (aksi === "tajam") img.convolute([[0, -1, 0], [-1, 5, -1], [0, -1, 0]]);
		else if (aksi === "kontras") img.contrast(Math.min(1, Math.max(-1, (b[0] || 25) / 100)));
		else if (aksi === "saturasi") img.color([{ apply: "saturate", params: [Math.min(100, Math.max(-100, b[0] || 30))] }]);
		else if (aksi === "vignette") {
			const cx = img.width / 2;
			const cy = img.height / 2;
			const maks = Math.sqrt(cx * cx + cy * cy);
			img.scan(0, 0, img.width, img.height, function (x, y, idx) {
				const jarak = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2) / maks;
				const faktor = Math.max(0.35, 1 - jarak * 0.9);
				this.bitmap.data[idx] = Math.round(this.bitmap.data[idx] * faktor);
				this.bitmap.data[idx + 1] = Math.round(this.bitmap.data[idx + 1] * faktor);
				this.bitmap.data[idx + 2] = Math.round(this.bitmap.data[idx + 2] * faktor);
			});
		} else if (aksi === "border") {
			const t = Math.min(50, Math.max(1, b[0] || 8));
			img.scan(0, 0, img.width, img.height, function (x, y, idx) {
				if (x < t || y < t || x >= this.width - t || y >= this.height - t) {
					this.bitmap.data[idx] = 255;
					this.bitmap.data[idx + 1] = 255;
					this.bitmap.data[idx + 2] = 255;
					this.bitmap.data[idx + 3] = 255;
				}
			});
		} else if (aksi === "pixelate") img.pixelate(Math.min(30, Math.max(2, b[0] || 8)));
		const hasil = await img.getBuffer(JimpMime.png);
		return { buffer: hasil, teks: `Efek ${aksi} diterapkan.` };
	} catch (e) {
		return { teks: "Gagal memproses gambar. Pastikan gambarnya valid dan tidak terlalu besar." };
	}
}
