# PPID LPMPP — Link dan Dokumen

Portal publik: `/ppid`. Semua pengelolaan informasi ada di `/admin/ppid`.

## Menu dan tampilan publik

| Menu | Isi / tujuan | Warna |
| --- | --- | --- |
| Beranda PPID | Profil dan informasi umum LPMPP | Merah |
| Informasi Berkala | Profil/pimpinan, LHKPN, akreditasi, program dan laporan | Biru |
| Informasi Setiap Saat | DIP dan informasi pendukung | Teal |
| Informasi Serta Merta | Pengumuman mendesak dan keselamatan | Amber |
| Permohonan Informasi Publik | Prosedur dan layanan resmi | Ungu |
| PPID Universitas | https://ppid.unsoed.ac.id/ — dibuka di tab baru | Indigo |
| Arsip Informasi | Seluruh link/dokumen PPID aktif | Slate |

Menu PPID Universitas menggantikan Pengaduan dalam kartu beranda, navigasi lokal, dan dropdown desktop/mobile. `/ppid/pengaduan`, kategori `PENGADUAN`, dan data lama tetap tersedia untuk kompatibilitas, tetapi tidak muncul di menu utama.

Kartu dan tombol memiliki warna, ikon, serta tanda tujuan: panah untuk halaman internal, ikon eksternal untuk website, dan ikon dokumen untuk berkas. Warna tersedia dalam mode terang/gelap. Navbar tetap diberi ruang agar konten awal tidak tertutup.

Tulisan “Layanan Informasi Publik · LPMPP Unsoed” sudah dihapus. Daftar publik menampilkan judul, deskripsi, tahun, badge Link/Dokumen dan tombol **Buka tautan / Buka dokumen**. Nama berkas teknis, misalnya `RundownSekolahKorprodiUBT-1788940874264.pdf`, tidak ditampilkan pada kartu publik; nama file tetap tersedia di admin dan URL berkas tidak diubah.

## CRUD informasi

1. Buka `/admin/ppid`, pilih **Tambah informasi** atau **Edit**.
2. Pilih sumber **Dokumen** (default) atau **Link**.
3. Untuk Dokumen, unggah PDF/DOC/DOCX/XLS/XLSX melalui uploader yang ada (maksimal 20 MB). Untuk Link, isi URL lengkap `https://` atau `http://`.
4. Isi judul, deskripsi, kategori, tahun opsional (1900–9999), urutan nonnegatif, dan status aktif.
5. Simpan. Informasi aktif muncul di kategori yang sesuai dan pada arsip publik.

Filter admin meliputi pencarian, kategori, tahun dan jenis sumber. Pada desktop informasi ditampilkan sebagai tabel; pada mobile berupa kartu. Dokumen lama tetap dapat diedit sebagai Dokumen, dengan ID/URL/kategori/status yang sama. Dokumen tanpa kategori diberi label **Belum dikategorikan**.

Pergantian sumber menyimpan hanya input sumber yang aktif. Link tidak membutuhkan nama/ukuran file. Uploader dan penyimpanan tidak dapat dijalankan bersamaan. Perubahan jenis sumber tidak menghapus file fisik sebelumnya. Hapus informasi memerlukan konfirmasi dan hanya menghapus record.

Berkas berada di `public/documents`; nonaktif hanya menyembunyikan daftar, bukan mencabut akses URL. Gunakan unggahan hanya untuk dokumen yang layak dipublikasikan.

## Editor halaman lama

Editor `/admin/ppid/halaman` sudah dihentikan dan mengalihkan pengguna ke `/admin/ppid`. Endpoint `/api/admin/ppid/{slug}` dihapus.

Tabel `PpidPage` dan API publik `GET /api/ppid/{slug}` tetap dipertahankan. Konten yang sebelumnya diterbitkan tetap ditampilkan; draft tetap tidak dikirim ke publik. Tidak ada penghapusan data halaman. Pengelolaan informasi selanjutnya dilakukan melalui Link/Dokumen. Seed awal hanya membuat slot kosong jika belum ada dan tidak menimpa konten lama.

