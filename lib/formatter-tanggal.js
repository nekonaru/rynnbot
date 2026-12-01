// Formatter tanggal v37. Divektor cache agar tidak membuat Intl.DateTimeFormat tiap pesan.

const _formatter = new Map();

export function formatterTanggal(jenis, locale, timeZone, opsi) {
	const kunci = `${jenis}|${locale}|${timeZone}`;
	let f = _formatter.get(kunci);
	if (!f) {
		f = new Intl.DateTimeFormat(locale, { ...opsi, timeZone });
		_formatter.set(kunci, f);
	}
	return f;
}

export function jumlahFormatter() {
	return _formatter.size;
}
