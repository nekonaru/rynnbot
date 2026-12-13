// Stiker lanjutan v56: ATTP (teks warna-warni) dan QC (kutipan chat) lokal via canvas.

const WARNA_ATTP = ["#ff2d55", "#ff9500", "#ffcc00", "#34c759", "#00c7be", "#0a84ff", "#bf5af2", "#ff6482"];

async function muatCanvas() {
	try {
		return await import("@napi-rs/canvas");
	} catch {
		throw new Error("Canvas lokal tidak tersedia di server ini (paket @napi-rs/canvas).");
	}
}

function bungkus(ctx, teks, lebarMaks) {
	const kata = String(teks || "").split(/\s+/).filter(Boolean);
	const baris = [];
	let kini = "";
	for (const k of kata) {
		const coba = kini ? `${kini} ${k}` : k;
		if (ctx.measureText(coba).width <= lebarMaks || !kini) kini = coba;
		else {
			baris.push(kini);
			kini = k;
		}
	}
	if (kini) baris.push(kini);
	return baris;
}

export async function buatAttp(teksInput) {
	const teks = String(teksInput || "").trim().slice(0, 120);
	if (!teks) throw new Error("Teks kosong.");
	const cm = await muatCanvas();
	const kanvas = cm.createCanvas(512, 512);
	const ctx = kanvas.getContext("2d");
	ctx.clearRect(0, 0, 512, 512);
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	let ukuran = 72;
	const kata = teks.split(/\s+/);
	for (;; ukuran -= 6) {
		if (ukuran < 18) break;
		ctx.font = `bold ${ukuran}px sans-serif`;
		if (kata.every((k) => ctx.measureText(k).width <= 460)) break;
	}
	const baris = bungkus(ctx, teks, 460);
	const tinggiBaris = ukuran * 1.25;
	let y = 256 - ((baris.length - 1) * tinggiBaris) / 2;
	baris.forEach((barisTeks, bi) => {
		let x = 256 - ctx.measureText(barisTeks).width / 2;
		ctx.textAlign = "left";
		for (const kataSatuan of barisTeks.split(/\s+/)) {
			if (!kataSatuan) continue;
			const warna = WARNA_ATTP[(x + bi * 97) % WARNA_ATTP.length | 0];
			ctx.fillStyle = warna;
			ctx.strokeStyle = "rgba(0,0,0,0.85)";
			ctx.lineWidth = Math.max(3, ukuran / 9);
			ctx.strokeText(kataSatuan, x, y);
			ctx.fillText(kataSatuan, x, y);
			x += ctx.measureText(kataSatuan + " ").width;
		}
		y += tinggiBaris;
	});
	return Buffer.from(await kanvas.encode("png"));
}

export async function buatQC(nama, teksInput) {
	const teks = String(teksInput || "").trim().slice(0, 300);
	if (!teks) throw new Error("Teks kosong.");
	const cm = await muatCanvas();
	const kanvas = cm.createCanvas(512, 288);
	const ctx = kanvas.getContext("2d");
	ctx.fillStyle = "#111b21";
	ctx.beginPath();
	ctx.roundRect(8, 8, 496, 272, 24);
	ctx.fill();
	ctx.fillStyle = "#25d366";
	ctx.fillRect(8, 8, 6, 272);
	ctx.textAlign = "left";
	ctx.font = "bold 34px sans-serif";
	ctx.fillStyle = "#ffffff";
	ctx.fillText(String(nama || "Pengguna").slice(0, 30), 36, 62);
	ctx.font = "30px sans-serif";
	ctx.fillStyle = "#e9edef";
	const baris = bungkus(ctx, teks, 440).slice(0, 6);
	let y = 118;
	for (const b of baris) {
		ctx.fillText(b, 36, y);
		y += 40;
	}
	ctx.font = "22px sans-serif";
	ctx.fillStyle = "#8696a0";
	ctx.textAlign = "right";
	ctx.fillText(new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }), 480, 260);
	return Buffer.from(await kanvas.encode("png"));
}
