# Pengelolaan PPID LPMPP

Portal tersedia di `/ppid`. Pengelolaan dokumen ada di `/admin/ppid`, sedangkan isi halaman dikelola di `/admin/ppid/halaman`.

## Acuan dan susunan konten

Acuan: **Konsolidasi Pelayanan Informasi Publik 2026**, pertemuan 7 September 2026. PPT merupakan bahan perencanaan dan tidak diunggah otomatis ke situs.

| Halaman | Konten yang disiapkan pengelola | Acuan slide |
| --- | --- | --- |
| Beranda PPID | Pengantar, tugas, struktur/nama tim, SK penetapan, kontak dan jam layanan resmi LPMPP | 10–13, 23 |
| Informasi Berkala | Profil/pimpinan, LHKPN publik resmi, akreditasi, ringkasan program/kegiatan dan laporan | 24–25 |
| Informasi Setiap Saat | DIP resmi PDF/Excel per tahun dan dokumen pendukung | 24–26 |
| Informasi Serta Merta | Pengumuman mendesak, petunjuk keselamatan dan dokumen terkait | 14, 24–25 |
| Permohonan Informasi Publik | Prosedur/persyaratan serta tautan aplikasi resmi yang telah diverifikasi | 24 |
| Pengaduan | Tata cara pengaduan penyalahgunaan wewenang/pelanggaran dan kanal resmi yang telah diverifikasi | 24 |

Profil, pimpinan, akreditasi, berita, program unggulan, dan safety briefing ditautkan ke halaman LPMPP yang sudah ada. Beranda menampilkan tautan website Unsoed dan PPID Unsoed.

Rujukan prosedur: https://ppid.unsoed.ac.id/mekanisme-permohonan-informasi-publik/. URL aplikasi permohonan/pengaduan langsung belum diverifikasi saat implementasi; halaman menyediakan tautan portal https://ppid.unsoed.ac.id/ terlebih dahulu. Tambahkan tautan layanan langsung lewat admin setelah memastikan tujuan benar. Tidak ada sistem tiket atau penyimpanan identitas pemohon dalam fitur ini.

## Mengelola halaman

1. Pilih halaman pada **Halaman PPID**. Tersedia enam slot tetap; judul dan isi dapat diedit, slug/menu tidak berubah.
2. Isi data resmi LPMPP melalui editor. Jangan mengarang nama tim, SK, kontak, jam layanan, maupun isi dokumen yang belum tersedia.
3. Tambahkan tautan dengan label dan URL `http://`, `https://`, atau path lokal seperti `/tentang-kami`. Maksimal 30 tautan per halaman. Tautan rujukan bawaan tetap ditampilkan terpisah.
4. Gunakan **Pratinjau** untuk melihat isi sebelum menyimpan. Pratinjau tidak menerbitkan konten.
5. Aktifkan **Terbitkan halaman**, lalu **Simpan perubahan** untuk menampilkan isi ke publik. Matikan dan simpan untuk kembali menjadi draft.

Halaman draft/tidak tersedia menampilkan “Informasi belum tersedia”, sementara navigasi, rujukan bawaan, dan dokumen aktif tetap dapat diakses. Publikasi halaman dan dokumen dikelola secara terpisah. Kegagalan muat memiliki pesan kesalahan dan tombol coba lagi; bukan dianggap konten kosong.

## Mengelola dokumen

- Tambah judul, deskripsi, unggahan, kategori, tahun opsional (1900–9999), urutan nonnegatif, dan status aktif.
- Pilih **Profil / SK** untuk beranda; **Informasi Setiap Saat** untuk DIP. Kategori lain mengikuti submenu masing-masing.
- Unggahan memakai layanan dokumen yang ada: PDF, DOC/DOCX, XLS/XLSX, maksimal 20 MB. PPT sumber tidak termasuk format unggahan ini.
- Gunakan pencarian, filter kategori dan tahun untuk menemukan dokumen. Dokumen nonaktif tetap tampil di admin dan dapat diaktifkan kembali.
- Dokumen lama tidak diklasifikasikan otomatis. Label adminnya **Belum dikategorikan**; dokumen aktif tetap tampil pada `/ppid/dokumen` dengan URL yang sama.
- Hapus memerlukan konfirmasi dan menghapus catatan dokumen. Berkas fisik tidak otomatis dihapus.

Unggahan berada di `public/documents` dan harus merupakan dokumen yang layak dipublikasikan. Menonaktifkan dokumen menyembunyikan daftar, **tidak** mencabut akses ke URL file. Jangan mengunggah dokumen rahasia ke layanan ini.

