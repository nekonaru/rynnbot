// Deteksi heuristik v48. Lokal, tanpa API, bukan klasifikasi pasti.

const AKSI = ["bahasa", "emosi", "spam", "formalitas", "kata"];

const ID = ["yang", "dan", "di", "itu", "dengan", "untuk", "tidak", "dari", "ini", "kamu", "saya", "aku"];
const EN = ["the", "and", "is", "to", "of", "in", "you", "that", "it", "for", "with", "this"];
const EMOSI = {
	senang: ["senang", "bahagia", "gembira", "syukur", "lucu", "keren", "mantap"],
	sedih: ["sedih", "kecewa", "menangis", "hilang", "sepi", "lelah"],
	marah: ["marah", "kesal", "benci", "bodoh", "jangan", "gila"],
	takut: ["takut", "cemas", "khawatir", "panik", "ragu"],
};
const FORMAL = ["mohon", "berkenan", "demikian", "hormat", "terima kasih", "dengan ini", "sehubungan"];
const SANTAI = ["gw", "gue", "lo", "lu", "nggak", "gak", "banget", "aja", "kamu", "udah"];

function kataKecil(teks) {
	return String(teks || "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}

export function daftarDeteksi() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^deteksi/, "");
	if (!aksi) return `*Deteksi*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .deteksi bahasa This is a test\n.deteksi emosi aku sedih sekali\n.deteksi spam PROMO MURAH 100000 KLIK LINK`;
	if (!AKSI.includes(aksi)) return `Aksi deteksi tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const t = String(text || "").trim();
	if (!t) return `Masukkan teksnya. Contoh: .deteksi ${aksi} teks`;
	const kata = kataKecil(t);
	if (aksi === "bahasa") {
		const id = kata.filter((x) => ID.includes(x)).length;
		const en = kata.filter((x) => EN.includes(x)).length;
		const label = id === en ? "tidak pasti" : id > en ? "Indonesia" : "Inggris";
		return `Perkiraan: ${label}\nPetunjuk Indonesia: ${id}, Inggris: ${en}\n(Heuristik kata umum, bukan deteksi pasti.)`;
	}
	if (aksi === "emosi") {
		const hitung = Object.entries(EMOSI).map(([e, daftar]) => ({ e, n: daftar.filter((k) => t.toLowerCase().includes(k)).length })).sort((a, b) => b.n - a.n);
		const utama = hitung[0].n > 0 ? hitung[0].e : "netral";
		return `Perkiraan emosi: ${utama}\n${hitung.map((x) => `- ${x.e}: ${x.n}`).join("\n")}\n(Heuristik kata kunci.)`;
	}
	if (aksi === "spam") {
		const besar = (t.match(/[A-Z]/g) || []).length / Math.max(1, t.replace(/[^A-Za-z]/g, "").length);
		const link = (t.match(/https?:\/\//g) || []).length;
		const janji = /promo|gratis|murah|klik|hadiah|cepat kaya|pinjaman/i.test(t);
		let skor = 0;
		if (besar > 0.5) skor += 2;
		if (link > 0) skor += 2;
		if (janji) skor += 2;
		if (t.length > 300) skor += 1;
		return `Skor spam: ${skor}/7 (${skor >= 4 ? "mencurigakan" : skor >= 2 ? "waspada" : "normal"})\nHuruf besar: ${Math.round(besar * 100)} persen\nTautan: ${link}\nKata promosi: ${janji ? "ya" : "tidak"}\n(Heuristik, bukan kepastian.)`;
	}
	if (aksi === "formalitas") {
		const f = FORMAL.filter((x) => t.toLowerCase().includes(x)).length;
		const s = SANTAI.filter((x) => kata.includes(x)).length;
		return `Perkiraan gaya: ${f === s ? "netral" : f > s ? "formal" : "santai"}\nPenanda formal: ${f}\nPenanda santai: ${s}`;
	}
	const kalimat = t.split(/[.!?]+/).filter((x) => x.trim()).length || 1;
	const frek = new Map();
	for (const k of kata) frek.set(k, (frek.get(k) || 0) + 1);
	const top = [...frek].sort((a, b) => b[1] - a[1]).slice(0, 5);
	return `Kata: ${kata.length}\nUnik: ${frek.size}\nKarakter: ${t.length}\nKalimat: ${kalimat}\nRata-rata kata per kalimat: ${(kata.length / kalimat).toFixed(1)}\nTerbanyak: ${top.map(([k, v]) => `${k}(${v})`).join(" ")}`;
}
