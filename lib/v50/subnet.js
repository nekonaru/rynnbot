// Kalkulator subnet IPv4 v50.

const AKSI = ["cidr", "bagi", "host", "mask", "kelas"];

function ipKeAngka(ip) {
	const b = String(ip || "").split(".").map(Number);
	if (b.length !== 4 || b.some((x) => !Number.isInteger(x) || x < 0 || x > 255)) return null;
	return ((b[0] << 24) | (b[1] << 16) | (b[2] << 8) | b[3]) >>> 0;
}

function angkaKeIp(n) {
	return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
}

function parse(teks) {
	const [ip, pref = "24"] = String(teks || "").split("/");
	const n = ipKeAngka(ip);
	const p = Number(pref);
	if (n === null || !Number.isInteger(p) || p < 0 || p > 32) return null;
	const mask = p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0;
	return { ip: n, prefix: p, mask, network: (n & mask) >>> 0, broadcast: ((n & mask) | (~mask >>> 0)) >>> 0 };
}

function detail(x) {
	const total = 2 ** (32 - x.prefix);
	const usable = x.prefix >= 31 ? total : total - 2;
	const pertama = x.prefix >= 31 ? x.network : x.network + 1;
	const terakhir = x.prefix >= 31 ? x.broadcast : x.broadcast - 1;
	return `CIDR: ${angkaKeIp(x.network)}/${x.prefix}\nMask: ${angkaKeIp(x.mask)}\nNetwork: ${angkaKeIp(x.network)}\nBroadcast: ${angkaKeIp(x.broadcast)}\nHost pertama: ${angkaKeIp(pertama)}\nHost terakhir: ${angkaKeIp(terakhir)}\nTotal alamat: ${total}\nHost bisa dipakai: ${usable}`;
}

export function daftarSubnet() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^subnet/, "");
	if (!aksi) return `*Subnet*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .subnet cidr 192.168.1.10/24\n.subnet bagi 192.168.1.0/24 4\n.subnet mask 24\n.subnet kelas 10.0.0.1`;
	if (!AKSI.includes(aksi)) return `Aksi subnet tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	if (aksi === "mask") {
		const p = Number(b[0]);
		if (!Number.isInteger(p) || p < 0 || p > 32) return "Format: .subnet mask <0-32>";
		return `/${p} = ${angkaKeIp(p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0)}`;
	}
	const x = parse(b[0]);
	if (!x) return `Format: .subnet ${aksi} <ip/cidr>`;
	if (aksi === "cidr") return detail(x);
	if (aksi === "host") return `Host bisa dipakai: ${x.prefix >= 31 ? 2 ** (32 - x.prefix) : 2 ** (32 - x.prefix) - 2}`;
	if (aksi === "bagi") {
		const n = Number(b[1]);
		if (!Number.isInteger(n) || n < 1 || n > 1024 || (n & (n - 1)) !== 0) return "Format: .subnet bagi <ip/cidr> <jumlah, pangkat dua>";
		const tambah = Math.log2(n);
		const p = x.prefix + tambah;
		if (p > 32) return "Prefix hasil melebihi 32.";
		const ukuran = 2 ** (32 - p);
		const baris = [];
		for (let i = 0; i < n && i < 64; i++) baris.push(`${angkaKeIp(x.network + i * ukuran)}/${p}`);
		return baris.join("\n") + (n > 64 ? `\n... ${n - 64} lagi` : "");
	}
	if (aksi === "kelas") {
		const o = (x.ip >>> 24) & 255;
		const kelas = o < 128 ? "A" : o < 192 ? "B" : o < 224 ? "C" : o < 240 ? "D" : "E";
		const privat = (x.ip & 0xff000000) === 0x0a000000 || (x.ip & 0xfff00000) === 0xac100000 || (x.ip & 0xffff0000) === 0xc0a80000 || (x.ip & 0xff000000) === 0x7f000000;
		return `Kelas ${kelas}\n${privat ? "Alamat privat atau loopback" : "Alamat publik"}\n${detail(x)}`;
	}
	return `Aksi subnet tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