## Izin dan API

`ppid.view` membuka admin dan membaca draft/nonaktif; `ppid.update` mengedit slot halaman serta dokumen; `ppid.create` menambah dokumen; `ppid.delete` menghapus dokumen. Unggah dokumen juga dapat dilakukan oleh pemegang `ppid.create` atau `ppid.update`. Akses halaman admin membutuhkan `ppid.view`.

- `GET /api/ppid/{slug}`: hanya halaman terbit; `null` untuk slot yang belum diterbitkan dan `404` untuk slug tidak dikenal.
- `GET /api/admin/ppid/{slug}`: baca slot termasuk draft, memerlukan `ppid.view`.
- `PUT /api/admin/ppid/{slug}`: simpan `{ title, content, links: [{ label, url }], isPublished }`, memerlukan `ppid.update`.
- `/api/documents` mempertahankan operasi GET/POST/PUT/DELETE dan respons daftar berupa array. Tambahan field: `ppidCategory` dan `year`, keduanya nullable.
- Filter GET: `type=PPID`, `ppidCategory=SETIAP_SAAT` (atau `uncategorized`), `year=2026`. `includeInactive=true` wajib disertai tipe dan izin `.view` yang sesuai.
- Mutation dokumen PPID memakai izin `ppid.*`; tipe lain tetap `spmi-documents.*`. Perubahan tipe membutuhkan izin update sumber dan tujuan, berdasarkan record tersimpan. Kategori PPID dibersihkan ketika berpindah ke tipe lain.

## Penerapan database

Pastikan `DATABASE_URL` menunjuk database tujuan yang benar dan migrasi lama proyek sudah sinkron. Jangan melakukan reset database yang sudah berisi data.

```sh
npx prisma migrate status
npx prisma migrate deploy
npx prisma generate
npm run db:seed:ppid
```

Migrasi `20260908000000_add_ppid_portal` menambahkan tabel halaman dan dua kolom nullable pada dokumen; tidak mengubah isi, ID, URL atau status dokumen lama. Seed PPID bersifat idempoten: membuat slot kosong sebagai draft tanpa menimpa isi yang ada, membuat izin PPID, serta menyalin pemberian izin dokumen SPMI setara ke role yang sama. Jalankan seed sesudah migrasi dan sebelum merilis aplikasi. Jangan menjalankan ulang seed sekadar untuk memperbarui konten karena seed juga menyelaraskan izin lama.

Pengisian/publikasi konten resmi dilakukan setelah penyiapan database. Pantau kesalahan API saat uji awal serta verifikasi tautan layanan setiap kali konten diperbarui.

## Pemeriksaan

```sh
npm run test:ppid
npx prisma validate
npx tsc --noEmit --incremental false
npm run build
```

Tes API memakai Prisma/auth tiruan untuk memeriksa kontrak filter, draft, izin sumber/tujuan, validasi, kompatibilitas dokumen lama, dan regresi SPMI/Audit/Peraturan; bukan pengganti uji database langsung.

Uji penerimaan dengan database terkonfigurasi: jalankan seed dua kali; pastikan isi/izin tidak terduplikasi; edit/publikasikan/nonaktifkan halaman; unggah DIP; cari/filter/unduh; nonaktifkan dan aktifkan dokumen; uji akun tanpa izin; periksa lima submenu pada desktop/mobile dan dengan Tab/Escape; pastikan dokumen lama masih dapat diunduh.

## Hasil verifikasi implementasi (8 September 2026)

- 12 tes kontrak API, otorisasi, dan sanitasi konten lulus; TypeScript lulus.
- Skema Prisma valid dan SQL migrasi sama dengan diff skema yang dihasilkan Prisma.
- ESLint pada file yang diubah: tanpa error, masih terdapat peringatan gaya kode.
- `npm run build` terhenti oleh error lint pada file lama di luar perubahan PPID. `npx next build --no-lint` berhasil; konfigurasi lint proyek tidak diubah.
- Database belum dikonfigurasi (`DATABASE_URL` tidak tersedia). Migrasi/seed dan CRUD dengan database asli belum dijalankan; saat build terdapat log kegagalan akses database dari halaman lama.
- Uji browser publik menggunakan API simulasi dan memisahkan skrip Google Translate eksternal yang mengeluarkan error. Uji mencakup tujuh halaman, pencarian/filter tahun, draft/gagal muat/coba lagi, sanitasi HTML, serta navigasi desktop/mobile.
