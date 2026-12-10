// Logika proposisi v41. Parser kecil untuk p, q, r dengan and, or, not, xor, =>, <=>.

const AKSI = ["tabel", "gerbang", "implikasi", "kontraposisi", "ekuivalen"];
const PROPOSISI = ["p", "q", "r"];
const NAMA_GERBANG = ["and", "or", "xor", "nand", "nor", "xnor", "not"];

function token(teks) {
	const hasil = String(teks || "")
		.toLowerCase()
		.replace(/<->|<=>|iff/g, " <=> ")
		.replace(/->|=>/g, " => ")
		.replace(/~|¬|!/g, " not ")
		.replace(/\|\||∨/g, " or ")
		.replace(/&&|∧/g, " and ")
		.replace(/⊕/g, " xor ")
		.replace(/[()]/g, " $& ")
		.split(/\s+/)
		.filter(Boolean);
	return hasil;
}

function parse(tokens) {
	let i = 0;
	const puncak = () => tokens[i];
	const makan = (x) => {
		if (tokens[i] === x) {
			i++;
			return true;
		}
		return false;
	};
	const bicond = () => {
		let kiri = impl();
		while (kiri && makan("<=>")) {
			const kanan = impl();
			if (!kanan) return null;
			const a = kiri;
			kiri = { jenis: "bicond", a, b: kanan };
		}
		return kiri;
	};
	const impl = () => {
		const kiri = atau();
		if (!kiri) return null;
		if (makan("=>")) {
			const kanan = impl();
			if (!kanan) return null;
			return { jenis: "impl", a: kiri, b: kanan };
		}
		return kiri;
	};
	const atau = () => {
		let kiri = xor();
		while (kiri && puncak() === "or") {
			makan("or");
			const kanan = xor();
			if (!kanan) return null;
			kiri = { jenis: "or", a: kiri, b: kanan };
		}
		return kiri;
	};
	const xor = () => {
		let kiri = dan();
		while (kiri && puncak() === "xor") {
			makan("xor");
			const kanan = dan();
			if (!kanan) return null;
			kiri = { jenis: "xor", a: kiri, b: kanan };
		}
		return kiri;
	};
	const dan = () => {
		let kiri = unary();
		while (kiri && puncak() === "and") {
			makan("and");
			const kanan = unary();
			if (!kanan) return null;
			kiri = { jenis: "and", a: kiri, b: kanan };
		}
		return kiri;
	};
	let kedalaman = 0;
	const unary = () => {
		if (makan("not")) {
			if (++kedalaman > 100) return null;
			const x = unary();
			kedalaman--;
			return x ? { jenis: "not", a: x } : null;
		}
		return primary();
	};
	const primary = () => {
		if (makan("(")) {
			if (++kedalaman > 100) return null;
			const x = bicond();
			kedalaman--;
			if (!x || !makan(")")) return null;
			return x;
		}
		const t = puncak();
		if (t === "true" || t === "false" || PROPOSISI.includes(t)) {
			i++;
			return t === "true" ? { jenis: "const", v: true } : t === "false" ? { jenis: "const", v: false } : { jenis: "atom", nama: t };
		}
		return null;
	};
	const hasil = bicond();
	if (!hasil || i !== tokens.length) return null;
	return hasil;
}

function nilaiPohon(pohon, nilai) {
	switch (pohon.jenis) {
		case "const": return pohon.v;
		case "atom": return Boolean(nilai[pohon.nama]);
		case "not": return !nilaiPohon(pohon.a, nilai);
		case "and": return nilaiPohon(pohon.a, nilai) && nilaiPohon(pohon.b, nilai);
		case "or": return nilaiPohon(pohon.a, nilai) || nilaiPohon(pohon.b, nilai);
		case "xor": return nilaiPohon(pohon.a, nilai) !== nilaiPohon(pohon.b, nilai);
		case "impl": return !nilaiPohon(pohon.a, nilai) || nilaiPohon(pohon.b, nilai);
		case "bicond": return nilaiPohon(pohon.a, nilai) === nilaiPohon(pohon.b, nilai);
		default: return null;
	}
}

function atomDipakai(pohon, kumpulan = new Set()) {
	if (!pohon) return kumpulan;
	if (pohon.jenis === "atom") kumpulan.add(pohon.nama);
	if (pohon.a) atomDipakai(pohon.a, kumpulan);
	if (pohon.b) atomDipakai(pohon.b, kumpulan);
	return kumpulan;
}

