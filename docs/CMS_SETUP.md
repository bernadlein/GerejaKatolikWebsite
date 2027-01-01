# Setup CMS Paroki St. Yosafat (Supabase + Vercel)

## 1. Buat atau pilih proyek Supabase yang memang diperuntukkan bagi website ini
Jangan gunakan proyek produksi aplikasi lain. Jangan membuat proyek berbayar tanpa persetujuan pemilik.
- Jalankan SQL migration `supabase/migrations/202701010001_parish_cms.sql` terlebih dahulu melalui Supabase SQL Editor atau Supabase CLI.
- Jalankan `supabase/migrations/202701010002_seed_existing_content.sql` setelahnya. Seed hanya menambahkan data awal dari website yang sudah ada; tidak menimpa edit.
- Jangan jalankan ulang migration pertama jika sudah diterapkan. Gunakan riwayat migration pada Supabase CLI untuk upgrade mendatang.
- Migration membuat tabel `parish_staff`, `parish_content`, `parish_content_audit`, bucket publik `parish-media`, RLS, index, dan audit perubahan.
- Audit lokal menggunakan PostgreSQL tertanam (PGlite) dengan shim `auth` dan `storage`; tetap uji proyek Supabase asli sebelum produksi.

## 2. Tambahkan akun admin
Di Supabase Dashboard → Authentication → Users, buat akun dengan email milik petugas dan metode password. Jangan aktifkan pendaftaran publik untuk CMS ini. Buat password unik dan simpan hanya di pengelola kata sandi.
Setelah akun terbuat, salin User UID dari dashboard, lalu jalankan di SQL Editor:

```sql
insert into public.parish_staff (user_id, role)
values ('USER_UID_DARI_SUPABASE', 'admin');
```

Untuk petugas yang hanya boleh membuat/mengubah/publikasi (tidak menghapus) gunakan role `editor`. Pencabutan akses cukup menghapus role yang sesuai dari `parish_staff`; API memeriksa role setiap permintaan dan RLS tetap berlaku untuk JWT yang masih hidup. Pengelolaan role dilakukan operator database, tidak ada self-registration atau self-promotion.

## 3. Konfigurasi aplikasi
Salin `.env.example` menjadi `.env` untuk lokal. Isi variabel:
```dotenv
NUXT_PUBLIC_SUPABASE_URL=https://PROJECT_REF.supabase.co
NUXT_PUBLIC_SUPABASE_KEY=sb_publishable_...
```
Gunakan **publishable / legacy anon key** saja. JANGAN gunakan service_role atau secret key pada variabel publik. Tidak ada kredensial yang diperlukan di repository.

```sh
npm ci
npm run dev
```

Buka `/admin` dan masuk dengan akun petugas. Jika kedua variabel kosong, dashboard membuka ruang kerja lokal; situs publik masih memakai data awal yang ada. Setelah variabel terisi situs publik mengambil data yang telah dipublikasikan lewat API, bukan fallback diam-diam jika database gagal.

## 4. Deployment Vercel
- Impor repository `bernadlein/GerejaKatolikWebsite` jika belum terhubung.
- Framework preset: Nuxt; build command `npm run build`; root directory repository.
- Production branch: main.
- Tambahkan kedua environment variable di atas pada Project Settings → Environment Variables untuk Production (dan Preview bila menggunakan proyek database yang sesuai).
- Redeploy sesudah env vars berubah. Jangan mengasumsikan deploy berhasil sebelum status Ready.
- Buka URL production, `/admin`, lalu login. Uji tambah draf → cek tidak terlihat publik → publish → cek halaman publik (cache maksimal sekitar 30–90 detik) → unpublish → cek hilang. Uji editor tidak dapat menghapus. Pastikan tidak ada data uji tersisa.

## Modul dan aturan
- Jadwal Misa rutin memakai pilihan hari. Jadwal khusus memakai tanggal saja; checkbox pengganti akan meniadakan **semua** jadwal rutin pada tanggal itu untuk perhitungan Misa mendatang.
- Warta, pengumuman, kegiatan, komunitas, sakramen, profil/Romo, liturgi/renungan, dan galeri memiliki formulir terstruktur dan validasi bersama.
- Liturgi dasar tetap dihitung; tanggal yang telah diterbitkan di CMS memiliki prioritas. Gunakan sumber resmi lokal, referensi bacaan (bukan teks Alkitab yang belum diizinkan), dan renungan yang disetujui.
- Status draf/publikasi berlaku pada **seluruh record**. Toggle tampilan subbagian profil/sakramen bukan kontrol privasi. Jangan simpan data sensitif umat, catatan sakramental pribadi, atau subbagian rahasia dalam record publik.
- Bucket `parish-media` bersifat publik dan menyimpan JPG/PNG/WebP/PDF maksimal 10 MB. Unggah hanya materi yang sudah mendapat izin publikasi. Penghapusan konten tidak otomatis menghapus file karena mungkin masih dipakai entri lain. Pengelolaan file yatim dilakukan oleh operator Storage.
- RLS memastikan orang biasa tidak dapat menulis, editor tidak dapat menghapus, dan draf hanya dapat diakses staff. Validasi schema dilakukan pada API mutasi; akses PostgREST langsung oleh staff tepercaya tetap tunduk pada RLS dan constraint database.
- Tidak ada data pribadi umat atau fungsi pembayaran di tahap CMS ini.

## Pemeriksaan lokal
```sh
npm test
npm run typecheck
npm run build
```

## Struktur
- shared/domain/cms: kontrak, validasi, module registry.
- server/application/cms: use case mutasi.
- server/infrastructure: Supabase adapter dan pagination.
- server/api: verifikasi staff dan endpoint publik/admin.
- app/infrastructure/cms: public repository adapters dan Auth/API admin.
- app/application/cms: model formulir dan transformasi input.
- app/config/admin: metadata formulir modular.
- app/composables: state, search, pagination, validasi, auth.
- app/components/admin dan layouts/admin: UI reusable.
- supabase/migrations: schema, RLS, storage, seed.

## Mode lokal (tanpa Supabase)

Jika kedua variabel `NUXT_PUBLIC_SUPABASE_URL` dan `NUXT_PUBLIC_SUPABASE_KEY` kosong, buka `/admin` untuk ruang kerja lokal. Tidak ada autentikasi lokal yang berpura-pura aman. Seluruh sembilan modul memakai antarmuka `AdminApi` yang sama; implementasi IndexedDB ada di `app/infrastructure/cms/localRepository.ts`. Data awal diambil dari konten statis situs sekali saja. Data dan file (JPG/PNG/WebP/PDF hingga 10 MB) tersimpan per origin dan profil browser. Jangan simpan informasi pribadi atau rahasia.

- Data tetap ada setelah reload; tidak tersinkron antar perangkat dan tidak dikirim ke server.
- Status Terbit berlaku hanya di **Pratinjau website** dalam tab tersebut. Pengunjung tidak melihat perubahan lokal.
- Menghapus data situs, menggunakan profil lain, atau browser privat dapat menghilangkan akses ke data.
- Konfigurasi Supabase parsial tidak menyalakan fallback lokal; lengkapi kedua variabel untuk menggunakan autentikasi dan API server.
- Migrasi data lokal ke Supabase bukan otomatis; media lokal perlu diunggah ke storage dan referensi diganti sebelum impor.
