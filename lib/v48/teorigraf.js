// Teori graf v48. Sisi A-B (tak berarah) atau A>B (berarah).

const AKSI = ["bfs", "dfs", "dijkstra", "jalur", "topologi"];

function graf(teks) {
	const simpul = new Set();
	const sisi = [];
	for (const x of String(teks || "").split(/[\s,;]+/).filter(Boolean)) {
		const m = x.match(/^([A-Za-z0-9_]+)(-|>)([A-Za-z0-9_]+)(?::(\d+))?$/);
		if (!m) continue;
		const bobot = Number(m[4] || 1);
		simpul.add(m[1]);
		simpul.add(m[3]);
		sisi.push({ a: m[1], b: m[3], bobot, arah: m[2] === ">" });
		if (m[2] === "-") sisi.push({ a: m[3], b: m[1], bobot, arah: false });
	}
	return { simpul: [...simpul], sisi };
}

function tetangga(g, s) {
	return g.sisi.filter((x) => x.a === s);
}

function bfs(g, mulai) {
	const hasil = [mulai];
	const sudah = new Set([mulai]);
	for (let i = 0; i < hasil.length; i++) {
		for (const t of tetangga(g, hasil[i])) {
			if (!sudah.has(t.b)) {
				sudah.add(t.b);
				hasil.push(t.b);
			}
		}
	}
	return hasil;
}

function dfs(g, mulai) {
	const hasil = [];
	const sudah = new Set();
	const jalan = (s) => {
		if (sudah.has(s)) return;
		sudah.add(s);
		hasil.push(s);
		for (const t of tetangga(g, s)) jalan(t.b);
	};
	jalan(mulai);
	return hasil;
}

function dijkstra(g, mulai) {
	const jarak = Object.fromEntries(g.simpul.map((s) => [s, Infinity]));
	jarak[mulai] = 0;
	const sudah = new Set();
	while (sudah.size < g.simpul.length) {
		const kandidat = g.simpul.filter((s) => !sudah.has(s)).sort((a, b) => jarak[a] - jarak[b])[0];
		if (!kandidat || jarak[kandidat] === Infinity) break;
		sudah.add(kandidat);
		for (const t of tetangga(g, kandidat)) {
			if (jarak[kandidat] + t.bobot < jarak[t.b]) jarak[t.b] = jarak[kandidat] + t.bobot;
		}
	}
	return Object.entries(jarak).map(([s, d]) => `${s}: ${d === Infinity ? "-" : d}`).join("\n");
}

export function daftarTeorigraf() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^teorigraf/, "");
	if (!aksi) return `*Teori Graf*\n\nAksi: ${AKSI.join(", ")}\n\nFormat sisi: A-B (tak berarah), A>B (berarah), A-B:5 (bobot).\nContoh: .teorigraf bfs A-B B-C C-D`;
	if (!AKSI.includes(aksi)) return `Aksi teori graf tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const b = String(text || "").trim().split(/\s+/);
	const g = graf(b.filter((x) => /[-:>]/.test(x)).join(" "));
	if (!g.simpul.length) return "Masukkan sisi, contoh A-B B-C C-D.";
	const posisi = b.findIndex((x) => !/[-:>]/.test(x));
	let mulai = posisi >= 0 ? b[posisi] : g.simpul[0];
	if (!g.simpul.includes(mulai)) mulai = g.simpul[0];
	if (aksi === "bfs") return `BFS dari ${mulai}: ${bfs(g, mulai).join(" -> ")}`;
	if (aksi === "dfs") return `DFS dari ${mulai}: ${dfs(g, mulai).join(" -> ")}`;
	if (aksi === "dijkstra") return `Jarak terpendek dari ${mulai}:\n${dijkstra(g, mulai)}`;
	if (aksi === "jalur") {
		const tujuan = b[posisi + 1] && g.simpul.includes(b[posisi + 1]) ? b[posisi + 1] : g.simpul[g.simpul.length - 1];
		const urutan = bfs(g, mulai);
		return `Dari ${mulai} ke ${tujuan} dapat dikunjungi: ${urutan.includes(tujuan) ? "ya" : "tidak"}\nUrutan BFS: ${urutan.join(" -> ")}`;
	}
	if (aksi === "topologi") {
		const derajat = Object.fromEntries(g.simpul.map((s) => [s, 0]));
		for (const e of g.sisi) if (e.arah) derajat[e.b]++;
		const hasil = [];
		const sisa = [...g.simpul];
		while (sisa.length) {
			const siap = sisa.filter((s) => derajat[s] === 0);
			if (!siap.length) return "Graf memiliki siklus, urutan topologi tidak ada.";
			const s = siap[0];
			hasil.push(s);
			sisa.splice(sisa.indexOf(s), 1);
			for (const e of g.sisi) if (e.arah && e.a === s) derajat[e.b]--;
		}
		return `Urutan topologi: ${hasil.join(" -> ")}`;
	}
	return `Aksi teori graf tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
