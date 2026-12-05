// Konversi satuan v40. Faktor konversi baku, bukan data karangan.

const TABEL = {
	panjang: {
		km: 1000, hm: 100, dam: 10, m: 1, dm: 0.1, cm: 0.01, mm: 0.001,
		in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344,
	},
	berat: {
		t: 1000, kg: 1, hg: 0.1, dag: 0.01, g: 0.001, dg: 0.0001, cg: 0.00001, mg: 0.000001,
		oz: 0.028349523125, lb: 0.45359237,
	},
	volume: {
		kl: 1000, hl: 100, dal: 10, l: 1, dl: 0.1, cl: 0.01, ml: 0.001,
		m3: 1000, cm3: 0.001, gal: 3.785411784, qt: 0.946352946,
	},
	luas: {
		km2: 1000000, ha: 10000, are: 100, m2: 1, cm2: 0.0001, ft2: 0.09290304, acre: 4046.8564224,
	},
	waktu: {
		minggu: 604800, hari: 86400, jam: 3600, menit: 60, detik: 1, ms: 0.001,
	},
	data: {
		bit: 0.125, byte: 1, kb: 1024, mb: 1048576, gb: 1073741824, tb: 1099511627776,
	},
	kecepatan: {
		"km/jam": 1 / 3.6, "m/s": 1, mph: 0.44704, knot: 0.514444,
	},
	sudut: {
		derajat: Math.PI / 180, radian: 1, gradian: Math.PI / 200, putaran: Math.PI * 2,
	},
	energi: {
		j: 1, kj: 1000, kal: 4.184, kkal: 4184, wh: 3600, kwh: 3600000,
	},
	tekanan: {
		pa: 1, kpa: 1000, bar: 100000, atm: 101325, mmhg: 133.322, psi: 6894.757,
	},
};

const NAMA = {
	panjang: "panjang", berat: "berat", volume: "volume", luas: "luas",
	waktu: "waktu", data: "data", kecepatan: "kecepatan",
};

function angka(n) {
	if (!Number.isFinite(n)) return "-";
	return n.toLocaleString("id-ID", { maximumFractionDigits: 6 });
}

function suhu(nilai, dari, ke) {
	const d = dari.toLowerCase();
	const k = ke.toLowerCase();
	const valid = ["c", "f", "k", "r"];
	if (!valid.includes(d) || !valid.includes(k)) return null;
	let c = nilai;
	if (d === "f") c = (nilai - 32) * (5 / 9);
	else if (d === "k") c = nilai - 273.15;
	else if (d === "r") c = nilai * (5 / 4);
	if (k === "c") return c;
	if (k === "f") return c * (9 / 5) + 32;
	if (k === "k") return c + 273.15;
	return c * (4 / 5);
}

function konversi(jenis, nilai, dari, ke) {
	if (jenis === "suhu") {
		const h = suhu(nilai, dari, ke);
		return h === null ? null : { hasil: h, satuan: ke.toLowerCase() };
	}
	const tabel = TABEL[jenis];
	if (!tabel) return null;
	const a = tabel[dari.toLowerCase()];
	const b = tabel[ke.toLowerCase()];
	if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
	return { hasil: (nilai * a) / b, satuan: ke.toLowerCase() };
}

const CONTOH = {
	suhu: "satuan suhu 30 c f",
	panjang: "satuan panjang 1 km m",
	berat: "satuan berat 2 kg g",
	volume: "satuan volume 1 l ml",
	luas: "satuan luas 1 ha m2",
	waktu: "satuan waktu 2 jam menit",
	data: "satuan data 1 mb kb",
	kecepatan: "satuan kecepatan 36 km/jam m/s",
	sudut: "satuan sudut 180 derajat radian",
	energi: "satuan energi 1 kkal kj",
	tekanan: "satuan tekanan 1 atm kpa",
};

export function daftarSatuan() {
	return Object.keys(CONTOH);
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^satuan/, "");
	if (!aksi) return `*Satuan*\n\nAksi: ${daftarSatuan().join(", ")}\n\nKetik .satuan <aksi> <nilai> <dari> <ke>\nContoh: .${CONTOH.suhu}`;
	const jenis = aksi;
	if (!CONTOH[jenis]) return `Aksi satuan tidak dikenal. Pilihan: ${daftarSatuan().join(", ")}`;
	const bagian = String(text || "").trim().split(/\s+/).filter(Boolean);
	if (bagian.length < 3) return `Format: .satuan ${jenis} <nilai> <dari> <ke>\nContoh: .${CONTOH[jenis]}`;
	const nilai = Number(bagian[0].replace(",", "."));
	if (!Number.isFinite(nilai)) return "Nilai harus berupa angka.";
	const hasil = konversi(jenis, nilai, bagian[1], bagian[2]);
	if (!hasil) return `Satuan tidak dikenal. Contoh: .${CONTOH[jenis]}`;
	return `${angka(nilai)} ${bagian[1].toLowerCase()} = ${angka(hasil.hasil)} ${hasil.satuan}`;
}
