// Teori musik v52. Nada, tangga nada, akor, harmoni, ritme, notasi, dan alat.
// Semua perhitungan dari nada dasar dan interval baku.

const NADA = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const HURUF = ["C", "D", "E", "F", "G", "A", "B"];
const SOLFEGE = ["do", "di", "re", "ri", "mi", "fa", "fi", "sol", "si", "la", "li", "ti"];

const AKSI = [
	"akor", "tangga", "transpose", "frekuensi", "interval", "progresi",
	"nada", "midi", "oktaf", "enharmonik", "balik",
	"mode", "kromatik", "pentatonik", "blues", "harmonikminor", "melodiminor", "wholetone", "diminished", "derajat",
	"akorbalik", "akorkomponen", "akoranalisis", "akorseventh", "akorsus", "akorextended", "power",
	"birama", "tempo", "ketuk", "triplet", "pola",
	"kunci", "harmonisasi", "kadens", "lingkar", "relatif",
	"notasi", "solfege", "notasiangka",
	"tuning", "capo", "fretboard", "piano", "drum", "periode",
];

const AKOR = {
	mayor: [0, 4, 7], minor: [0, 3, 7], dim: [0, 3, 6], aug: [0, 4, 8],
	sus2: [0, 2, 7], sus4: [0, 5, 7], "7": [0, 4, 7, 10], maj7: [0, 4, 7, 11],
	min7: [0, 3, 7, 10], dim7: [0, 3, 6, 9], m7b5: [0, 3, 6, 10],
};
const TANGGA = {
	mayor: [0, 2, 4, 5, 7, 9, 11],
	minor: [0, 2, 3, 5, 7, 8, 10],
	harmonikminor: [0, 2, 3, 5, 7, 8, 11],
	melodiminor: [0, 2, 3, 5, 7, 9, 11],
	kromatik: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
	wholetone: [0, 2, 4, 6, 8, 10],
	diminished: [0, 2, 3, 5, 6, 8, 9, 11],
	pentatonik: [0, 2, 4, 7, 9],
	blues: [0, 3, 5, 6, 7, 10],
};
const MODE = {
	ionian: TANGGA.mayor, dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10],
	lydian: [0, 2, 4, 6, 7, 9, 11], mixolydian: [0, 2, 4, 5, 7, 9, 10], aeolian: TANGGA.minor,
	locrian: [0, 1, 3, 5, 6, 8, 10],
};
const INTERVAL = ["prim", "sekunda minor", "sekunda mayor", "ters minor", "ters mayor", "kuart", "triton", "kuint", "sekst minor", "sekst mayor", "septim minor", "septim mayor", "oktaf"];

const PETA = {
	"dasar nada": ["nada", "midi", "oktaf", "enharmonik", "frekuensi", "interval", "balik", "periode"],
	"tangga nada": ["tangga", "mode", "kromatik", "pentatonik", "blues", "harmonikminor", "melodiminor", "wholetone", "diminished", "derajat"],
	akor: ["akor", "akorbalik", "akorkomponen", "akoranalisis", "akorseventh", "akorsus", "akorextended", "power", "progresi"],
	harmoni: ["transpose", "kunci", "harmonisasi", "kadens", "lingkar", "relatif"],
	ritme: ["birama", "tempo", "ketuk", "triplet", "pola", "drum"],
	notasi: ["notasi", "solfege", "notasiangka"],
	alat: ["tuning", "capo", "fretboard", "piano"],
};

