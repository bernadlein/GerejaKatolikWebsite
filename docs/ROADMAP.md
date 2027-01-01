# Roadmap website Paroki St. Yosafat
## Tahap 1 — Liturgi dan akses informasi (PR ini)
- Kalender bulanan, tanggal lokal WIB, masa liturgi, perayaan utama dan siklus A/B/C serta I/II.
- Warna perayaan yang diketahui, warna dasar masa untuk tanggal lain, rujukan bacaan.
- Referensi bacaan terverifikasi pada 1–10 Januari 2027, Minggu Biasa V, Rabu Abu, Paskah, Kenaikan dan Pentakosta. Tanggal lain mengarah ke sumber bulanan; bukan data yang dikarang.
- Menu mobile, akses cepat beranda, identitas konsisten, typecheck/build/test.
- Referensi: Tradisi Liturgi Keuskupan Surabaya (2023), halaman 10–11; kalender Iman Katolik (https://imankatolik.or.id/kalenderliturgi.html).
- Kalender dasar 2026–2038 bukan Ordo lengkap. Tanggal liturgis untuk perayaan malam/vigili, dispensasi, pesta pelindung paroki, peringatan wajib/pilihan, pemindahan hari raya dan warna khusus harus ditambahkan dari data lokal yang disahkan. Tahun berikutnya perlu data resmi terbaru.

## Tahap 2 — CMS dan data resmi (prioritas tinggi)
- Admin autentikasi, peran sekretariat/editor/liturgi/admin; RLS atau otorisasi server untuk semua mutasi; draft/publikasi, audit log dan backup.
- Import kalender liturgi resmi (tanggal, judul, tingkat, warna, siklus, varian Misa, referensi, sumber); validasi dan preview sebelum publikasi. Pastikan izin akses/publikasi teks Alkitab Indonesia sebelum menyimpan teks penuh.
- CRUD jadwal Misa reguler dan jadwal khusus (penggantian berdasarkan tanggal), adorasi, pengakuan dosa, ibadat dan intensi Misa.
- Warta PDF, agenda, komunitas/kelompok kategorial, galeri foto dengan izin, profil Romo dan sejarah.
- Repository adapter server/database; jangan akses kredensial DB dari UI.

## Tahap 3 — Pelayanan umat
- Panduan sakramen, formulir permohonan baptis/komuni/krisma/perkawinan tanpa menampilkan data pribadi.
- Pendaftaran kegiatan, antrean pelayanan sekretariat, konfirmasi melalui kontak resmi.
- Jadwal petugas liturgi (lektor, pemazmur, misdinar, koor, prodiakon) dengan akses terbatas.
- Pusat doa/devosi (rosario, jalan salib, novena), renungan dengan persetujuan pastoral, siaran Misa dari kanal resmi.

## Tahap 4 — Pengembangan lanjutan
- PWA/offline untuk bacaan yang diizinkan, notifikasi opt-in pengumuman dan jadwal khusus, aksesibilitas.
- SEO per halaman, sitemap, metadata sosial, performa gambar, pemantauan error.
- Direktori lingkungan/wilayah dengan persetujuan, laporan kegiatan dan donasi hanya dengan rekening resmi yang disetujui.
