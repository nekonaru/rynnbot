// Teori musik v52. Nada, tangga nada, akor, harmoni, ritme, notasi, dan alat.
// Semua perhitungan dari nada dasar dan interval baku.
import * as data from "../data-state.js";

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
	"lagu", "instrument", "jangkauan", "intervalnama", "intervalsusun", "tangganama", "modenama",
	"fungsiharmoni", "modulasi", "akorroman", "akornext", "akorvoicing", "arpeggio", "bassline",
	"tempoistilah", "biramakompleks", "poliritme", "groove", "ritme", "metronom", "ketukdaftar",
	"suara", "dinamika", "artikulasi", "equalizer", "fretchord", "pianochord", "tabulatur",
	"carinada", "sampel", "audioinfo", "desibel", "komposisi", "melodi", "notbalok",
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
	"dasar nada": ["nada", "midi", "oktaf", "enharmonik", "frekuensi", "interval", "intervalnama", "intervalsusun", "balik", "periode"],
	"tangga nada": ["tangga", "mode", "kromatik", "pentatonik", "blues", "harmonikminor", "melodiminor", "wholetone", "diminished", "derajat", "tangganama", "modenama"],
	akor: ["akor", "akorbalik", "akorkomponen", "akoranalisis", "akorseventh", "akorsus", "akorextended", "power", "progresi", "akorroman", "akornext", "akorvoicing", "arpeggio", "bassline"],
	harmoni: ["transpose", "kunci", "harmonisasi", "kadens", "lingkar", "relatif", "fungsiharmoni", "modulasi"],
	ritme: ["birama", "tempo", "ketuk", "triplet", "pola", "drum", "tempoistilah", "biramakompleks", "poliritme", "groove", "ritme", "metronom", "ketukdaftar"],
	notasi: ["notasi", "solfege", "notasiangka", "notbalok"],
	alat: ["tuning", "capo", "fretboard", "piano", "fretchord", "pianochord", "tabulatur", "carinada"],
	"lagu dan audio": ["lagu", "instrument", "jangkauan", "suara", "dinamika", "artikulasi", "equalizer", "sampel", "audioinfo", "desibel", "komposisi", "melodi"],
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

function hub(prefix = ".") {
	return menuMusik("", prefix);
}

export function daftarMusik() {
	return AKSI;
}

export const ALIAS_MUSIK = ["musikakor", "musiktangga", "musiktranspose", "musikfrekuensi", "musikinterval", "musikprogresi"];

export function menuMusik(setv = "", prefix = ".") {
	const baris = [`╭──❍「 *MUSIK* 」❍`, `│${setv} ${prefix}musik <aksi> (${AKSI.length} aksi)`];
	for (const [judul, daftar] of Object.entries(PETA)) {
		baris.push(`├ *${judul[0].toUpperCase()}${judul.slice(1)}* (${daftar.length})`);
		for (const aksi of daftar) baris.push(`│${setv} ${prefix}musik ${aksi}`);
	}
	baris.push("├ *Alias*");
	for (const alias of ALIAS_MUSIK) baris.push(`│${setv} ${prefix}${alias}`);
	baris.push("╰──────❍");
	baris.push(`Contoh: ${prefix}musik akor C mayor`);
	return baris.join("\n");
}

// Versi ringkas untuk allmenu, sejajar blok ringkas kategori lain:
// hanya kepala, kelompok beserta jumlahnya, alias, dan penunjuk menu penuh.
export function ringkasanMusik(setv = "", prefix = ".") {
	const baris = [`╭──❍「 *MUSIK* 」❍`, `│${setv} ${prefix}musik <aksi> (${AKSI.length} aksi)`, `│${setv} ${prefix}menu musik (semua aksi)`];
	for (const [judul, daftar] of Object.entries(PETA)) {
		baris.push(`├ *${judul[0].toUpperCase()}${judul.slice(1)}* (${daftar.length})`);
	}
	baris.push(`├ *Alias* (${ALIAS_MUSIK.length})`);
	for (const alias of ALIAS_MUSIK) baris.push(`│${setv} ${prefix}${alias}`);
	baris.push("╰──────❍");
	return baris.join("\n");
}

