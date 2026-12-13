// Primbon non-religius v56. Arti mimpi, nama, kecocokan, dan arah rezeki dari tabel lokal.
// Semua hasil deterministik dari teks masukan, tanpa API luar.

function hash(teks) {
	let h = 5381;
	for (let i = 0; i < teks.length; i++) h = ((h << 5) + h + teks.charCodeAt(i)) >>> 0;
	return h;
}

const BERARTI = {
	huruf: {
		a: "memimpin dan berani memulai",
		b: "tekun dan dapat dipercaya",
		c: "kreatif dan mudah bergaul",
		d: "teliti dan praktis",
		e: "penuh semangat dan cepat beradaptasi",
		f: "setia dan suka membantu",
		g: "tenang dan suka belajar hal baru",
		h: "optimis dan terbuka",
		i: "intuitif dan pendiam",
		j: "jujur dan apa adanya",
		k: "kuat pendirian",
		l: "lembut dan penyayang",
		m: "mandiri dan pekerja keras",
		n: "ramah dan mudah disukai",
		o: "optimis dan senang berbagi",
		p: "penyabar dan teratur",
		q: "unik dan berpikiran terbuka",
		r: "penuh ide dan berani",
		s: "sabar dan bijaksana",
		t: "teliti dan bertanggung jawab",
		u: "santai dan murah senyum",
		v: "aktif dan suka tantangan",
		w: "bijak dan dewasa",
		x: "mandiri dan tidak mudah terpengaruh",
		y: "ceria dan mudah akrab",
		z: "penuh tekad dan pantang menyerah",
	},
};

const MAKNA_MIMPI = [
	[/air|laut|sungai|hujan/, "Air melambangkan perasaan dan ketenangan. Mimpi ini sering dibaca sebagai tanda perlu menata ulang prioritas dan pikiran."],
	[/ular/, "Ular dibaca sebagai tanda perubahan besar atau orang baru yang akan hadir dalam hidupmu."],
	[/gigi/, "Mimpi gigi sering dikaitkan dengan rasa percaya diri dan cara kamu memandang penampilan di mata orang lain."],
	[/uang|emas|harta/, "Mimpi tentang uang dibaca sebagai tanda peluang rezeki atau ide usaha yang sedang mendekat."],
	[/rumah|gedung/, "Rumah melambangkan diri dan keluarga. Kondisinya dalam mimpi dibaca sebagai gambaran rasa amanmu saat ini."],
	[/terbang|melayang/, "Terbang dibaca sebagai keinginan bebas dari beban, atau keberanian mengambil langkah baru."],
	[/jatuh/, "Jatuh dibaca sebagai peringatan untuk lebih hati-hati mengambil keputusan penting."],
	[/api|kebakaran/, "Api melambangkan semangat dan emosi yang kuat. Perlu disalurkan ke hal positif agar tidak meledak."],
	[/buku|sekolah|belajar/, "Mimpi belajar dibaca sebagai tanda ada ilmu atau keterampilan baru yang akan berguna bagimu."],
	[/pohon|hutan|taman/, "Pepohonan melambangkan pertumbuhan. Hidupmu sedang atau akan tumbuh ke arah yang baik."],
	[/kucing/, "Kucing dibaca sebagai tanda kemandirian dan keberuntungan kecil dari orang terdekat."],
	[/anjing/, "Anjing melambangkan kesetiaan. Ada orang yang benar-benar peduli dan bisa diandalkan di dekatmu."],
	[/orang meninggal|meninggal|pemakaman/, "Mimpi tentang kematian dibaca sebagai tanda babak lama selesai dan babak baru dimulai."],
	[/pernikahan|menikah/, "Pernikahan dalam mimpi dibaca sebagai tanda komitmen pada tujuan atau rencana besar."],
];

export function artiMimpi(teks) {
	const t = String(teks || "").toLowerCase().trim();
	if (!t) return null;
	for (const [pola, makna] of MAKNA_MIMPI) if (new RegExp(`\\b(?:${pola.source})\\b`).test(t)) return makna;
	const praduga = [
		"Mimpi ini dibaca sebagai tanda ada hal baru yang sedang diproses pikiran bawah sadarmu.",
		"Mimpi ini dibaca sebagai pengingat untuk menata ulang rencana terdekatmu.",
		"Mimpi ini dibaca sebagai tanda energi dan kreativitasmu sedang naik.",
		"Mimpi ini dibaca sebagai isyarat untuk lebih sabar menghadapi orang di sekitarmu.",
	];
	return praduga[hash(t) % praduga.length];
}

