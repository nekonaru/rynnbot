// Kode status HTTP v50. Tabel standar yang umum dikenal.

const KODE = {
	100: "Continue", 101: "Switching Protocols", 102: "Processing", 103: "Early Hints",
	200: "OK", 201: "Created", 202: "Accepted", 203: "Non-Authoritative Information", 204: "No Content",
	205: "Reset Content", 206: "Partial Content", 207: "Multi-Status", 208: "Already Reported", 226: "IM Used",
	300: "Multiple Choices", 301: "Moved Permanently", 302: "Found", 303: "See Other", 304: "Not Modified",
	305: "Use Proxy", 307: "Temporary Redirect", 308: "Permanent Redirect",
	400: "Bad Request", 401: "Unauthorized", 402: "Payment Required", 403: "Forbidden", 404: "Not Found",
	405: "Method Not Allowed", 406: "Not Acceptable", 407: "Proxy Authentication Required", 408: "Request Timeout",
	409: "Conflict", 410: "Gone", 411: "Length Required", 412: "Precondition Failed", 413: "Payload Too Large",
	414: "URI Too Long", 415: "Unsupported Media Type", 416: "Range Not Satisfiable", 417: "Expectation Failed",
	418: "I'm a Teapot", 421: "Misdirected Request", 422: "Unprocessable Entity", 423: "Locked", 424: "Failed Dependency",
	425: "Too Early", 426: "Upgrade Required", 428: "Precondition Required", 429: "Too Many Requests",
	431: "Request Header Fields Too Large", 451: "Unavailable For Legal Reasons",
	500: "Internal Server Error", 501: "Not Implemented", 502: "Bad Gateway", 503: "Service Unavailable",
	504: "Gateway Timeout", 505: "HTTP Version Not Supported", 506: "Variant Also Negotiates",
	507: "Insufficient Storage", 508: "Loop Detected", 510: "Not Extended", 511: "Network Authentication Required",
};

const KATEGORI = {
	1: "Informasi", 2: "Sukses", 3: "Pengalihan", 4: "Kesalahan klien", 5: "Kesalahan server",
};

export function daftarHttp() {
	return ["kode", "kategori", "daftar"];
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^http/, "");
	const t = String(text || "").trim();
	if (!aksi) return `*HTTP*\n\nAksi: kode, kategori, daftar\n\nContoh: .http kode 404\n.http kategori 4\n.http daftar`;
	if (aksi === "kode") {
		const n = Number(t);
		if (!Number.isInteger(n) || !KODE[n]) return `Kode ${t || "-"} tidak ada di daftar. Coba .http daftar`;
		return `${n} ${KODE[n]}\nKategori: ${KATEGORI[Math.floor(n / 100)]}`;
	}
	if (aksi === "kategori") {
		const k = Number(t);
		if (!KATEGORI[k]) return "Format: .http kategori <1-5>";
		const daftar = Object.entries(KODE).filter(([n]) => Math.floor(Number(n) / 100) === k);
		return `*${k}xx ${KATEGORI[k]}*\n\n${daftar.map(([n, d]) => `${n} ${d}`).join("\n")}`;
	}
	if (aksi === "daftar") {
		return Object.entries(KODE).map(([n, d]) => `${n} ${d}`).join("\n");
	}
	return "Aksi http tidak dikenal. Pilihan: kode, kategori, daftar";
}