const CONTOH = {
	akor: "musik akor C mayor", tangga: "musik tangga A minor", transpose: "musik transpose C#4 3",
	frekuensi: "musik frekuensi A4", interval: "musik interval C4 E4", progresi: "musik progresi C mayor",
	nada: "musik nada A4", midi: "musik midi A4", oktaf: "musik oktaf A4 1", enharmonik: "musik enharmonik C#4",
	balik: "musik balik C4 E4", mode: "musik mode D dorian", kromatik: "musik kromatik C",
	pentatonik: "musik pentatonik A minor", blues: "musik blues A", harmonikminor: "musik harmonikminor A",
	melodiminor: "musik melodiminor A", wholetone: "musik wholetone C", diminished: "musik diminished C",
	derajat: "musik derajat C E mayor", akorbalik: "musik akorbalik C mayor",
	akorkomponen: "musik akorkomponen C mayor", akoranalisis: "musik akoranalisis C E G",
	akorseventh: "musik akorseventh C", akorsus: "musik akorsus D", akorextended: "musik akorextended C",
	power: "musik power E", birama: "musik birama 4/4", tempo: "musik tempo 120", ketuk: "musik ketuk 120 1/8",
	triplet: "musik triplet 120", pola: "musik pola rock", kunci: "musik kunci C D E F G A B",
	harmonisasi: "musik harmonisasi C mayor", kadens: "musik kadens autentik", lingkar: "musik lingkar C",
	relatif: "musik relatif C mayor", notasi: "musik notasi F#4", solfege: "musik solfege do re mi",
	notasiangka: "musik notasiangka 1 2 3 4 5 6 7 C", tuning: "musik tuning gitar",
	capo: "musik capo G C D 3", fretboard: "musik fretboard", piano: "musik piano", drum: "musik drum rock",
	periode: "musik periode 440",
};

function fmt(n, d = 2) {
	if (!Number.isFinite(n)) return "-";
	return n.toLocaleString("id-ID", { maximumFractionDigits: d });
}

