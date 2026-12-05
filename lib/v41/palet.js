// Palet warna v41. Semua hasil deterministik atau acak lokal.

const AKSI = ["acak", "campur", "gradien", "harmonis", "kontras"];

function heks(r, g, b) {
	const f = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
	return "#" + f(r) + f(g) + f(b);
}

function parse(teks) {
	const s = String(teks || "").replace(/^#/, "");
	if (!/^[0-9a-f]{6}$/i.test(s)) return null;
	return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
}

function acak() {
	return heks(Math.random() * 255, Math.random() * 255, Math.random() * 255);
}

function campur(a, b) {
	const [r1, g1, b1] = a;
	const [r2, g2, b2] = b;
	return heks((r1 + r2) / 2, (g1 + g2) / 2, (b1 + b2) / 2);
}

function hslKeHeks(h, s, l) {
	const c = (1 - Math.abs(2 * l - 1)) * s;
	const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
	const m = l - c / 2;
	const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
	return heks((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

function rgbKeHsl([r, g, b]) {
	const [rr, gg, bb] = [r / 255, g / 255, b / 255];
	const maks = Math.max(rr, gg, bb);
	const min = Math.min(rr, gg, bb);
	const l = (maks + min) / 2;
	const d = maks - min;
	if (!d) return [0, 0, l];
	const s = d / (1 - Math.abs(2 * l - 1));
	const h = maks === rr ? ((gg - bb) / d + (gg < bb ? 6 : 0)) * 60 : maks === gg ? ((bb - rr) / d + 2) * 60 : ((rr - gg) / d + 4) * 60;
	return [h, s, l];
}

function luminansi([r, g, b]) {
	const f = (v) => {
		const x = v / 255;
		return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
	};
	return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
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
		const [h, s, l] = rgbKeHsl(rgb);
		const hasil = [0, 120, 240].map((x) => hslKeHeks((h + x) % 360, s, l));
		return `Harmoni triadik dari ${b[0]}:\n${hasil.join("\n")}`;
	}
	if (aksi === "kontras") {
		const a = parse(b[0]);
		const c = parse(b[1]);
		if (!a || !c) return "Format: .palet kontras #ffffff #000000";
		const la = luminansi(a);
		const lc = luminansi(c);
		const rasio = (Math.max(la, lc) + 0.05) / (Math.min(la, lc) + 0.05);
		return `Rasio kontras: ${rasio.toFixed(2)}:1`;
	}
	return `Aksi palet tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