export function artiNama(teks) {
	const nama = String(teks || "").trim().toLowerCase();
	if (!nama || !/[a-z]/.test(nama)) return null;
	const huruf = nama.replace(/[^a-z]/g, "")[0];
	const dasar = BERARTI.huruf[huruf] || "unik dan berkarakter";
	return `Huruf awal ${huruf.toUpperCase()} dibaca: ${dasar}. Nama ${nama} memberi kesan ${hash(nama) % 2 ? "hangat dan mudah diingat" : "tegas dan mudah dipercaya"}.`;
}

export function cocokNama(a, b) {
	const na = String(a || "").toLowerCase().replace(/[^a-z]/g, "");
	const nb = String(b || "").toLowerCase().replace(/[^a-z]/g, "");
	if (!na || !nb) return null;
	const setB = new Set(nb);
	const sama = [...new Set(na)].filter((c) => setB.has(c)).length;
	const dasar = Math.round((sama / Math.max(na.length, nb.length, 1)) * 100);
	const skor = Math.max(12, Math.min(98, 35 + dasar + (hash(na + nb) % 25)));
	const label = skor >= 80 ? "sangat cocok" : skor >= 60 ? "cukup cocok" : skor >= 40 ? "lumayan cocok" : "butuh usaha saling memahami";
	return { skor, label };
}

const ARAH = ["Utara", "Timur Laut", "Timur", "Tenggara", "Selatan", "Barat Daya", "Barat", "Barat Laut"];
const HOKI = ["kuning", "hijau", "biru", "merah", "ungu", "emas", "putih", "oranye"];

export function arahRezeki(teks) {
	const t = String(teks || "").trim();
	if (!t) return null;
	const h = hash(t.toLowerCase());
	return { arah: ARAH[h % ARAH.length], warna: HOKI[h % HOKI.length], angka: (h % 9) + 1 };
}

export function jalankan(command, text) {
	const bagian = String(text || "").trim().split(/\s+/).filter(Boolean);
	const cmd = String(command || "").toLowerCase().replace(/^primbon/, "");
	let aksi = cmd;
	let sisa = bagian.join(" ");
	if (!aksi) {
		aksi = (bagian.shift() || "").toLowerCase();
		sisa = bagian.join(" ");
	}
	if (aksi === "mimpi" || aksi === "artimimpi") {
		const kata = sisa.trim();
		if (!kata) return "Format: .primbon mimpi <kata kunci mimpi>\nContoh: .primbon mimpi gigi";
		const makna = artiMimpi(kata);
		return makna ? `*Arti Mimpi: ${kata}*\n\n${makna}` : "Kata kunci mimpi tidak valid.";
	}
	if (aksi === "arti" || aksi === "nama") {
		if (!sisa.trim()) return "Format: .primbon arti <nama>\nContoh: .primbon arti Rina";
		return artiNama(sisa) || "Nama tidak valid.";
	}
	if (aksi === "cocok") {
		const pakaiPisah = /[|,]/.test(sisa);
		const [a, b] = pakaiPisah ? sisa.split(/[|,]/).map((x) => x.trim()) : sisa.trim().split(/\s+/);
		if (!a || !b) return "Format: .primbon cocok <nama1> <nama2>\nContoh: .primbon cocok Rina Budi, atau .primbon cocok Rina Amelia | Budi Santoso";
		const hasil = cocokNama(a, b);
		return hasil ? `*Kecocokan ${a} dan ${b}*\n\nSkor: ${hasil.skor} persen (${hasil.label}).` : "Nama tidak valid.";
	}
	if (aksi === "rezeki" || aksi === "arah") {
		if (!sisa.trim()) return "Format: .primbon rezeki <nama atau tanggal lahir>\nContoh: .primbon rezeki Rina";
		const r = arahRezeki(sisa);
		return r ? `*Arah Rezeki*\n\nArah baik: ${r.arah}\nWarna hoki: ${r.warna}\nAngka hoki: ${r.angka}` : "Masukan tidak valid.";
	}
	return "*Primbon*\n\nAksi:\n- mimpi <kata>\n- arti <nama>\n- cocok <nama1> <nama2>\n- rezeki <nama/tanggal>\n\nContoh: .primbon cocok Rina Budi";
}

export const _uji = { hash, MAKNA_MIMPI };
