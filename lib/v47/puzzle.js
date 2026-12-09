// Puzzle v47. Generator lokal tanpa dependency.

const AKSI = ["labirin", "geser", "urut", "cariangka", "silang", "kunci"];
const KATA_SILANG = ["kopi", "buku", "laut", "hujan", "senja", "awan", "bunga", "nasi", "jalan", "rumah"];

function acak(n) {
	return Math.floor(Math.random() * n);
}

function labirin(ukuran = 11) {
	const n = Math.max(5, Math.min(21, ukuran % 2 ? ukuran : ukuran + 1));
	const grid = Array.from({ length: n }, () => Array(n).fill("#"));
	const jalur = [];
	const dfs = (x, y) => {
		grid[y][x] = ".";
		jalur.push([x, y]);
		const arah = [[0, -2], [2, 0], [0, 2], [-2, 0]].sort(() => Math.random() - 0.5);
		for (const [dx, dy] of arah) {
			const nx = x + dx;
			const ny = y + dy;
			if (nx > 0 && ny > 0 && nx < n - 1 && ny < n - 1 && grid[ny][nx] === "#") {
				grid[y + dy / 2][x + dx / 2] = ".";
				dfs(nx, ny);
			}
		}
	};
	dfs(1, 1);
	grid[1][1] = "S";
	grid[n - 2][n - 2] = "T";
	return { teks: grid.map((r) => r.join("")).join("\n"), jawaban: `Mulai S di kiri atas, tujuan T di kanan bawah. ${n}x${n}.` };
}

function geser() {
	const angka = [1, 2, 3, 4, 5, 6, 7, 8, 0].sort(() => Math.random() - 0.5);
	const baris = [];
	for (let i = 0; i < 9; i += 3) baris.push(angka.slice(i, i + 3).map((x) => (x === 0 ? " " : x)).join(" | "));
	return { teks: baris.join("\n---------\n"), jawaban: "Tujuan: 1 2 3 / 4 5 6 / 7 8 kosong." };
}

function urut(teks) {
	const asli = String(teks || "").split(/\s+/).filter(Boolean).map(Number).filter((x) => Number.isFinite(x));
	if (asli.length < 2) return { teks: "Format: .puzzle urut 5 3 1 4", jawaban: "" };
	const a = [...asli];
	let langkah = 0;
	for (let i = 0; i < a.length; i++) {
		for (let j = 0; j < a.length - i - 1; j++) {
			if (a[j] > a[j + 1]) {
				[a[j], a[j + 1]] = [a[j + 1], a[j]];
				langkah++;
			}
		}
	}
	return { teks: `Urutkan: ${asli.join(" ")}`, jawaban: `Hasil: ${a.join(" ")} (${langkah} perpindahan bubble sort)` };
}

function cariAngka(targetRaw, ukuran = 5) {
	const target = Number(targetRaw) || 7;
	const n = Math.max(3, Math.min(10, ukuran));
	const grid = Array.from({ length: n }, () => Array.from({ length: n }, () => {
		let x;
		do {
			x = acak(50) + 1;
		} while (x === target);
		return x;
	}));
	const x = acak(n);
	const y = acak(n);
	grid[y][x] = target;
	return { teks: `Cari angka ${target}:\n${grid.map((r) => r.join(" ")).join("\n")}`, jawaban: `Angka ${target} ada di baris ${y + 1}, kolom ${x + 1}.` };
}

function silang() {
	const kata = [...KATA_SILANG].sort(() => Math.random() - 0.5).slice(0, 5);
	const n = 15;
	const grid = Array.from({ length: n }, () => Array(n).fill(" "));
	const penempatan = [];
	const pasang = (k, pertama) => {
		for (let coba = 0; coba < 80; coba++) {
			const horizontal = Math.random() < 0.5;
			const panjang = k.length;
			const x = acak(n - (horizontal ? panjang : 1));
			const y = acak(n - (horizontal ? 1 : panjang));
			let cocok = 0;
			let valid = true;
			for (let i = 0; i < panjang; i++) {
				const cx = horizontal ? x + i : x;
				const cy = horizontal ? y : y + i;
				const isi = grid[cy][cx];
				if (isi !== " " && isi !== k[i].toUpperCase()) valid = false;
				if (isi === k[i].toUpperCase()) cocok++;
				if (!horizontal && cy + 1 < n && grid[cy + 1][cx] !== " ") valid = false;
			}
			if (!valid) continue;
			if (!pertama && cocok === 0) continue;
			for (let i = 0; i < panjang; i++) grid[horizontal ? y : y + i][horizontal ? x + i : x] = k[i].toUpperCase();
			penempatan.push(k);
			return true;
		}
		return false;
	};
	kata.forEach((k, i) => pasang(k, i === 0));
	const dipasang = penempatan;
	return {
		teks: `Teka-teki silang sederhana:\n${grid.map((r) => r.join("")).join("\n")}\n\nKata: ${dipasang.map((k) => k.toUpperCase()).join(", ")}. Isi huruf yang tersembunyi.`,
		jawaban: `Kata terpasang: ${dipasang.join(", ")}.`,
	};
}

let terakhir = { jawaban: "" };

export function daftarPuzzle() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^puzzle/, "");
	if (!aksi) return `*Puzzle*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .puzzle labirin 11\n.puzzle geser\n.puzzle urut 5 3 1\n.puzzle cariangka 7\n.puzzle silang\n.puzzle kunci`;
	if (!AKSI.includes(aksi)) return `Aksi puzzle tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	if (aksi === "kunci") return terakhir.jawaban || "Belum ada puzzle. Buat dulu.";
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	let hasil;
	if (aksi === "labirin") hasil = labirin(Number(b[0]) || 11);
	else if (aksi === "geser") hasil = geser();
	else if (aksi === "urut") hasil = urut(text);
	else if (aksi === "cariangka") hasil = cariAngka(b[0], Number(b[1]) || 5);
	else hasil = silang();
	terakhir = hasil;
	return `${hasil.teks}\n\nKetik .puzzle kunci untuk melihat jawaban.`;
}
