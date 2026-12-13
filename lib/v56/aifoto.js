// Gaya foto lokal v56. Posterisasi, hitam-putih, dan sketsa dari piksel gambar.
// Murni lokal memakai canvas bila tersedia. Tanpa API luar dan tanpa kunci.

export const MODE_AIFOTO = ["poster", "bw", "sketsa"];

function kuantisasi(v, level) {
	const step = 255 / (level - 1);
	return Math.round(v / step) * step;
}

export function prosesPiksel(data, mode) {
	const hasil = new Uint8ClampedArray(data);
	if (mode === "poster") {
		for (let i = 0; i < hasil.length; i += 4) {
			hasil[i] = kuantisasi(hasil[i], 4);
			hasil[i + 1] = kuantisasi(hasil[i + 1], 4);
			hasil[i + 2] = kuantisasi(hasil[i + 2], 4);
		}
	} else if (mode === "bw") {
		for (let i = 0; i < hasil.length; i += 4) {
			const g = Math.round(hasil[i] * 0.299 + hasil[i + 1] * 0.587 + hasil[i + 2] * 0.114);
			hasil[i] = g;
			hasil[i + 1] = g;
			hasil[i + 2] = g;
		}
	} else if (mode === "sketsa") {
		const abu = [];
		let min = 255;
		let maks = 0;
		for (let i = 0; i < hasil.length; i += 4) {
			const g = Math.round(hasil[i] * 0.299 + hasil[i + 1] * 0.587 + hasil[i + 2] * 0.114);
			abu.push(g);
			if (g < min) min = g;
			if (g > maks) maks = g;
		}
		const rentang = Math.max(1, maks - min);
		for (let p = 0, i = 0; i < hasil.length; i += 4, p++) {
			const g = 255 - Math.round(((abu[p] - min) * 255) / rentang);
			hasil[i] = g;
			hasil[i + 1] = g;
			hasil[i + 2] = g;
		}
	} else {
		throw new Error(`Mode tidak dikenal: ${mode}`);
	}
	return hasil;
}

export async function prosesGambar(buffer, mode) {
	if (!MODE_AIFOTO.includes(mode)) throw new Error(`Mode tidak dikenal: ${mode}. Pilihan: ${MODE_AIFOTO.join(", ")}`);
	let canvasMod;
	try {
		canvasMod = await import("@napi-rs/canvas");
	} catch {
		throw new Error("Canvas lokal tidak tersedia di server ini (paket @napi-rs/canvas). Perintah gaya foto butuh canvas.");
	}
	const gambar = await canvasMod.loadImage(buffer);
	const skala = Math.min(1, 2000 / Math.max(gambar.width, gambar.height));
	const lebar = Math.max(1, Math.round(gambar.width * skala));
	const tinggi = Math.max(1, Math.round(gambar.height * skala));
	const kanvas = canvasMod.createCanvas(lebar, tinggi);
	const ctx = kanvas.getContext("2d");
	ctx.drawImage(gambar, 0, 0, lebar, tinggi);
	const data = ctx.getImageData(0, 0, lebar, tinggi);
	data.data.set(prosesPiksel(data.data, mode));
	ctx.putImageData(data, 0, 0);
	return Buffer.from(await kanvas.encode("png"));
}