function tabel(teks) {
	const pohon = parse(token(teks));
	if (!pohon) return null;
	const atom = [...atomDipakai(pohon)].sort();
	if (!atom.length || atom.length > 3) return { atom, baris: [] };
	const baris = [];
	for (let i = 0; i < 1 << atom.length; i++) {
		const nilai = {};
		atom.forEach((a, j) => {
			nilai[a] = Boolean(i & (1 << (atom.length - 1 - j)));
		});
		baris.push({ nilai, hasil: nilaiPohon(pohon, nilai) });
	}
	return { atom, baris };
}

function tabelStr(teks) {
	const t = tabel(teks);
	if (!t) return null;
	if (!t.baris.length) return "Ekspresi tanpa proposisi. Hasil: " + (nilaiPohon(parse(token(teks)), {}) ? "benar" : "salah");
	const head = `${t.atom.join(" ")} | hasil`;
	const isi = t.baris.map((x) => `${t.atom.map((a) => Number(x.nilai[a])).join(" ")} | ${Number(x.hasil)}`);
	return [head, "-".repeat(head.length), ...isi].join("\n");
}

function gerbang(nama, a, b) {
	const x = a === "1" || a === "true";
	const y = b === "1" || b === "true";
	switch (nama) {
		case "and": return x && y;
		case "or": return x || y;
		case "xor": return x !== y;
		case "nand": return !(x && y);
		case "nor": return !(x || y);
		case "xnor": return x === y;
		case "not": return !x;
		default: return null;
	}
}

export function daftarLogika() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^logika/, "");
	if (!aksi) return `*Logika*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .logika tabel p and not q\n.logika gerbang and 1 0\n.logika implikasi p => q`;
	if (!AKSI.includes(aksi)) return `Aksi logika tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const t = String(text || "").trim();
	if (!t) return `Masukkan ekspresinya. Contoh: .logika ${aksi} p and q`;
	if (aksi === "gerbang") {
		const [nama, a, b] = t.split(/\s+/);
		const g = gerbang(String(nama || "").toLowerCase(), a, b);
		if (g === null) return `Format: .logika gerbang <${NAMA_GERBANG.join("|")}> <0|1> [0|1]`;
		return `${nama}(${a}${b !== undefined ? ", " + b : ""}) = ${g ? 1 : 0}`;
	}
	if (aksi === "tabel") {
		return tabelStr(t) || "Ekspresi tidak valid. Pakai p, q, r dengan and, or, not, xor, =>, <=>.";
	}
	if (aksi === "implikasi") {
		const bagian = t.split(/=>|->/).map((x) => x.trim());
		if (bagian.length !== 2) return "Format: .logika implikasi p => q";
		return `p => q setara dengan not (${bagian[0]}) or (${bagian[1]}).\n\n${tabelStr(`(${bagian[0]}) => (${bagian[1]})`)}`;
	}
	if (aksi === "kontraposisi") {
		const bagian = t.split(/=>|->/).map((x) => x.trim());
		if (bagian.length !== 2) return "Format: .logika kontraposisi p => q";
		return `Kontraposisi: not (${bagian[1]}) => not (${bagian[0]})`;
	}
	if (aksi === "ekuivalen") {
		const [kiri, kanan] = t.split(";").map((x) => x.trim());
		if (!kiri || !kanan) return "Format: .logika ekuivalen p => q ; not p or q";
		const a = tabelStr(kiri);
		const b = tabelStr(kanan);
		if (!a || !b) return "Salah satu ekspresi tidak valid.";
		const pohonA = parse(token(kiri));
		const pohonB = parse(token(kanan));
		let sama = Boolean(pohonA && pohonB);
		for (let i = 0; i < 8 && sama; i++) {
			const nilai = { p: Boolean(i & 4), q: Boolean(i & 2), r: Boolean(i & 1) };
			if (nilaiPohon(pohonA, nilai) !== nilaiPohon(pohonB, nilai)) sama = false;
		}
		return `${kiri}\n${a}\n\n${kanan}\n${b}\n\n${sama ? "Ekuivalen." : "Tidak ekuivalen."}`;
	}
	return `Aksi logika tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
