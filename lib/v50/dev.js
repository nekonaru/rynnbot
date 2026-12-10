// Utilitas developer v50. Semua proses lokal.

const AKSI = ["diff", "regex", "cron", "timestamp", "jwt", "hexdump"];
const MAKS_POLA = 200;
const MAKS_TEKS = 2000;

function diffBaris(a, b) {
	const kiri = String(a || "").split("\n");
	const kanan = String(b || "").split("\n");
	if (kiri.length > 400 || kanan.length > 400) return "Teks terlalu besar untuk diff, maksimal 400 baris per sisi.";
	const n = kiri.length;
	const m = kanan.length;
	const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
	for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = kiri[i] === kanan[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
	const hasil = [];
	let i = 0;
	let j = 0;
	while (i < n && j < m) {
		if (kiri[i] === kanan[j]) {
			hasil.push("  " + kiri[i]);
			i++;
			j++;
		} else if (dp[i + 1][j] >= dp[i][j + 1]) hasil.push("- " + kiri[i++]);
		else hasil.push("+ " + kanan[j++]);
	}
	while (i < n) hasil.push("- " + kiri[i++]);
	while (j < m) hasil.push("+ " + kanan[j++]);
	return hasil.join("\n");
}

function hexdump(teks) {
	const buf = Buffer.from(String(teks || ""), "utf8");
	const baris = [];
	for (let i = 0; i < Math.min(buf.length, 256); i += 16) {
		const potong = buf.subarray(i, i + 16);
		const hex = [...potong].map((b) => b.toString(16).padStart(2, "0")).join(" ");
		const ascii = [...potong].map((b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : ".")).join("");
		baris.push(`${i.toString(16).padStart(4, "0")}  ${hex.padEnd(47)}  ${ascii}`);
	}
	return baris.join("\n");
}

function jelaskanCron(field) {
	const nama = ["menit", "jam", "tanggal", "bulan", "hari"];
	return field.map((f, i) => {
		if (f === "*") return `${nama[i]}: setiap`;
		if (/^\d+$/.test(f)) return `${nama[i]}: ${f}`;
		if (/^\*\/\d+$/.test(f)) return `${nama[i]}: setiap ${f.split("/")[1]}`;
		return `${nama[i]}: ${f}`;
	}).join("\n");
}

export function daftarDev() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^dev/, "");
	if (!aksi) return `*Dev*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .dev diff a\nb | a\nc\n.dev regex \\d+ | abc 123\n.dev cron 0 9 * * 1-5\n.dev timestamp\n.dev jwt <token>\n.dev hexdump halo`;
	if (!AKSI.includes(aksi)) return `Aksi dev tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const t = String(text || "");
	if (aksi === "diff") {
		const [a, b] = t.split("|");
		if (a === undefined || b === undefined) return "Format: .dev diff <teks1> | <teks2>";
		return diffBaris(a.trim(), b.trim());
	}
	if (aksi === "regex") {
		const [pola, teks] = t.split("|").map((x) => x.trim());
		if (!pola || !teks) return "Format: .dev regex <pola> | <teks>";
		if (pola.length > MAKS_POLA) return `Pola maksimal ${MAKS_POLA} karakter.`;
		if (teks.length > MAKS_TEKS) return `Teks maksimal ${MAKS_TEKS} karakter untuk regex.`;
		if (/(\([^)]*[+*][^)]*\)[+*{])|(\[[^\]]*\][+*]{2})/.test(pola)) return "Pola berpotensi backtracking berat. Sederhanakan.";
		try {
			const re = new RegExp(pola, "g");
			const hasil = [];
			let m;
			while ((m = re.exec(teks)) && hasil.length < 20) {
				hasil.push(`[${m.index}] ${m[0]}`);
				if (m[0] === "") re.lastIndex++;
			}
			return hasil.length ? `Cocok ${hasil.length}:\n${hasil.join("\n")}` : "Tidak ada yang cocok.";
		} catch (e) {
			return `Pola tidak valid: ${e.message}`;
		}
	}
	if (aksi === "cron") {
		const field = t.trim().split(/\s+/);
		if (field.length !== 5) return "Format: .dev cron <menit> <jam> <tanggal> <bulan> <hari>";
		return jelaskanCron(field);
	}
	if (aksi === "timestamp") {
		const v = t.trim();
		if (!v) return `Epoch sekarang: ${Math.floor(Date.now() / 1000)}\nISO: ${new Date().toISOString()}`;
		if (/^\d+$/.test(v)) {
			const d = new Date(Number(v) * (v.length > 12 ? 1 : 1000));
			return `Epoch ${v}\nISO: ${Number.isNaN(d.getTime()) ? "tidak valid" : d.toISOString()}`;
		}
		const d = new Date(v);
		return Number.isNaN(d.getTime()) ? "Format tidak dikenal. Masukkan epoch detik atau tanggal ISO." : `Tanggal ${v}\nEpoch: ${Math.floor(d.getTime() / 1000)}`;
	}
	if (aksi === "jwt") {
		const bagian = t.trim().split(".");
		if (bagian.length < 2) return "Format: .dev jwt <header.payload.signature>";
		const buka = (x) => {
			try {
				return JSON.stringify(JSON.parse(Buffer.from(x.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8")), null, 2);
			} catch {
				return "(tidak bisa dibaca)";
			}
		};
		return `Header:\n${buka(bagian[0])}\n\nPayload:\n${buka(bagian[1])}\n\nTanda tangan tidak diverifikasi.`;
	}
	if (aksi === "hexdump") {
		if (!t) return "Format: .dev hexdump <teks>";
		return hexdump(t);
	}
	return `Aksi dev tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
