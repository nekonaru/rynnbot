// Teori musik v50. Nada, akor, tangga nada, dan frekuensi baku.

const NADA = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const AKSI = ["akor", "tangga", "transpose", "frekuensi", "interval", "progresi"];
const AKOR = {
	mayor: [0, 4, 7], minor: [0, 3, 7], dim: [0, 3, 6], aug: [0, 4, 8],
	sus2: [0, 2, 7], sus4: [0, 5, 7], "7": [0, 4, 7, 10], maj7: [0, 4, 7, 11], min7: [0, 3, 7, 10],
};
const TANGGA = {
	mayor: [0, 2, 4, 5, 7, 9, 11],
	minor: [0, 2, 3, 5, 7, 8, 10],
	pentatonik: [0, 2, 4, 7, 9],
	blues: [0, 3, 5, 6, 7, 10],
};
const INTERVAL = ["prim", "sekunda minor", "sekunda mayor", "ters minor", "ters mayor", "kuart", "triton", "kuint", "sekst minor", "sekst mayor", "septim minor", "septim mayor", "oktaf"];

function parseNada(teks) {
	const m = String(teks || "").toUpperCase().match(/^([A-G])(#|B)?(-?\d)?$/);
	if (!m) return null;
	const alami = NADA.indexOf(m[1]);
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
	return NADA[nn] + oktaf;
}

function midi(nada) {
	return (nada.oktaf + 1) * 12 + nada.n;
}

function daftarNada(root, semitone, oktaf = 4) {
	return semitone.map((s) => nadaDari(root.n + s, oktaf + Math.floor((root.n + s) / 12)));
}

const CONTOH = {
	akor: "musik akor C mayor",
	tangga: "musik tangga A minor",
	transpose: "musik transpose C#4 3",
	frekuensi: "musik frekuensi A4",
	interval: "musik interval C4 E4",
	progresi: "musik progresi C mayor",
};

export function daftarMusik() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^musik/, "");
	if (!aksi) return `*Musik*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .${CONTOH.akor}\n.${CONTOH.frekuensi}`;
	if (!AKSI.includes(aksi)) return `Aksi musik tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	const root = parseNada(b[0]);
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
		const f = 440 * Math.pow(2, (midi(root) - 69) / 12);
		return `Frekuensi ${b[0]}: ${f.toLocaleString("id-ID", { maximumFractionDigits: 2 })} Hz`;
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
		const pola = mayor ? [0, 4, 5, 3] : [0, 4, 5, 3];
		const akor = pola.map((d) => {
			const dasar = { n: root.n + tangga[d], oktaf: root.oktaf };
			return daftarNada(dasar, AKOR[kualitas[d]]).join("-");
		});
		return `Progresi ${mayor ? "I-V-vi-IV" : "i-v-VI-iv"} ${b[0]} ${jenis}:\n${akor.join(" | ")}`;
	}
	return `Aksi musik tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
