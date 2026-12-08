// Konversi dan campuran warna v41.

const AKSI = ["heksargb", "rgbhex", "hsl", "campur", "kontras", "palet"];

export function heksKeRgb(teks) {
	const s = String(teks || "").trim().replace(/^#/, "");
	const penuh = s.length === 3 ? [...s].map((c) => c + c).join("") : s;
	if (!/^[0-9a-f]{6}$/i.test(penuh)) return null;
	return [parseInt(penuh.slice(0, 2), 16), parseInt(penuh.slice(2, 4), 16), parseInt(penuh.slice(4, 6), 16)];
}

export function rgbKeHeks(r, g, b) {
	const batas = (n) => Math.max(0, Math.min(255, Math.round(n)));
	return "#" + [r, g, b].map((n) => batas(n).toString(16).padStart(2, "0")).join("");
}

export function rgbKeHsl(r, g, b) {
	const [rr, gg, bb] = [r / 255, g / 255, b / 255];
	const maks = Math.max(rr, gg, bb);
	const min = Math.min(rr, gg, bb);
	const l = (maks + min) / 2;
	const d = maks - min;
	let h = 0;
	let s = 0;
	if (d) {
		s = d / (1 - Math.abs(2 * l - 1));
		const seg = maks === rr ? (gg - bb) / d + (gg < bb ? 6 : 0) : maks === gg ? (bb - rr) / d + 2 : (rr - gg) / d + 4;
		h = seg * 60;
	}
	return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
}

export function luminansi(r, g, b) {
	const f = (v) => {
		const x = v / 255;
		return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
	};
	return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export function hslKeRgb(h, s, l) {
	const hh = ((h % 360) + 360) % 360;
	const ss = Math.max(0, Math.min(1, s));
	const ll = Math.max(0, Math.min(1, l));
	const c = (1 - Math.abs(2 * ll - 1)) * ss;
	const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
	const m = ll - c / 2;
	const [r, g, b] = hh < 60 ? [c, x, 0] : hh < 120 ? [x, c, 0] : hh < 180 ? [0, c, x] : hh < 240 ? [0, x, c] : hh < 300 ? [x, 0, c] : [c, 0, x];
	return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

function rasioKontras(a, b) {
	const la = luminansi(...a);
	const lb = luminansi(...b);
	return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export function daftarKodewarna() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^kodewarna/, "");
	if (!aksi) return `*Kode Warna*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .kodewarna heksargb #ff8800\n.kodewarna campur #ff0000 #0000ff`;
	if (!AKSI.includes(aksi)) return `Aksi warna tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	if (aksi === "heksargb") {
		const rgb = heksKeRgb(b[0]);
		if (!rgb) return "Format: .kodewarna heksargb #rrggbb";
		return `RGB: ${rgb.join(", ")}`;
	}
	if (aksi === "rgbhex") {
		const n = b.slice(0, 3).map(Number);
		if (n.length < 3 || n.some((x) => !Number.isFinite(x))) return "Format: .kodewarna rgbhex 255 136 0";
		return `HEX: ${rgbKeHeks(...n)}`;
	}
	if (aksi === "hsl") {
		const rgb = heksKeRgb(b[0]) || (b.length >= 3 ? b.slice(0, 3).map(Number) : null);
		if (!rgb || rgb.some((x) => !Number.isFinite(x))) return "Format: .kodewarna hsl #rrggbb atau 255 136 0";
		const [h, s, l] = rgbKeHsl(...rgb);
		return `HSL: ${h}, ${s} persen, ${l} persen`;
	}
	if (aksi === "campur") {
		const a = heksKeRgb(b[0]);
		const c = heksKeRgb(b[1]);
		if (!a || !c) return "Format: .kodewarna campur #ff0000 #0000ff";
		return `Campuran: ${rgbKeHeks((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2)}`;
	}
	if (aksi === "kontras") {
		const a = heksKeRgb(b[0]);
		const c = heksKeRgb(b[1]);
		if (!a || !c) return "Format: .kodewarna kontras #ffffff #000000";
		const rasio = rasioKontras(a, c);
		const wcag = rasio >= 7 ? "AAA" : rasio >= 4.5 ? "AA" : rasio >= 3 ? "AA besar" : "gagal";
		return `Rasio kontras: ${rasio.toFixed(2)}:1 (${wcag})`;
	}
	if (aksi === "palet") {
		const rgb = heksKeRgb(b[0]);
		if (!rgb) return "Format: .kodewarna palet #336699";
		const [h, s, l] = rgbKeHsl(...rgb);
		const hasil = [0.25, 0.4, 0.55, 0.7, 0.85].map((x) => {
			
			return rgbKeHeks(...hslKeRgb(h, s / 100, x));
		});
		return `Palet dari ${rgbKeHeks(...rgb)}:\n${hasil.join("\n")}`;
	}
	return `Aksi warna tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
