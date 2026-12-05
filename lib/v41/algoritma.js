// Algoritma dasar v41 untuk belajar dan eksperimen.

const AKSI = ["urut", "cari", "bigo", "rekursi", "stack"];

function daftarAngka(teks) {
	return String(teks || "")
		.split(/[\s,;]+/)
		.filter((x) => x.trim() !== "")
		.map(Number)
		.filter((x) => Number.isFinite(x));
}

function urut(arr, jenis) {
	const a = [...arr];
	const tukar = (i, j) => {
		[a[i], a[j]] = [a[j], a[i]];
	};
	let langkah = 0;
	if (jenis === "bubble") {
		for (let i = 0; i < a.length; i++) {
			for (let j = 0; j < a.length - i - 1; j++) {
				if (a[j] > a[j + 1]) {
					tukar(j, j + 1);
					langkah++;
				}
			}
		}
	} else if (jenis === "pilih") {
		for (let i = 0; i < a.length; i++) {
			let min = i;
			for (let j = i + 1; j < a.length; j++) if (a[j] < a[min]) min = j;
			if (min !== i) {
				tukar(i, min);
				langkah++;
			}
		}
	} else if (jenis === "sisip") {
		for (let i = 1; i < a.length; i++) {
			const x = a[i];
			let j = i - 1;
			while (j >= 0 && a[j] > x) {
				a[j + 1] = a[j];
				j--;
				langkah++;
			}
			a[j + 1] = x;
		}
	} else return null;
	return { hasil: a, langkah };
}

export function daftarAlgoritma() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^algoritma/, "");
	if (!aksi) return `*Algoritma*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .algoritma urut bubble 5 3 1\n.algoritma cari biner 1 2 3 4 5 | 4\n.algoritma bigo n log n\n.algoritma rekursi faktorial 5\n.algoritma stack 1 2 3 push 4 pop`;
	if (!AKSI.includes(aksi)) return `Aksi algoritma tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const t = String(text || "").trim();
	if (!t) return `Masukkan parameternya. Contoh: .algoritma ${aksi} ...`;
	if (aksi === "urut") {
		const b = t.split(/\s+/);
		const jenis = b[0].toLowerCase();
		const h = urut(daftarAngka(b.slice(1).join(" ")), jenis);
		if (!h) return "Format: .algoritma urut <bubble|pilih|sisip> <angka...>";
		return `Hasil: ${h.hasil.join(" ")}\nJumlah perpindahan: ${h.langkah}`;
	}
	if (aksi === "cari") {
		const [jenis, ...sisa] = t.split(/\s+/);
		const [dataRaw, targetRaw] = sisa.join(" ").split("|").map((x) => x.trim());
		const data = daftarAngka(dataRaw);
		const target = Number(targetRaw);
		if (!data.length || !Number.isFinite(target)) return "Format: .algoritma cari <biner|linear> 1 2 3 4 | 3";
		if (jenis === "linear") {
			const i = data.indexOf(target);
			return i >= 0 ? `Ditemukan di indeks ${i} setelah ${i + 1} langkah.` : `Tidak ditemukan setelah ${data.length} langkah.`;
		}
		const urutData = [...data].sort((a, b) => a - b);
		let kiri = 0;
		let kanan = urutData.length - 1;
		let langkah = 0;
		while (kiri <= kanan) {
			langkah++;
			const tengah = Math.floor((kiri + kanan) / 2);
			if (urutData[tengah] === target) return `Ditemukan di indeks ${tengah} pada data terurut setelah ${langkah} langkah.`;
			if (urutData[tengah] < target) kiri = tengah + 1;
			else kanan = tengah - 1;
		}
		return `Tidak ditemukan setelah ${langkah} langkah.`;
	}
	if (aksi === "bigo") {
		const peta = {
			"1": "O(1) konstan", "log n": "O(log n) logaritmik", "n": "O(n) linear",
			"n log n": "O(n log n) linearitmik", "n2": "O(n^2) kuadratik", "n^2": "O(n^2) kuadratik",
			"2n": "O(2^n) eksponensial", "n!": "O(n!) faktorial",
		};
		const kunci = t.toLowerCase().replace(/\s+/g, " ");
		return peta[kunci] ? `${kunci}: ${peta[kunci]}` : `Belum dikenal. Contoh: 1, log n, n, n log n, n^2, 2n, n!`;
	}
	if (aksi === "rekursi") {
		const [jenis, raw] = t.split(/\s+/);
		const n = Number(raw);
		if (!Number.isInteger(n) || n < 0 || n > 100) return "Format: .algoritma rekursi <faktorial|fibonacci> <n 0..100>";
		if (jenis === "faktorial") {
			let h = 1;
			for (let i = 2; i <= Math.min(n, 170); i++) h *= i;
			return `${n}! = ${h}`;
		}
		if (jenis === "fibonacci") {
			let a = 0;
			let b = 1;
			for (let i = 0; i < n; i++) [a, b] = [b, a + b];
			return `F(${n}) = ${a}`;
		}
		return "Jenis rekursi: faktorial atau fibonacci.";
	}
	if (aksi === "stack") {
		const b = t.split(/\s+/);
		const stack = [];
		for (const x of b) {
			if (x === "push") continue;
			if (x === "pop") stack.pop();
			else if (x === "peek") {
				// tampilkan puncak tanpa mengubah
			} else stack.push(x);
		}
		return `Isi stack: ${stack.join(" ") || "(kosong)"}\nPuncak: ${stack[stack.length - 1] || "-"}`;
	}
	return `Aksi algoritma tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
