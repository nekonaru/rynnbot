// Evaluator ekspresi v50. Parser rekursif tanpa eval.

const FUNGSI = {
	sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, log: Math.log10,
	ln: Math.log, abs: Math.abs, floor: Math.floor, ceil: Math.ceil, round: Math.round,
};

function token(teks) {
	const hasil = [];
	const s = String(teks || "");
	let i = 0;
	while (i < s.length) {
		const c = s[i];
		if (/\s/.test(c)) {
			i++;
			continue;
		}
		if (/[0-9.]/.test(c)) {
			let n = "";
			while (i < s.length && /[0-9.]/.test(s[i])) n += s[i++];
			hasil.push({ jenis: "angka", nilai: Number(n) });
			continue;
		}
		if (/[a-zA-Z_]/.test(c)) {
			let n = "";
			while (i < s.length && /[a-zA-Z0-9_]/.test(s[i])) n += s[i++];
			hasil.push({ jenis: "nama", nilai: n });
			continue;
		}
		if ("+-*/%^()".includes(c)) {
			hasil.push({ jenis: c });
			i++;
			continue;
		}
		throw new Error(`Karakter tidak dikenal: ${c}`);
	}
	return hasil;
}

export function evaluasi(teks, x = 0) {
	const t = token(teks);
	let i = 0;
	const puncak = () => t[i];
	const makan = (j) => {
		if (t[i] && t[i].jenis === j) {
			i++;
			return true;
		}
		return false;
	};
	let kedalaman = 0;
	const utama = () => {
		if (++kedalaman > 200) throw new Error("Ekspresi terlalu dalam");
		try {
		if (makan("(")) {
			const v = tambah();
			if (!makan(")")) throw new Error("Kurung tidak ditutup");
			return v;
		}
		if (makan("-")) return -utama();
		if (makan("+")) return utama();
		const tk = puncak();
		if (!tk) throw new Error("Ekspresi tidak lengkap");
		if (tk.jenis === "angka") {
			i++;
			// Pangkat mengikat lebih kuat dari perkalian.
			if (makan("^")) return Math.pow(tk.nilai, utama());
			return tk.nilai;
		}
		if (tk.jenis === "nama") {
			i++;
			if (tk.nilai === "pi") return Math.PI;
			if (tk.nilai === "e") return Math.E;
			if (tk.nilai === "x") return x;
			if (FUNGSI[tk.nilai]) {
				if (!makan("(")) throw new Error(`Fungsi ${tk.nilai} butuh kurung`);
				const v = tambah();
				if (!makan(")")) throw new Error("Kurung tidak ditutup");
				return FUNGSI[tk.nilai](v);
			}
			throw new Error(`Nama tidak dikenal: ${tk.nilai}`);
		}
		throw new Error(`Token tidak terduga: ${tk.jenis}`);
		} finally {
			kedalaman--;
		}
	};
	const pangkat = () => {
		let kiri = utama();
		while (puncak()?.jenis === "^") {
			makan("^");
			kiri = Math.pow(kiri, utama());
		}
		return kiri;
	};
	const kali = () => {
		let kiri = pangkat();
		while (true) {
			const tk = puncak();
			if (!tk) break;
			if (tk.jenis === "*" || tk.jenis === "/" || tk.jenis === "%") {
				makan(tk.jenis);
				const kanan = pangkat();
				if ((tk.jenis === "/" || tk.jenis === "%") && kanan === 0) throw new Error("Pembagian dengan nol");
				kiri = tk.jenis === "*" ? kiri * kanan : tk.jenis === "/" ? kiri / kanan : kiri % kanan;
				continue;
			}
			// Perkalian implisit: 4x, 2(3+4), x y.
			if (tk.jenis === "angka" || tk.jenis === "nama" || tk.jenis === "(") {
				kiri *= pangkat();
				continue;
			}
			break;
		}
		return kiri;
	};
	const tambah = () => {
		let kiri = kali();
		while (puncak()?.jenis === "+" || puncak()?.jenis === "-") {
			const op = puncak().jenis;
			makan(op);
			const kanan = kali();
			kiri = op === "+" ? kiri + kanan : kiri - kanan;
		}
		return kiri;
	};
	const hasil = tambah();
	if (i !== t.length) throw new Error("Masih ada token tersisa");
	if (!Number.isFinite(hasil)) throw new Error("Hasil bukan angka terbatas");
	return hasil;
}

export function daftarFungsi() {
	return Object.keys(FUNGSI);
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^ekspresi/, "");
	const t = String(text || "").trim();
	if (!aksi) return `*Ekspresi*\n\nAksi: hitung, validasi, fungsi\n\nContoh: .ekspresi hitung (2+3)*4\n.ekspresi hitung sqrt(16)+2^3\n.ekspresi validasi 1+\n.ekspresi fungsi`;
	if (!["hitung", "validasi", "fungsi"].includes(aksi)) return "Aksi ekspresi tidak dikenal. Pilihan: hitung, validasi, fungsi";
	if (aksi === "fungsi") return `Fungsi: ${daftarFungsi().join(", ")}\nOperator: + - * / % ^ dan kurung. Konstanta: pi, e. Variabel: x.`;
	if (!t) return "Masukkan ekspresinya. Contoh: .ekspresi hitung 2+3*4";
	try {
		const v = evaluasi(t, 0);
		return aksi === "validasi" ? `Ekspresi valid. Hasil saat x = 0: ${v.toLocaleString("id-ID", { maximumFractionDigits: 6 })}` : `Hasil: ${v.toLocaleString("id-ID", { maximumFractionDigits: 6 })}`;
	} catch (e) {
		return aksi === "validasi" ? `Ekspresi tidak valid: ${e.message}` : `Gagal menghitung: ${e.message}`;
	}
}
