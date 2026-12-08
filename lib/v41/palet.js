// Palet warna v41. Rumus konversi diambil dari kodewarna agar satu sumber.
import { heksKeRgb as parse, rgbKeHeks as heks, rgbKeHsl, hslKeRgb, luminansi } from "./kodewarna.js";

const AKSI = ["acak", "campur", "gradien", "harmonis", "kontras"];

function acak() {
	return heks(Math.random() * 255, Math.random() * 255, Math.random() * 255);
}

function campur(a, b) {
	return heks((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
}

export function daftarPalet() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^palet/, "");
	if (!aksi) return `*Palet Warna*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .palet gradien #336699\n.palet harmonis #ff0000\n.palet kontras #ffffff #000000`;
	if (!AKSI.includes(aksi)) return `Aksi palet tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	if (aksi === "acak") return `Warna acak: ${acak()}`;
	if (aksi === "campur") {
		const a = parse(b[0]);
		const c = parse(b[1]);
		if (!a || !c) return "Format: .palet campur #ff0000 #0000ff";
		return `Campuran: ${campur(a, c)}`;
	}
	if (aksi === "gradien") {
		const a = parse(b[0]) || [51, 102, 153];
		const c = parse(b[1]) || [255, 255, 255];
		const langkah = 5;
		const hasil = [];
		for (let i = 0; i < langkah; i++) {
			const t = i / (langkah - 1);
			hasil.push(heks(a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t));
		}
		return `Gradien:\n${hasil.join("\n")}`;
	}
	if (aksi === "harmonis") {
		const rgb = parse(b[0]);
		if (!rgb) return "Format: .palet harmonis #ff0000";
		const [h, s, l] = rgbKeHsl(...rgb);
		const hasil = [0, 120, 240].map((x) => heks(...hslKeRgb(h + x, s / 100, l / 100)));
		return `Harmoni triadik dari ${b[0]}:\n${hasil.join("\n")}`;
	}
	if (aksi === "kontras") {
		const a = parse(b[0]);
		const c = parse(b[1]);
		if (!a || !c) return "Format: .palet kontras #ffffff #000000";
		const la = luminansi(...a);
		const lc = luminansi(...c);
		const rasio = (Math.max(la, lc) + 0.05) / (Math.min(la, lc) + 0.05);
		return `Rasio kontras: ${rasio.toFixed(2)}:1`;
	}
	return `Aksi palet tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