export function jalankan(command, text, prefix = ".") {
	let aksi = String(command || "").toLowerCase().replace(/^musik/, "");
	let sisa = String(text || "");
	if (!aksi) {
		const bagian = sisa.trim().split(/\s+/).filter(Boolean);
		aksi = (bagian.shift() || "").toLowerCase();
		sisa = bagian.join(" ");
	}
	const b = sisa.trim().split(/\s+/).filter(Boolean);
	const root = parseNada(b[0]);
	if (!aksi) return hub(prefix);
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
	if (aksi === "intervalnama") {
		const n = Number(b[0]);
		if (!Number.isInteger(n) || n < 0 || n > 12) return "Format: .musik intervalnama <0-12>";
		return `${n} semitone: ${INTERVAL[n]}`;
	}
	if (aksi === "intervalsusun") {
		const daftar = b.map(Number).filter((x) => Number.isInteger(x) && x >= 0 && x <= 24);
		if (!daftar.length) return "Format: .musik intervalsusun 4 3";
		const hasil = [0];
		for (const x of daftar) hasil.push(hasil[hasil.length - 1] + x);
		return `Dari C4: ${hasil.map((x) => nadaDari(x, 4)).join(" ")}`;
	}
	if (aksi === "tangganama" || aksi === "modenama") {
		const notes = b.map(parseNada).filter(Boolean);
		if (notes.length < 3) return `Format: .musik ${aksi} C D E F G A B`;
		const pcs = [...new Set(notes.map((x) => x.n))].sort((a, c) => a - c);
		const sumber = aksi === "modenama" ? MODE : { ...TANGGA, ...MODE };
		const hasil = [];
		for (const [nama, interval] of Object.entries(sumber)) {
			for (let r = 0; r < 12; r++) {
				const skala = [...new Set(interval.map((x) => (r + x) % 12))].sort((a, c) => a - c);
				if (skala.length === pcs.length && skala.every((x, i) => x === pcs[i])) hasil.push(`${NADA[r]} ${nama}`);
			}
		}
		return hasil.length ? `Kemungkinan: ${[...new Set(hasil)].slice(0, 8).join(", ")}` : "Tidak cocok dengan tangga yang dikenal.";
	}
	if (aksi === "fungsiharmoni") {
		if (!root) return "Format: .musik fungsiharmoni G [C]";
		const kunci = parseNada(b[1]) || { n: 0, oktaf: 4 };
		const skala = TANGGA.mayor.map((x) => (kunci.n + x) % 12);
		const i = skala.indexOf(root.n);
		if (i < 0) return `${b[0]} tidak ada di tangga ${NADA[kunci.n]} mayor.`;
		const fungsi = ["tonik", "subdominan", "tonik", "subdominan", "dominan", "tonik", "dominan"];
		return `${b[0]} adalah derajat ${i + 1} di ${NADA[kunci.n]} mayor, fungsi ${fungsi[i]}.`;
	}
	if (aksi === "modulasi") {
		const k1 = parseNada(b[0]);
		const k2 = parseNada(b[1]);
		if (!k1 || !k2) return "Format: .musik modulasi C G";
		const nama = (k) => TANGGA.mayor.map((x) => NADA[(k.n + x) % 12]);
		const c = new Set(nama(k2));
		const sama = nama(k1).filter((x) => c.has(x));
		return `Akor bersama ${b[0]} mayor dan ${b[1]} mayor: ${sama.join(", ")}`;
	}
	if (aksi === "akorroman") {
		const kunci = parseNada(b[0]);
		if (!kunci || b.length < 2) return "Format: .musik akorroman C C Am F G";
		const skala = TANGGA.mayor.map((x) => (kunci.n + x) % 12);
		const romawi = ["I", "ii", "iii", "IV", "V", "vi", "vii"];
		const hasil = b.slice(1).map((x) => {
			const r = parseNada(x.match(/^[A-Ga-g][#b]?/)?.[0] || "");
			if (!r) return x + "?";
			const i = skala.indexOf(r.n);
			return i < 0 ? x + "?" : romawi[i];
		});
		return `Kunci ${b[0]} mayor: ${hasil.join(" ")}`;
	}
	if (aksi === "akornext") {
		const kunci = parseNada(b[0]) || { n: 0, oktaf: 4 };
		const r = parseNada(b[1]) || { n: kunci.n, oktaf: 4 };
		const skala = TANGGA.mayor.map((x) => (kunci.n + x) % 12);
		const i = skala.indexOf(r.n);
		if (i < 0) return "Akor tidak ada di tangga mayor.";
		const saran = { 0: [3, 4, 5], 1: [4, 6], 2: [5, 0], 3: [4, 0, 1], 4: [0, 5], 5: [1, 3, 0], 6: [0] };
		const romawi = ["I", "ii", "iii", "IV", "V", "vi", "vii"];
		return `Derajat ${romawi[i]}. Lanjut ke: ${(saran[i] || [0]).map((d) => `${romawi[d]} ${NADA[skala[d]]}`).join(", ")}`;
	}
	if (aksi === "akorvoicing") {
		if (!root) return "Format: .musik akorvoicing C mayor";
		const jenis = (b[1] || "mayor").toLowerCase();
		if (!AKOR[jenis]) return `Jenis akor: ${Object.keys(AKOR).join(", ")}`;
		const cetak = (interval, label) => `${label}: ${[...interval].sort((a, c) => a - c).map((x) => nadaDari(root.n + x, root.oktaf)).join(" ")}`;
		const tutup = AKOR[jenis];
		const drop2 = [...tutup];
		drop2[drop2.length - 2] -= 12;
		const drop3 = [...tutup];
		drop3[drop3.length - 3] -= 12;
		return [cetak(tutup, "close"), cetak(drop2, "drop2"), cetak(drop3, "drop3")].join("\n");
	}
	if (aksi === "arpeggio") {
		if (!root) return "Format: .musik arpeggio C mayor [turun|bolakbalik]";
		const jenis = (b[1] || "mayor").toLowerCase();
		if (!AKOR[jenis]) return `Jenis akor: ${Object.keys(AKOR).join(", ")}`;
		const naik = daftarNada(root, AKOR[jenis]);
		const arah = (b[2] || "").toLowerCase();
		if (arah === "turun") return [...naik].reverse().join(" ");
		if (arah === "bolakbalik") return [...naik, ...[...naik].reverse().slice(1)].join(" ");
		return naik.join(" ");
	}
	if (aksi === "bassline") {
		const akor = b.map((x) => parseNada(x.match(/^[A-Ga-g][#b]?/)?.[0] || "")).filter(Boolean);
		if (!akor.length) return "Format: .musik bassline C Am F G";
		return `Bass: ${akor.map((x) => nadaDari(x.n, 2)).join(" - ")}`;
	}
	if (aksi === "tempoistilah") {
		const tabel = { largo: "40-60", adagio: "66-76", andante: "76-108", moderato: "108-120", allegro: "120-168", vivace: "168-176", presto: "176-200" };
		const nama = (b[0] || "").toLowerCase();
		if (!nama) return Object.entries(tabel).map(([k, v]) => `${k}: ${v} BPM`).join("\n");
		return tabel[nama] ? `${nama}: ${tabel[nama]} BPM` : `Istilah ${nama} tidak ada. Pilihan: ${Object.keys(tabel).join(", ")}`;
	}
	if (aksi === "biramakompleks") {
		const tabel = { "5/4": "Sering dipakai jazz dan progresif. 5 ketukan.", "7/8": "Tujuh seperdelapan, umum di Balkan.", "9/8": "Tiga kelompok tiga, khas tarian.", "12/8": "Empat kelompok tiga, blues lambat.", "5/8": "Lima seperdelapan, cepat dan berayun.", "11/8": "Sebelas seperdelapan, progresif." };
		const nama = (b[0] || "").toLowerCase();
		if (!nama) return Object.entries(tabel).map(([k, v]) => `${k}: ${v}`).join("\n");
		return tabel[nama] || `Birama ${nama} tidak ada. Contoh: ${Object.keys(tabel).join(", ")}`;
	}
	if (aksi === "poliritme") {
		const m = String(b[0] || "").match(/^(\d+):(\d+)$/);
		if (!m) return "Format: .musik poliritme 3:2";
		const x = Number(m[1]);
		const y = Number(m[2]);
		if (x < 2 || y < 2 || x > 12 || y > 12) return "Angka 2 sampai 12.";
		const gcd = (a, c) => (c ? gcd(c, a % c) : a);
		const n = (x * y) / gcd(x, y);
		const baris = (k) => Array.from({ length: n }, (_, i) => (i % (n / k) === 0 ? "X" : ".")).join("");
		return `${x}:${y} dalam ${n} langkah\n${x}: ${baris(x)}\n${y}: ${baris(y)}`;
	}
	if (aksi === "groove") {
		const p = Number(b[0]) || 50;
		if (p < 50 || p > 75) return "Format: .musik groove <50-75>";
		const panjang = (2 * p) / 100;
		const pendek = 2 - panjang;
		return `Swing ${p} persen\nPanjang: ${fmt(panjang, 2)} ketuk\nPendek: ${fmt(pendek, 2)} ketuk\nRasio: ${fmt(panjang / pendek, 2)}:1`;
	}
	if (aksi === "ritme") {
		const nilai = { w: 4, h: 2, q: 1, e: 0.5, s: 0.25, t: 0.125 };
		const token = b.filter((x) => nilai[x.toLowerCase()]);
		if (!token.length) return "Format: .musik ritme q q h e e\nw=penuh, h=setengah, q=seperempat, e=seperdelapan, s=seperenambelas, t=triplet";
		const total = token.reduce((s, x) => s + nilai[x.toLowerCase()], 0);
		const bpm = 120;
		return `Total: ${total} ketuk (${fmt(total / 4, 2)} birama 4/4)\nPada ${bpm} BPM: ${fmt((total * 60000) / bpm)} ms\nToken: ${token.join(" ")}`;
	}
	if (aksi === "metronom") {
		const bpm = Number(b[0]) || 120;
		const ketukan = Math.min(12, Math.max(2, Number(b[1]) || 4));
		const ms = 60000 / bpm;
		const pola = Array.from({ length: ketukan }, (_, i) => (i === 0 ? "1 (tekan)" : String(i + 1))).join(" - ");
		return `Metronom ${bpm} BPM, ${ketukan} ketukan\n${pola}\nSatu ketuk ${fmt(ms)} ms`;
	}
	if (aksi === "ketukdaftar") {
		const bpm = Number(b[0]) || 120;
		const ms = 60000 / bpm;
		return [`Pada ${bpm} BPM:`, "penuh (1/1): " + fmt(ms * 4), "setengah (1/2): " + fmt(ms * 2), "seperempat (1/4): " + fmt(ms), "seperdelapan (1/8): " + fmt(ms / 2), "seperenambelas (1/16): " + fmt(ms / 4), "triplet seperdelapan: " + fmt(ms / 3)].join("\n");
	}
	const SUARA = { soprano: ["C4", "C6"], mezzo: ["A3", "A5"], alto: ["F3", "F5"], tenor: ["C3", "A4"], bariton: ["A2", "A4"], bass: ["E2", "E4"] };
	const INSTRUMEN = { gitar: ["E2", "E6"], bass: ["E1", "G4"], ukulele: ["G4", "A5"], biola: ["G3", "E7"], cello: ["C2", "A5"], piano: ["A0", "C8"], flute: ["C4", "C7"], saksofon: ["Bb3", "F#6"] };
	if (aksi === "suara" || aksi === "instrument" || aksi === "jangkauan") {
		const tabel = aksi === "suara" ? SUARA : INSTRUMEN;
		const nama = (b[0] || "").toLowerCase();
		if (!nama) return Object.entries(tabel).map(([k, [a, c]]) => `${k}: ${a} sampai ${c}`).join("\n");
		if (!tabel[nama]) return `Tidak ada ${nama}. Pilihan: ${Object.keys(tabel).join(", ")}`;
		const [a, c] = tabel[nama];
		const na = parseNada(a);
		const nc = parseNada(c);
		return `${nama}: ${a} sampai ${c}\nFrekuensi: ${fmt(frekuensi(na))} Hz sampai ${fmt(frekuensi(nc))} Hz`;
	}
	if (aksi === "dinamika") {
		const tabel = { ppp: 16, pp: 33, p: 50, mp: 66, mf: 83, f: 100, ff: 117, fff: 134 };
		return Object.entries(tabel).map(([k, v]) => `${k}: sekitar ${v} dB relatif`).join("\n");
	}
	if (aksi === "artikulasi") {
		const tabel = { legato: "Nada bersambung", staccato: "Nada pendek terpisah", accent: "Tekanan pada nada", fermata: "Ditahan lebih lama", tenuto: "Ditahan penuh", marcato: "Tekanan tajam" };
		const nama = (b[0] || "").toLowerCase();
		if (!nama) return Object.entries(tabel).map(([k, v]) => `- ${k}: ${v}`).join("\n");
		return tabel[nama] || `Artikulasi ${nama} tidak ada. Pilihan: ${Object.keys(tabel).join(", ")}`;
	}
	if (aksi === "equalizer") {
		const band = [["60 Hz", "sub bass"], ["120 Hz", "bass"], ["250 Hz", "low mid"], ["500 Hz", "mid"], ["1 kHz", "upper mid"], ["2 kHz", "presence"], ["4 kHz", "clarity"], ["8 kHz", "brightness"], ["16 kHz", "air"]];
		return band.map(([f, n]) => `${f.padEnd(7)} ${n}`).join("\n");
	}
	if (aksi === "fretchord") {
		if (!root) return "Format: .musik fretchord C mayor";
		const jenis = (b[1] || "mayor").toLowerCase();
		if (!AKOR[jenis]) return `Jenis akor: ${Object.keys(AKOR).join(", ")}`;
		const pcs = new Set(AKOR[jenis].map((x) => (root.n + x) % 12));
		const tuning = [64, 59, 55, 50, 45, 40];
		const label = ["E", "B", "G", "D", "A", "E"];
		const kepala = "    " + Array.from({ length: 13 }, (_, i) => String(i).padStart(2)).join("");
		const baris = tuning.map((m, i) => {
			const isi = Array.from({ length: 13 }, (_, f) => (pcs.has((m + f) % 12) ? (f === 0 ? "O" : "X") : ".").padStart(2));
			return label[i] + " |" + isi.join("");
		});
		return `Diagram akor ${b[0]} ${jenis}\n${kepala}\n${baris.join("\n")}\nO = senar terbuka, X = tekan`;
	}
	if (aksi === "pianochord") {
		if (!root) return "Format: .musik pianochord C mayor";
		const jenis = (b[1] || "mayor").toLowerCase();
		if (!AKOR[jenis]) return `Jenis akor: ${Object.keys(AKOR).join(", ")}`;
		const notes = AKOR[jenis].map((x) => NADA[(root.n + x) % 12]);
		const putih = new Set(["C", "D", "E", "F", "G", "A", "B"]);
		return `Akor ${b[0]} ${jenis}: ${notes.join(" ")}\nPutih: ${notes.filter((x) => putih.has(x)).join(" ") || "-"}\nHitam: ${notes.filter((x) => !putih.has(x)).join(" ") || "-"}`;
	}
	if (aksi === "tabulatur") {
		if (!root) return "Format: .musik tabulatur C mayor";
		const jenis = (b[1] || "mayor").toLowerCase();
		const skala = TANGGA[jenis] || TANGGA.mayor;
		const senar = 40;
		const fret = skala.map((x) => (((root.n + x - (senar % 12)) % 12) + 12) % 12).sort((a, c) => a - c);
		return `Senar E2, ${b[0]} ${jenis}:\ne|${fret.map((f) => "-" + f).join("")}-|`;
	}
	if (aksi === "carinada") {
		const min = Number(b[0]);
		const maks = Number(b[1]);
		if (!(min > 0) || !(maks > min)) return "Format: .musik carinada <hz min> <hz maks>";
		const hasil = [];
		for (let m = 0; m <= 127; m++) {
			const f = 440 * Math.pow(2, (m - 69) / 12);
			if (f >= min && f <= maks) hasil.push(`${nadaDari(m % 12, Math.floor(m / 12) - 1)} (${fmt(f)} Hz)`);
		}
		return hasil.length ? hasil.slice(0, 20).join("\n") : "Tidak ada nada pada rentang itu.";
	}
	if (aksi === "sampel") {
		const [detik, rate = 44100, channel = 2, bit = 16] = b.map(Number);
		if (!(detik > 0) || !(rate > 0) || !(channel > 0) || !(bit > 0)) return "Format: .musik sampel <detik> [sampleRate] [channel] [bit]";
		const byte = (detik * rate * channel * bit) / 8;
		return `Ukuran: ${fmt(byte / 1048576, 2)} MB\n${fmt(byte / 1024, 1)} KB\nAsumsi: ${rate} Hz, ${channel} channel, ${bit} bit`;
	}
	if (aksi === "audioinfo") {
		const [mb, kbps = 128] = b.map(Number);
		if (!(mb > 0) || !(kbps > 0)) return "Format: .musik audioinfo <ukuran MB> [bitrate kbps]";
		const detik = (mb * 8 * 1024) / kbps;
		return `Durasi: ${fmt(detik / 60, 2)} menit (${fmt(detik)} detik)\nBitrate: ${kbps} kbps`;
	}
	if (aksi === "desibel") {
		const [v, jenis] = b.map(Number);
		if (!Number.isFinite(v)) return "Format: .musik desibel <dB> [daya|amplitudo]";
		const daya = (b[1] || "daya").toLowerCase() === "daya";
		const rasio = Math.pow(10, v / (daya ? 10 : 20));
		return `${v} dB (${daya ? "daya" : "amplitudo"}) = ${fmt(rasio, 4)} kali`;
	}
	if (aksi === "lagu") {
		const daftar = Array.isArray(data.LAGU_DAERAH) ? data.LAGU_DAERAH : [];
		if (!daftar.length) return "Data lagu daerah belum termuat.";
		const q = sisa.toLowerCase().trim();
		if (!q) {
			const x = daftar[Math.floor(Math.random() * daftar.length)];
			return `*${x.nama}*\nDaerah: ${x.daerah}`;
		}
		const hasil = daftar.filter((x) => x.nama.toLowerCase().includes(q) || String(x.daerah).toLowerCase().includes(q)).slice(0, 10);
		return hasil.length ? hasil.map((x) => `- ${x.nama} (${x.daerah})`).join("\n") : `Tidak ada lagu yang cocok dengan ${sisa}.`;
	}
	if (aksi === "komposisi" || aksi === "melodi") {
		const kunci = parseNada(b[0]) || { n: 0, oktaf: 4 };
		const jenis = (b[1] || "mayor").toLowerCase();
		const skala = TANGGA[jenis] || TANGGA.mayor;
		const jumlah = Math.min(32, Math.max(4, Number(b[2]) || 8));
		let s = 2166136261;
		for (const c of sisa) s = Math.imul(s ^ c.charCodeAt(0), 16777619);
		s >>>= 0;
		const rnd = () => {
			s = (s * 1664525 + 1013904223) >>> 0;
			return s / 4294967296;
		};
		const nada = Array.from({ length: jumlah }, () => nadaDari(kunci.n + skala[Math.floor(rnd() * skala.length)], kunci.oktaf));
		const ritme = Array.from({ length: jumlah }, () => ["q", "e", "e", "h"][Math.floor(rnd() * 4)]).join(" ");
		return `*${aksi === "komposisi" ? "Komposisi" : "Melodi"} ${b[0] || "C"} ${jenis}* (${jumlah} nada)\n${nada.join(" ")}\nRitme: ${ritme}`;
	}
	if (aksi === "notbalok") {
		const notes = b.map(parseNada).filter(Boolean);
		if (!notes.length) return "Format: .musik notbalok C4 E4 G4";
		const baris = [["F5", 77], ["E5", 76], ["D5", 74], ["C5", 72], ["B4", 71], ["A4", 69], ["G4", 67], ["F4", 65], ["E4", 64]];
		const luar = [];
		const isi = notes.map((x) => {
			const m = midi(x);
			const idx = baris.findIndex(([, v]) => v === m);
			if (idx < 0) luar.push(nadaDari(x.n, x.oktaf));
			return idx;
		});
		const hasil = baris.map(([nama], i) => `${nama} ${isi.includes(i) ? " * " : "   "}|`);
		return `Paranada treble:\n${hasil.join("\n")}${luar.length ? `\nDi luar paranada: ${luar.join(" ")}` : ""}`;
	}
	return hub(prefix);
}
