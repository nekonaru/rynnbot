// Unduh lanjutan v56. Validasi dan ekstraksi tautan Terabox dari halaman share.
// Best effort: halaman Terabox berubah-ubah, kegagalan dilaporkan jelas tanpa crash.

const HOST_OK = /(^|\.)terabox\.com$|(^|\.)teraboxapp\.com$|(^|\.)1024tera\.com$/i;

export function validasiTerabox(teks) {
	const m = String(teks || "").match(/https?:\/\/[^\s"']+/i);
	if (!m) return null;
	try {
		const u = new URL(m[0].replace(/[.,)]+$/, ""));
		if (!/^https?:$/.test(u.protocol)) return null;
		return HOST_OK.test(u.hostname) ? u.href : null;
	} catch {
		return null;
	}
}

export function ekstrakLinkUnduh(html) {
	const s = String(html || "").replace(/\\u002f/gi, "/").replace(/\\u003d/gi, "=").replace(/\\\//g, "/");
	const pola = [
		/"downloadLink"\s*:\s*"(https?:\/\/[^"]+)"/i,
		/"dlink"\s*:\s*"(https?:\/\/[^"]+)"/i,
		/href\s*=\s*"(https?:\/\/[^"]*dlink[^"]*)"/i,
		/(https?:\/\/[^\s"'<>]+)/gi,
	];
	for (let i = 0; i < pola.length; i++) {
		const p = pola[i];
		const semua = p.global ? [...s.matchAll(p)] : [s.match(p)];
		for (const m of semua) {
			const url = m && m[1];
			if (!url) continue;
			const cocok = i === 0 ? true : /dlink|\/dl\//i.test(url);
			if (cocok && !/terabox\.com\/s\//i.test(url)) return url;
		}
	}
	return null;
}

export async function ambilUnduhan(url) {
	const target = validasiTerabox(url);
	if (!target) throw new Error("Tautan bukan Terabox yang valid.");
	let res;
	try {
		res = await fetch(target, {
			headers: { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" },
			signal: AbortSignal.timeout(20000),
			redirect: "follow",
		});
	} catch (e) {
		if (e && (e.name === "TimeoutError" || e.name === "AbortError")) throw new Error("Halaman Terabox terlalu lama merespons (timeout 20 detik).");
		throw new Error(`Gagal membuka halaman Terabox: ${e.message}`);
	}
	if (!res.ok) throw new Error(`Halaman Terabox membalas status ${res.status}.`);
	const html = (await res.text()).slice(0, 2000000);
	const link = ekstrakLinkUnduh(html);
	if (!link) throw new Error("Tautan unduhan tidak ditemukan di halaman. Struktur Terabox mungkin berubah.");
	return link;
}

export async function jalankan(command, text) {
	const url = validasiTerabox(text);
	if (!url) return "Format: .terabox <tautan share Terabox>\nContoh: .terabox https://www.terabox.com/s/xxxxx";
	try {
		const link = await ambilUnduhan(url);
		return `Tautan unduhan:\n${link}`;
	} catch (e) {
		return `Gagal mengambil tautan Terabox: ${e.message}`;
	}
}
