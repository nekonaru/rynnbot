// Pecahan v47. Aritmetika pecahan dengan penyederhanaan.

const AKSI = ["sederhana", "tambah", "kurang", "kali", "bagi", "desimal"];

function gcd(a, b) {
	a = Math.abs(a);
	b = Math.abs(b);
	while (b) [a, b] = [b, a % b];
	return a || 1;
}

function parse(x) {
	const m = String(x || "").match(/^(-?\d+)\s*\/\s*(\d+)$/);
	if (!m || Number(m[2]) === 0) return null;
	return { n: Number(m[1]), d: Number(m[2]) };
}

function rapikan(n, d) {
	if (d === 0) return null;
	if (d < 0) {
		n = -n;
		d = -d;
	}
	const g = gcd(n, d);
	n /= g;
	d /= g;
	return d === 1 ? `${n}` : `${n}/${d}`;
}

function angka(n) {
	return n.toLocaleString("id-ID", { maximumFractionDigits: 6 });
}

export function daftarPecahan() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^pecahan/, "");
	if (!aksi) return `*Pecahan*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .pecahan sederhana 6/8\n.pecahan tambah 1/2 1/3\n.pecahan desimal 3/4`;
	if (!AKSI.includes(aksi)) return `Aksi pecahan tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	if (!b.length) return `Masukkan pecahan. Contoh: .pecahan ${aksi} 1/2 1/3`;
	if (aksi === "sederhana" || aksi === "desimal") {
		const p = parse(b[0]);
		if (!p) return "Format pecahan: pembilang/penyebut, contoh 6/8.";
		return aksi === "sederhana" ? `${b[0]} = ${rapikan(p.n, p.d)}` : `${b[0]} = ${angka(p.n / p.d)}`;
	}
	const p = parse(b[0]);
	const q = parse(b[1]);
	if (!p || !q) return "Butuh dua pecahan, contoh 1/2 1/3.";
	let n;
	let d;
	if (aksi === "tambah") [n, d] = [p.n * q.d + q.n * p.d, p.d * q.d];
	else if (aksi === "kurang") [n, d] = [p.n * q.d - q.n * p.d, p.d * q.d];
	else if (aksi === "kali") [n, d] = [p.n * q.n, p.d * q.d];
	else {
		if (q.n === 0) return "Tidak bisa membagi dengan nol.";
		[n, d] = [p.n * q.d, p.d * q.n];
	}
	return `${b[0]} ${aksi} ${b[1]} = ${rapikan(n, d)} (${angka(n / d)})`;
}
