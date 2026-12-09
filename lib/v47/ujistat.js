// Uji statistik v47. Rumus baku dengan input pengguna.

const AKSI = ["ttest", "chisquare", "anova", "interval", "sampel"];

function angka(teks) {
	return String(teks || "")
		.split(/[\s,;]+/)
		.filter((x) => x.trim() !== "")
		.map(Number)
		.filter((x) => Number.isFinite(x));
}

function format(n) {
	if (!Number.isFinite(n)) return "-";
	return n.toLocaleString("id-ID", { maximumFractionDigits: 5 });
}

function rata(x) {
	return x.reduce((s, v) => s + v, 0) / x.length;
}

function varian(x) {
	const r = rata(x);
	return x.reduce((s, v) => s + (v - r) ** 2, 0) / Math.max(1, x.length - 1);
}

export function daftarUjistat() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^ujistat/, "");
	if (!aksi) return `*Uji Statistik*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .ujistat ttest 1 2 3 4 5 | 3\n.ujistat interval 1 2 3 4 5 | 95\n.ujistat sampel 5 95`;
	if (!AKSI.includes(aksi)) return `Aksi uji statistik tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const t = String(text || "").trim();
	if (aksi === "ttest") {
		const [kiri, kanan] = t.split("|");
		const a = angka(kiri);
		const b = angka(kanan);
		if (a.length < 2) return "Format: .ujistat ttest <data...> | <rata-rata hipotesis> atau <data A...> | <data B...>";
		if (b.length >= 2) {
			const tHitung = (rata(a) - rata(b)) / Math.sqrt(varian(a) / a.length + varian(b) / b.length);
			return `Rata A: ${format(rata(a))}\nRata B: ${format(rata(b))}\nt = ${format(tHitung)}\nBandingkan dengan t tabel, derajat bebas perkiraan ${a.length + b.length - 2}.`;
		}
		const mu = b[0];
		const tHitung = (rata(a) - mu) / Math.sqrt(varian(a) / a.length);
		return `Rata: ${format(rata(a))}\nHipotesis: ${format(mu)}\nt = ${format(tHitung)}\nderajat bebas: ${a.length - 1}`;
	}
	if (aksi === "chisquare") {
		const [obs, exp] = t.split(";");
		const o = angka(obs);
		const e = angka(exp);
		if (!o.length || o.length !== e.length || e.some((x) => x <= 0)) return "Format: .ujistat chisquare <observasi...> ; <harapan...>\nJumlah sama dan harapan > 0.";
		const chi = o.reduce((s, v, i) => s + (v - e[i]) ** 2 / e[i], 0);
		return `Chi-kuadrat = ${format(chi)}\nderajat bebas = ${o.length - 1}`;
	}
	if (aksi === "anova") {
		const grup = t.split(";").map(angka).filter((x) => x.length >= 2);
		if (grup.length < 2) return "Format: .ujistat anova <data A...> ; <data B...> [; <data C...>]";
		const semua = grup.flat();
		const rataUmum = rata(semua);
		const ssb = grup.reduce((s, g) => s + g.length * (rata(g) - rataUmum) ** 2, 0);
		const ssw = grup.reduce((s, g) => s + g.reduce((s2, v) => s2 + (v - rata(g)) ** 2, 0), 0);
		const dfb = grup.length - 1;
		const dfw = semua.length - grup.length;
		const fh = dfw > 0 ? (ssb / dfb) / (ssw / dfw) : NaN;
		return `F = ${format(fh)}\nderajat bebas: ${dfb} dan ${dfw}\nSS antara: ${format(ssb)}\nSS dalam: ${format(ssw)}`;
	}
	if (aksi === "interval") {
		const [dataTeks, tingkat] = t.split("|");
		const x = angka(dataTeks);
		const conf = Number((tingkat || "95").trim());
		if (x.length < 2 || !(conf > 0 && conf < 100)) return "Format: .ujistat interval <data...> | <tingkat 90/95/99>";
		const z = conf === 99 ? 2.576 : conf === 90 ? 1.645 : 1.96;
		const sem = Math.sqrt(varian(x) / x.length);
		const margin = z * sem;
		return `Rata-rata: ${format(rata(x))}\nInterval ${conf} persen: ${format(rata(x) - margin)} sampai ${format(rata(x) + margin)}\nMargin error: ${format(margin)}`;
	}
	if (aksi === "sampel") {
		const [marginPersen, conf] = t.split(/\s+/).map(Number);
		if (!(marginPersen > 0 && marginPersen <= 100)) return "Format: .ujistat sampel <margin error persen> [tingkat 90/95/99]";
		const z = conf === 99 ? 2.576 : conf === 90 ? 1.645 : 1.96;
		const e = marginPersen / 100;
		const n = Math.ceil((z * z * 0.25) / (e * e));
		return `Ukuran sampel minimum: ${n}\n(asumsi p = 0,5, tingkat ${conf || 95} persen)`;
	}
	return `Aksi uji statistik tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