## Data, API dan izin

- `Document.sourceType`: `DOCUMENT` atau `LINK`, default `DOCUMENT`. Migrasi tambahan mengisi dokumen lama sebagai `DOCUMENT`.
- `fileUrl` tetap menjadi alamat sumber. Mode Link menyimpan `fileName=""` dan `fileSize=null`; mode Dokumen membutuhkan nama file dan URL valid.
- `/api/documents` mempertahankan GET/POST/PUT/DELETE dan respons daftar berupa array. Tambahkan `sourceType` pada payload sumber PPID dan filter GET, misalnya `?type=PPID&sourceType=LINK`.
- Link hanya tersedia untuk `type=PPID`. Protokol berbahaya, URL relatif untuk mode Link, sumber tidak dikenal, tahun/urutan tidak valid ditolak sebelum penyimpanan.
- Pergantian sumber harus mengirim tujuan baru; pergantian ke Dokumen juga harus mengirim nama file. Pergantian tipe PPID ke SPMI/Audit/Peraturan hanya dapat dilakukan dengan sumber Dokumen valid.
- Izin `ppid.view/create/update/delete` tetap berlaku; izin perubahan tipe tetap diperiksa pada sumber dan tujuan. Dokumen nonaktif hanya tersedia melalui GET admin berizin dengan `includeInactive=true` dan tipe eksplisit.

## Penerapan pada server yang sudah menjalankan PPID

Server terkonfirmasi memakai Next.js 16.1.6, Node.js 20, dan proses PM2 `lpmpp` milik root. Repository lokal masih Next.js 15. Jangan menimpa perubahan `package.json`, konfigurasi server, ataupun unggahan. Perubahan ini tidak menambah dependency npm; instal ulang tidak diperlukan pada server yang sama.

Jalankan sebagai root di direktori proyek:

```bash
(
  set -e
  cd /home/adminlpmpp/web/lpmpp.unsoed.ac.id/public_html
  git pull --ff-only origin main
  ./node_modules/.bin/prisma migrate deploy
  ./node_modules/.bin/prisma generate
  npm run test:ppid

  ppid_backup=$(mktemp -d /tmp/lpmpp-build.XXXXXX)
  cp -a .next "$ppid_backup/.next"
  pm2 stop lpmpp
  if ./node_modules/.bin/next build --webpack; then
    pm2 restart lpmpp --update-env
    pm2 save
  else
    if [ -d .next ]; then mv .next "$ppid_backup/failed-build"; fi
    cp -a "$ppid_backup/.next" .next
    pm2 restart lpmpp
    exit 1
  fi
  pm2 status
)
```

Migrasi baru: `20260909000000_add_ppid_link_source`. Seed izin tidak perlu diulang untuk server yang sudah menjalankan versi PPID sebelumnya. Untuk instalasi baru, jalankan `npm run db:seed:ppid` sesudah migrasi.

Build lokal Next.js 15 dapat memakai `npx next build --no-lint` untuk memisahkan error lint lama di luar fitur ini; Next.js 16 server memakai `--webpack` tanpa `--no-lint`.

## Verifikasi

- `npm run test:ppid`: kontrak API/izin, dokumen lama, sumber Link/Dokumen, validasi URL, penyaringan publik dan penyembunyian nama file. Tes memakai Prisma/auth tiruan.
- `npx tsc --noEmit --incremental false`, lint file yang diubah, dan build produksi.
- Uji browser: mode terang/gelap; mobile/desktop; tautan PPID Universitas di tab baru; ikon/warna; posisi awal navbar; filter daftar; tambah/edit/ganti sumber; respons gagal simpan; status aktif; konfirmasi hapus.
- Uji migrasi/database asli tetap dilakukan di server. Data/prosedur resmi merujuk materi Konsolidasi Pelayanan Informasi Publik 2026 (slide 10–14 dan 23–26); PPT tidak dipublikasikan otomatis.