function parseNada(teks) {
	const m = String(teks || "").toUpperCase().match(/^([A-G])(#|B)?(-?\d)?$/);
	if (!m) return null;
	const alami = NADA.indexOf(m[1]);
	if (alami < 0) return null;
	let n = alami + (m[2] === "#" ? 1 : m[2] === "B" ? -1 : 0);
	let oktaf = m[3] !== undefined ? Number(m[3]) : 4;
	// Nada seperti Cb dan B# melintasi batas oktaf.
	if (n < 0) {
		n += 12;
		oktaf -= 1;
	} else if (n > 11) {
		n -= 12;
		oktaf += 1;
	}
	return { n, oktaf };
}

function nadaDari(n, oktaf = 4) {
	const nn = ((n % 12) + 12) % 12;
	return NADA[nn] + (oktaf + Math.floor(n / 12));
}

function midi(nada) {
	return (nada.oktaf + 1) * 12 + nada.n;
}

function daftarNada(root, semitone, oktaf = 4) {
	return semitone.map((s) => nadaDari(root.n + s, oktaf));
}

function frekuensi(nada) {
	return 440 * Math.pow(2, (midi(nada) - 69) / 12);
}

function hub() {
	const baris = ["*Musik*", ""];
	for (const [judul, daftar] of Object.entries(PETA)) {
		baris.push(`*${judul}*`);
		baris.push(daftar.join(", "));
		baris.push("");
	}
	baris.push("Aksi: ketik .musik <aksi> <argumen>.");
	baris.push("Contoh: .musik akor C mayor, .musik mode D dorian, .musik tempo 120.");
	return baris.join("\n");
}

export function daftarMusik() {
	return AKSI;
}

export function jalankan(command, text) {
	let aksi = String(command || "").toLowerCase().replace(/^musik/, "");
	let sisa = String(text || "");
	if (!aksi) {
		const bagian = sisa.trim().split(/\s+/).filter(Boolean);
		aksi = (bagian.shift() || "").toLowerCase();
		sisa = bagian.join(" ");
	}
	const b = sisa.trim().split(/\s+/).filter(Boolean);
	const root = parseNada(b[0]);
	if (!aksi) return hub();
	if (!AKSI.includes(aksi)) return `Aksi musik tidak dikenal. Ketik .musik untuk daftar aksi.`;

	if (aksi === "akor") {
		if (!root) return `Format: .${CONTOH.akor}`;
		const jenis = (b[1] || "mayor").toLowerCase();
		if (!AKOR[jenis]) return `Jenis akor: ${Object.keys(AKOR).join(", ")}`;
		return `Akor ${b[0]} ${jenis}: ${daftarNada(root, AKOR[jenis]).join(" ")}`;
	}
	if (aksi === "tangga") {
		if (!root) return `Format: .${CONTOH.tangga}`;
		const jenis = (b[1] || "mayor").toLowerCase();
		if (!TANGGA[jenis]) return `Jenis tangga: ${Object.keys(TANGGA).join(", ")}`;
		return `Tangga ${b[0]} ${jenis}: ${daftarNada(root, TANGGA[jenis]).join(" ")}`;
	}
	if (aksi === "transpose") {
		const n = Number(b[1]);
		if (!root || !Number.isInteger(n)) return `Format: .${CONTOH.transpose}`;
		return `Transpose ${b[0]} sejauh ${n} semitone: ${nadaDari(root.n + n, root.oktaf + Math.floor((root.n + n) / 12))}`;
	}
	if (aksi === "frekuensi") {
		if (!root) return `Format: .${CONTOH.frekuensi}`;
		return `Frekuensi ${b[0]}: ${fmt(frekuensi(root))} Hz`;
	}
	if (aksi === "interval") {
		const dua = parseNada(b[1]);
		if (!root || !dua) return `Format: .${CONTOH.interval}`;
		const selisih = Math.abs(midi(dua) - midi(root));
		const nama = selisih >= 12 ? `${Math.floor(selisih / 12)} oktaf lebih ${INTERVAL[selisih % 12]}` : INTERVAL[selisih];
		return `${selisih} semitone: ${nama || "-"}`;
	}
	if (aksi === "progresi") {
		if (!root) return `Format: .${CONTOH.progresi}`;
		const jenis = (b[1] || "mayor").toLowerCase();
		const mayor = jenis !== "minor";
		const tangga = mayor ? TANGGA.mayor : TANGGA.minor;
		const kualitas = mayor ? ["mayor", "minor", "minor", "mayor", "mayor", "minor", "dim"] : ["minor", "dim", "mayor", "minor", "minor", "mayor", "mayor"];
		const pola = [0, 4, 5, 3];
		const akor = pola.map((d) => daftarNada({ n: root.n + tangga[d], oktaf: root.oktaf }, AKOR[kualitas[d]]).join("-"));
		return `Progresi ${mayor ? "I-V-vi-IV" : "i-v-VI-iv"} ${b[0]} ${jenis}:\n${akor.join(" | ")}`;
	}

	if (aksi === "nada") {
		if (!root) return `Format: .${CONTOH.nada}`;
		return `Nada: ${nadaDari(root.n, root.oktaf)}\nFrekuensi: ${fmt(frekuensi(root))} Hz\nMIDI: ${midi(root)}\nKelas nada: ${NADA[root.n]}`;
	}
	if (aksi === "midi") {
		if (root) return `${b[0]} = MIDI ${midi(root)}`;
		const n = Number(b[0]);
		if (Number.isInteger(n) && n >= 0 && n <= 127) return `MIDI ${n} = ${nadaDari(n % 12, Math.floor(n / 12) - 1)}`;
		return "Format: .musik midi A4 atau .musik midi 69";
	}
	if (aksi === "oktaf") {
		const delta = Number(b[1]);
		if (!root || !Number.isInteger(delta)) return `Format: .${CONTOH.oktaf}`;
		const ok = Math.max(0, Math.min(9, root.oktaf + delta));
		return `${b[0]} digeser ${delta} oktaf: ${nadaDari(root.n, ok)}`;
	}
	if (aksi === "enharmonik") {
		if (!root) return `Format: .${CONTOH.enharmonik}`;
		const hasil = new Set();
		HURUF.forEach((h) => {
			const i = NADA.indexOf(h);
			if (i === root.n) hasil.add(h);
			if ((i + 1) % 12 === root.n) hasil.add(h + "#");
			if ((i - 1 + 12) % 12 === root.n) hasil.add(h + "b");
		});
		return `Padanan untuk ${NADA[root.n]}: ${[...hasil].join(", ")}`;
	}
	if (aksi === "balik") {
		const dua = parseNada(b[1]);
		if (!root || !dua) return `Format: .${CONTOH.balik}`;
		const semi = ((midi(dua) - midi(root)) % 12 + 12) % 12;
		const balik = (12 - semi) % 12;
		return `Interval: ${INTERVAL[semi] || semi + " semitone"}\nDibalik: ${INTERVAL[balik] || balik + " semitone"}`;
	}
	if (aksi === "periode") {
		const f = Number(b[0]);
		if (!(f > 0)) return `Format: .${CONTOH.periode}`;
		return `Frekuensi ${fmt(f)} Hz\nPeriode: ${fmt(1 / f, 6)} detik (${fmt(1000 / f, 3)} ms)`;
	}

	if (aksi === "mode") {
		const jenis = (b[1] || "ionian").toLowerCase();
		if (!root || !MODE[jenis]) return `Format: .musik mode D dorian\nMode: ${Object.keys(MODE).join(", ")}`;
		return `Mode ${b[0]} ${jenis}: ${daftarNada(root, MODE[jenis]).join(" ")}`;
	}
	if (["kromatik", "pentatonik", "blues", "harmonikminor", "melodiminor", "wholetone", "diminished"].includes(aksi)) {
		let interval = TANGGA[aksi];
		if (aksi === "pentatonik") interval = (b[1] || "").toLowerCase() === "minor" ? [0, 3, 5, 7, 10] : TANGGA.pentatonik;
		if (!root) return `Format: .musik ${aksi} C`;
		return `Tangga ${b[0]} ${aksi}: ${daftarNada(root, interval).join(" ")}`;
	}
	if (aksi === "derajat") {
		const target = parseNada(b[1]);
		const jenis = (b[2] || "mayor").toLowerCase();
		if (!root || !target || !TANGGA[jenis]) return `Format: .${CONTOH.derajat}`;
		const skala = TANGGA[jenis].map((x) => (root.n + x) % 12);
		const i = skala.indexOf(target.n);
		return i < 0 ? `${NADA[target.n]} tidak ada di tangga ${b[0]} ${jenis}.` : `${NADA[target.n]} adalah derajat ke-${i + 1} dari tangga ${b[0]} ${jenis}.`;
	}

	if (aksi === "akorbalik" || aksi === "akorkomponen") {
		if (!root) return `Format: .musik ${aksi} C mayor`;
		const jenis = (b[1] || "mayor").toLowerCase();
		if (!AKOR[jenis]) return `Jenis akor: ${Object.keys(AKOR).join(", ")}`;
		const interval = AKOR[jenis];
		if (aksi === "akorkomponen") {
			const nama = { 0: "akar", 3: "terts kecil", 4: "terts besar", 6: "triton", 7: "kuint", 8: "kuint augmented", 9: "sekst", 10: "septim kecil", 11: "septim besar" };
			return interval.map((x) => `${nama[x] || x + " semitone"}: ${nadaDari(root.n + x, root.oktaf)}`).join("\n");
		}
		const hasil = [];
		for (let k = 0; k < interval.length; k++) {
			const inv = interval.slice(k).concat(interval.slice(0, k).map((x) => x + 12));
			const notes = inv.map((x) => nadaDari(root.n + x, root.oktaf));
			hasil.push(`${k === 0 ? "root position" : "inversi " + k}: ${notes.join(" ")}`);
		}
		return hasil.join("\n");
	}
	if (aksi === "akoranalisis") {
		const notes = b.map(parseNada);
		if (notes.length < 2 || notes.some((x) => !x)) return `Format: .${CONTOH.akoranalisis}`;
		const pcs = [...new Set(notes.map((x) => x.n))];
		const hasil = [];
		for (const r of pcs) {
			const rel = pcs.map((x) => ((x - r) % 12 + 12) % 12).sort((a, c) => a - c);
			for (const [jenis, interval] of Object.entries(AKOR)) {
				if (interval.length === rel.length && [...interval].sort((a, c) => a - c).every((x, i) => x === rel[i])) hasil.push(`${NADA[r]} ${jenis}`);
			}
		}
		return hasil.length ? `Kemungkinan akor: ${[...new Set(hasil)].join(", ")}` : `Tidak dikenali. Kelas nada: ${pcs.map((x) => NADA[x]).join(" ")}`;
	}
	if (aksi === "akorseventh") {
		if (!root) return `Format: .musik akorseventh C`;
		const daftar = { "7": [0, 4, 7, 10], maj7: [0, 4, 7, 11], min7: [0, 3, 7, 10], dim7: [0, 3, 6, 9], m7b5: [0, 3, 6, 10] };
		return Object.entries(daftar).map(([n, x]) => `${n}: ${daftarNada(root, x).join(" ")}`).join("\n");
	}
	if (aksi === "akorsus") {
		if (!root) return `Format: .musik akorsus D`;
		return `sus2: ${daftarNada(root, AKOR.sus2).join(" ")}\nsus4: ${daftarNada(root, AKOR.sus4).join(" ")}`;
	}
	if (aksi === "akorextended") {
		if (!root) return `Format: .musik akorextended C`;
		return `9: ${daftarNada(root, [0, 4, 7, 14]).join(" ")}\n11: ${daftarNada(root, [0, 4, 7, 14, 17]).join(" ")}\n13: ${daftarNada(root, [0, 4, 7, 14, 17, 21]).join(" ")}`;
	}
	if (aksi === "power") {
		if (!root) return `Format: .musik power E`;
		return `Power chord ${b[0]}: ${daftarNada(root, [0, 7, 12]).join(" ")}`;
	}

	if (aksi === "birama") {
		const m = String(b[0] || "").match(/^(\d{1,2})\/(\d{1,2})$/);
		if (!m) return `Format: .musik birama 4/4`;
		const atas = Number(m[1]);
		const bawah = Number(m[2]);
		if (![1, 2, 4, 8, 16].includes(bawah) || atas < 1 || atas > 16) return "Birama tidak valid. Contoh 4/4, 3/4, 6/8.";
		return `${atas}/${bawah}: ${atas} ketukan, tiap ketukan bernilai 1/${bawah}.\nTotal ${atas}/${bawah} not penuh.\nUmum: 4/4 (pop), 3/4 (waltz), 6/8 (terner).`;
	}
	if (aksi === "tempo") {
		const bpm = Number(b[0]);
		if (!(bpm >= 20 && bpm <= 400)) return `Format: .${CONTOH.tempo}`;
		const ms = 60000 / bpm;
		return `Tempo ${bpm} BPM\nSatu ketuk: ${fmt(ms)} ms\nSatu birama 4/4: ${fmt(ms * 4)} ms\nKetuk per detik: ${fmt(bpm / 60)}`;
	}
	if (aksi === "ketuk") {
		const bpm = Number(b[0]);
		if (!(bpm >= 20 && bpm <= 400)) return "Format: .musik ketuk <bpm> [1/1|1/2|1/4|1/8|1/16]";
		const nilai = String(b[1] || "1/4");
		const m = nilai.match(/^1\/(\d+)$/);
		const pecahan = m ? Number(m[1]) : null;
		if (!pecahan) return "Nilai ketuk: 1/1, 1/2, 1/4, 1/8, 1/16.";
		const ms = (60000 / bpm) * (4 / pecahan);
		return `Nada 1/${pecahan} pada ${bpm} BPM: ${fmt(ms)} ms (${fmt(ms / 1000, 3)} detik)`;
	}
	if (aksi === "triplet") {
		const bpm = Number(b[0]);
		if (!(bpm >= 20 && bpm <= 400)) return `Format: .${CONTOH.triplet}`;
		const beat = 60000 / bpm;
		return `Satu ketuk: ${fmt(beat)} ms\nTriplet seperdelapan: ${fmt(beat / 3)} ms\nShuffle 2:1: panjang ${fmt((beat * 2) / 3)} ms, pendek ${fmt(beat / 3)} ms`;
	}
	if (aksi === "pola" || aksi === "drum") {
		const nama = (b[0] || "rock").toLowerCase();
		const pola = {
			rock: ["K.......K.......", "....S.......S...", "H.H.H.H.H.H.H.H."],
			pop: ["K.......K.......", "....S.......S...", "H.H.H.H.H.H.H.H."],
			funk: ["K..K..K...K.....", "....S..S..S..S..", "H.HHH.H.HHH.H.H."],
			waltz: ["K...........K...", "......S.......S.", "H.H.H.H.H.H.H.H."],
		}[nama];
		if (!pola) return `Pola: ${Object.keys({ rock: 1, pop: 1, funk: 1, waltz: 1 }).join(", ")}`;
		const label = ["Kick ", "Snare", "Hat  "];
		return `*Pola ${nama}* (16 langkah)\n${pola.map((x, i) => `${label[i]} ${x}`).join("\n")}\nK = kick, S = snare, H = hi-hat, . = diam`;
	}

	if (aksi === "kunci") {
		const notes = b.map(parseNada).filter(Boolean);
		if (notes.length < 3) return `Format: .${CONTOH.kunci}`;
		const pcs = new Set(notes.map((x) => x.n));
		const hasil = [];
		for (const [nama, interval] of [["mayor", TANGGA.mayor], ["minor", TANGGA.minor]]) {
			for (let r = 0; r < 12; r++) {
				const skala = new Set(interval.map((x) => (r + x) % 12));
				const cocok = [...pcs].filter((x) => skala.has(x)).length;
				const skor = cocok - (skala.size - cocok) * 0.5;
				hasil.push({ nama: `${NADA[r]} ${nama}`, skor });
			}
		}
		hasil.sort((a, c) => c.skor - a.skor);
		return `Perkiraan kunci:\n${hasil.slice(0, 3).map((x, i) => `${i + 1}. ${x.nama} (skor ${fmt(x.skor, 1)})`).join("\n")}\nHeuristik dari nada yang diberikan.`;
	}
	if (aksi === "harmonisasi") {
		if (!root) return `Format: .${CONTOH.harmonisasi}`;
		const mayor = (b[1] || "mayor").toLowerCase() !== "minor";
		const skala = mayor ? TANGGA.mayor : TANGGA.minor;
		const kualitas = mayor ? ["mayor", "minor", "minor", "mayor", "mayor", "minor", "dim"] : ["minor", "dim", "mayor", "minor", "minor", "mayor", "mayor"];
		const romawi = mayor ? ["I", "ii", "iii", "IV", "V", "vi", "vii"] : ["i", "ii", "III", "iv", "v", "VI", "VII"];
		return skala.map((x, i) => `${romawi[i]} ${NADA[(root.n + x) % 12]} ${kualitas[i]}: ${daftarNada({ n: root.n + x, oktaf: root.oktaf }, AKOR[kualitas[i]]).join(" ")}`).join("\n");
	}
	if (aksi === "kadens") {
		const data = {
			autentik: "V ke I. Paling kuat, seperti G ke C di C mayor.",
			plagal: "IV ke I. Disebut kadens amen, seperti F ke C.",
			setengah: "Berakhir di V. Terasa menggantung, seperti C ke G.",
			tipuan: "V ke vi. Terasa seperti selesai, tetapi tidak, seperti G ke Am.",
		};
		const nama = (b[0] || "").toLowerCase();
		if (!nama) return `Kadens:\n${Object.entries(data).map(([k, v]) => `- ${k}: ${v}`).join("\n")}`;
		return data[nama] || `Kadens ${nama} tidak ada. Pilihan: ${Object.keys(data).join(", ")}`;
	}
	if (aksi === "lingkar") {
		if (!root) return `Format: .${CONTOH.lingkar}`;
		const urut = Array.from({ length: 12 }, (_, i) => NADA[(root.n + i * 7) % 12]);
		return `Lingkar kuint dari ${b[0]}:\n${urut.join(" -> ")}`;
	}
	if (aksi === "relatif") {
		if (!root) return `Format: .${CONTOH.relatif}`;
		const minor = (b[1] || "mayor").toLowerCase() === "minor";
		const n = minor ? root.n + 3 : root.n - 3;
		return `${b[0]} ${minor ? "minor" : "mayor"} berelasi dengan ${nadaDari(n, root.oktaf)} ${minor ? "mayor" : "minor"}.`;
	}

	if (aksi === "notasi") {
		if (!root) return `Format: .${CONTOH.notasi}`;
		return `${b[0]} = ${SOLFEGE[root.n]}`;
	}
	if (aksi === "solfege") {
		const hasil = b.map((x) => {
			const i = SOLFEGE.indexOf(x.toLowerCase());
			return i < 0 ? null : NADA[i];
		});
		if (hasil.some((x) => !x)) return `Format: .${CONTOH.solfege}\nSolmisasi: ${SOLFEGE.join(", ")}`;
		return `Solmisasi: ${hasil.join(" ")}`;
	}
	if (aksi === "notasiangka") {
		const kunci = parseNada(b[b.length - 1]);
		if (!kunci || b.length < 2) return `Format: .${CONTOH.notasiangka}`;
		const skala = TANGGA.mayor.map((x) => (kunci.n + x) % 12);
		const hasil = b.slice(0, -1).map((x) => {
			const m = x.match(/^([0-7])([#b]?)$/);
			if (!m) return "?";
			const d = Number(m[1]);
			if (d === 0) return "-";
			let n = skala[d - 1];
			if (m[2] === "#") n = (n + 1) % 12;
			if (m[2] === "b") n = (n - 1 + 12) % 12;
			return NADA[n];
		});
		return `Not angka ${b.slice(0, -1).join(" ")} di kunci ${b[b.length - 1]} mayor: ${hasil.join(" ")}`;
	}

	if (aksi === "tuning") {
		const senar = {
			gitar: ["E2", "A2", "D3", "G3", "B3", "E4"],
			bass: ["E1", "A1", "D2", "G2"],
			ukulele: ["G4", "C4", "E4", "A4"],
			biola: ["G3", "D4", "A4", "E5"],
		};
		const nama = (b[0] || "gitar").toLowerCase();
		if (!senar[nama]) return `Tuning: ${Object.keys(senar).join(", ")}`;
		const daftar = senar[nama];
		return `Tuning ${nama}:\n${daftar.map((x, i) => `Senar ${i + 1}: ${x} (${fmt(frekuensi(parseNada(x)))} Hz)`).join("\n")}`;
	}
	if (aksi === "capo") {
		const n = Number(b[b.length - 1]);
		if (!Number.isInteger(n) || n < 0 || n > 12) return `Format: .${CONTOH.capo}`;
		const akor = b.slice(0, -1);
		if (!akor.length) return "Masukkan akor sebelum angka capo.";
		const hasil = akor.map((x) => {
			const m = x.match(/^([A-G][#b]?)(.*)$/i);
			if (!m) return x;
			const r = parseNada(m[1]);
			return r ? nadaDari(r.n + n, 4).replace(/\d/, "") + m[2] : x;
		});
		return `Bentuk: ${akor.join(" ")}\nCapo ${n}:\nBunyi: ${hasil.join(" ")}`;
	}
	if (aksi === "fretboard") {
		const tuning = [40, 45, 50, 55, 59, 64];
		const label = ["E2", "A2", "D3", "G3", "B3", "E4"];
		const baris = ["     " + Array.from({ length: 13 }, (_, i) => String(i).padStart(2)).join(" ")];
		tuning.forEach((m, i) => {
			const isi = Array.from({ length: 13 }, (_, f) => {
				const n = (m + f) % 12;
				return NADA[n].padStart(2);
			});
			baris.push(label[i].padEnd(4) + isi.join(" "));
		});
		return `Fretboard standar (fret 0-12):\n${baris.join("\n")}`;
	}
	if (aksi === "piano") {
		return [
			"Papan piano satu oktaf:",
			"Hitam:      C#  D#      F#  G#  A#",
			"Putih:  C   D   E   F   G   A   B   C",
			"Posisi: 1   2   3   4   5   6   7   8",
		].join("\n");
	}
	return hub();
}
