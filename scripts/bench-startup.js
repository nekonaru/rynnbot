// Benchmark startup v35. Mengukur waktu impor handler dan memori awal.

const mulai = Date.now();
await import("../handler.js");
const selesai = Date.now();
const mem = process.memoryUsage();
const hasil = {
	imporMs: selesai - mulai,
	heapMB: Math.round(mem.heapUsed / 1048576),
	rssMB: Math.round(mem.rss / 1048576),
	node: process.version,
};
console.log(JSON.stringify(hasil, null, 2));
process.exit(0);
