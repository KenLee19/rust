PadelCourt --- Product Requirements & Technical Specification
Dokumen: Final Project Specification
Versi: 1.0
Tanggal: 26 Desember 2026
Status: Draft implementasi MVP
Jenis aplikasi: Web-based Padel Court Booking & Management System
1. Ringkasan Proyek
PadelCourt adalah sistem berbasis web untuk membantu pelanggan mencari
lapangan padel, melihat jadwal yang tersedia, melakukan pemesanan, dan
membayar uang muka (Down Payment/DP) secara online. Sistem juga
menyediakan dashboard administrator untuk mengelola lapangan, jadwal
operasional, harga, booking, pembayaran, dan laporan.

Tujuan utama sistem:
1. Memudahkan pelanggan melakukan booking tanpa harus menghubungi admin
   secara manual.
2. Menampilkan ketersediaan lapangan berdasarkan tanggal dan jam secara
   akurat.
3. Mengurangi risiko double booking.
4. Mengelola pembayaran DP dan pelunasan secara terstruktur.
5. Memberikan kontrol operasional kepada admin melalui satu dashboard.
6. Menyediakan riwayat booking dan transaksi yang dapat ditelusuri.
1.1 Target Pengguna
- Pelanggan: mencari lapangan, memilih jadwal, melakukan booking,
  membayar DP, dan melihat status pesanan.
- Administrator: mengelola seluruh konfigurasi dan operasional
  sistem.
- Staff/Operator: memantau booking, memverifikasi kebutuhan
  operasional, dan memperbarui status sesuai hak akses.
1.2 Ruang Lingkup MVP
MVP berfokus pada satu venue padel dengan kemungkinan memiliki beberapa
court/lapangan. Arsitektur data tetap disiapkan agar dapat dikembangkan
untuk beberapa venue di masa depan.

Fitur MVP: - Autentikasi pelanggan dan admin. - Katalog lapangan. -
Kalender ketersediaan dan pemilihan slot. - Booking lapangan. -
Perhitungan total harga dan DP. - Pembayaran DP melalui payment
gateway. - Pembaruan status pembayaran melalui webhook. - Riwayat
booking pelanggan. - Dashboard admin. - Pengelolaan court, jam
operasional, harga, booking, dan transaksi. - Notifikasi status booking
melalui email atau kanal lain yang ditambahkan kemudian.

Di luar MVP: - Membership dan loyalty points. - Paket langganan. -
Turnamen dan pencarian partner bermain. - Multi-venue dengan manajemen
cabang lengkap. - Aplikasi mobile native. - Dynamic pricing berbasis
AI. - Integrasi perangkat akses pintu otomatis.
2. Teknologi dan Arsitektur
2.1 Technology Stack
  Layer                   Teknologi               Tanggung Jawab
  Backend framework       Laravel Rust            Routing, business
logic, authentication,
database, queue, dan
server-side application

  Programming language    Rust                    Bahasa utama backend
Laravel Rust

  Frontend                React.js                UI pelanggan dan
dashboard admin

  Language frontend       TypeScript              Type safety pada
komponen dan data
frontend

  Styling                 Tailwind CSS            Styling dan responsive
layout

  React integration       Inertia.js              Menghubungkan handler
backend dengan halaman
React

  Database                MySQL                   Menyimpan user, court,
jadwal, booking, dan
pembayaran

  Build tool              Vite                    Development server dan
asset bundling

  Payment                 Payment Gateway         Memproses DP dan
pelunasan
Version control         Git + GitHub            Source control dan
kolaborasi
Catatan arsitektur: gunakan pendekatan monolith Laravel Rust +
Inertia. React menjadi frontend di dalam satu proyek, bukan aplikasi
terpisah yang wajib memiliki REST API sendiri. Jika nantinya diperlukan
aplikasi mobile atau integrasi eksternal, endpoint API dapat ditambahkan
secara terencana.

Laravel Rust masih beta pada tanggal dokumen ini dibuat. Sebelum
production, evaluasi stabilitas dependency, kompatibilitas payment
gateway, dokumentasi, deployment, dan jalur upgrade. Jangan menganggap
seluruh package Laravel PHP otomatis kompatibel dengan Laravel Rust.
2.2 Gambaran Arsitektur
┌──────────────────────────────────────────────┐
│                 Browser                      │
│       React + TypeScript + Tailwind CSS      │
└──────────────────────┬───────────────────────┘
                       │
                       │ Inertia
                       ▼
┌──────────────────────────────────────────────┐
│              Laravel Rust                    │
│                                              │
│  Authentication & Authorization              │
│  Booking Management                           │
│  Availability & Scheduling                    │
│  Pricing & DP Calculation                     │
│  Payment Integration & Webhook                │
│  Admin Management                              │
│  Notification & Background Jobs                │
└───────────────┬──────────────────┬───────────┘
                │                  │
                ▼                  ▼
       ┌────────────────┐  ┌──────────────────┐
       │     MySQL      │  │ Payment Gateway  │
       │                │  │                  │
       │ Users          │  │ Create Payment   │
       │ Courts         │  │ Payment Status   │
       │ Bookings       │  │ Webhook Callback │
       │ Payments       │  └──────────────────┘
       └────────────────┘
2.3 Prinsip Arsitektur
- Gunakan satu sumber kebenaran untuk status booking dan pembayaran.
- Semua perhitungan harga dilakukan di backend, bukan mempercayai
  nominal dari browser.
- Pemeriksaan ketersediaan dan pembuatan booking harus aman terhadap
  request bersamaan.
- Webhook payment gateway harus diverifikasi dan diproses secara
  idempotent.
- Pisahkan business logic dari UI dan handler HTTP.
- Gunakan database transaction untuk proses booking yang mengubah
  beberapa tabel.
- Simpan seluruh waktu secara konsisten dalam UTC di database, lalu
  tampilkan sesuai zona waktu venue, misalnya Asia/Jakarta.
3. Role dan Hak Akses
3.1 Customer
Pelanggan dapat: - Registrasi dan login. - Melihat daftar lapangan. -
Melihat detail court, fasilitas, foto, dan harga. - Memilih tanggal, jam
mulai, dan durasi. - Melihat estimasi total biaya dan nominal DP. -
Membuat booking. - Melakukan pembayaran DP. - Melihat status pembayaran
dan booking. - Melihat riwayat booking. - Membatalkan booking sesuai
kebijakan. - Melihat instruksi kedatangan dan informasi venue. -
Mengubah profil dan data kontak.
3.2 Admin
Admin dapat: - Login ke dashboard. - Melihat ringkasan operasional. -
Mengelola data court. - Mengelola foto dan fasilitas court. - Mengatur
jam operasional. - Mengatur harga per court dan periode. - Mengelola
booking. - Melihat detail pembayaran. - Memverifikasi pembayaran manual
jika metode tersebut diaktifkan. - Mengelola pelanggan. - Mengatur
kebijakan DP dan pembatalan. - Melihat laporan booking dan pendapatan. -
Mengelola pengumuman dan informasi venue.
3.3 Staff/Operator
Hak akses staff dibatasi sesuai kebutuhan: - Melihat jadwal harian. -
Melihat detail booking. - Memeriksa status pembayaran. - Memperbarui
status kedatangan atau penyelesaian booking. - Tidak dapat mengubah
konfigurasi sensitif seperti rekening, payment gateway, atau role admin.

Aturan: semua pemeriksaan hak akses wajib dilakukan di backend.
Menyembunyikan tombol di frontend bukan mekanisme keamanan.
4. Modul dan Fitur Sistem
4.1 Halaman Publik
Halaman yang dapat diakses tanpa login: - Home. - Daftar court. - Detail
venue. - Detail court. - Informasi fasilitas. - Harga dan aturan
booking. - FAQ. - Kontak. - Login dan registrasi.
4.2 Booking Lapangan
Pelanggan melakukan langkah berikut:
1. Membuka halaman booking.
2. Memilih tanggal.
3. Memilih court.
4. Memilih jam mulai.
5. Memilih durasi bermain.
6. Sistem memeriksa ketersediaan.
7. Sistem menghitung total harga dan DP.
8. Pelanggan mengonfirmasi data booking.
9. Sistem membuat booking sementara.
10. Pelanggan diarahkan ke pembayaran DP.
11. Payment gateway memproses pembayaran.
12. Sistem menerima webhook dan memvalidasi pembayaran.
13. Jika pembayaran berhasil, booking menjadi terkonfirmasi.
14. Pelanggan menerima bukti dan detail booking.
4.3 Availability Calendar
Kalender harus: - Menampilkan slot tersedia, terisi, dan tidak
beroperasi. - Menyaring berdasarkan court dan tanggal. - Mengikuti jam
operasional venue. - Memperhitungkan durasi booking. - Memperhitungkan
buffer time jika venue menggunakannya. - Tidak menampilkan data pribadi
pelanggan lain. - Memperbarui ketersediaan setelah booking terkonfirmasi
atau reservation hold berakhir.

Status tampilan: - Available: slot dapat dipilih. - Held: slot sedang
ditahan sementara oleh proses pembayaran. - Booked: slot telah
dipesan. - Closed: venue/court tidak beroperasi. - Maintenance: court
sedang dalam perawatan.
4.4 DP dan Pembayaran
Sistem mendukung: - DP dengan persentase dari total harga. - DP nominal
tetap, jika dipilih admin. - Pelunasan sisa pembayaran. - Status
pembayaran. - Riwayat transaksi. - Bukti pembayaran. - Refund sesuai
kebijakan dan dukungan payment gateway.

Kebijakan DP harus dapat diatur admin. Untuk konfigurasi awal MVP,
gunakan nilai contoh 30% dari total harga, tetapi jangan hardcode
angka ini di business logic.

Rumus:
total_price = court_price_per_hour × duration_hours
dp_amount = total_price × (dp_percentage / 100)
remaining_amount = total_price - dp_amount
Contoh ilustratif: - Harga: Rp200.000/jam. - Durasi: 2 jam. - Total:
Rp400.000. - DP 30%: Rp120.000. - Sisa pelunasan: Rp280.000.

Semua nominal disimpan sebagai integer dalam satuan rupiah, bukan
floating point.
4.5 Dashboard Admin
Ringkasan dashboard: - Total booking hari ini. - Booking menunggu
pembayaran. - Booking terkonfirmasi. - Booking selesai. - Booking
dibatalkan. - Total pembayaran masuk. - Jadwal court hari ini. - Grafik
booking per periode. - Grafik pendapatan per periode. - Aktivitas
booking terbaru.

Dashboard tidak boleh menyamakan nilai booking dengan uang yang sudah
diterima. Pisahkan: - Gross booking value. - DP yang berhasil dibayar. -
Pelunasan yang berhasil dibayar. - Refund. - Net collected amount.
4.6 Manajemen Court
Data court: - Nama court. - Kode court. - Deskripsi. - Foto. -
Fasilitas. - Harga per jam. - Status aktif/nonaktif. - Status
maintenance. - Jam operasional khusus jika ada.

Court nonaktif atau maintenance tidak boleh dipilih untuk booking pada
periode yang bersangkutan.
4.7 Riwayat Booking Pelanggan
Setiap booking menampilkan: - Booking code. - Nama venue. - Nama
court. - Tanggal bermain. - Jam mulai dan selesai. - Durasi. - Total
harga. - Nominal DP. - Sisa pembayaran. - Status booking. - Status
pembayaran. - Waktu pembayaran. - Instruksi venue.
5. Business Rules
5.1 Aturan Booking
1. Booking hanya dapat dilakukan pada tanggal dan jam operasional.
2. Pelanggan hanya dapat memilih court aktif dan tidak dalam
   maintenance.
3. Durasi minimum dan maksimum ditentukan admin.
4. Jam mulai harus sesuai interval slot yang ditetapkan.
5. Booking tidak boleh melewati jam tutup.
6. Slot tidak boleh bertabrakan dengan booking aktif lain.
7. Booking yang belum dibayar hanya menahan slot selama waktu tertentu.
8. Jika batas pembayaran habis, booking sementara kedaluwarsa dan slot
   dilepas.
9. Booking yang sudah dibayar mengikuti kebijakan pembatalan.
10. Semua perubahan penting harus tercatat di audit log.
5.2 Reservation Hold
Untuk mencegah dua pelanggan mendapatkan slot yang sama: - Saat
pelanggan memulai checkout, backend membuat reservation hold dengan masa
berlaku terbatas, misalnya 10 menit. - Hold harus dibuat secara atomik
di dalam database transaction. - Backend memeriksa kembali benturan
waktu sebelum menyimpan hold. - Hold yang kedaluwarsa tidak lagi
memblokir slot. - Proses pembersihan hold kedaluwarsa dijalankan oleh
scheduler/queue. - UI menampilkan batas waktu pembayaran secara jelas.

Penting: jangan hanya mengandalkan pengecekan availability di
frontend. Dua request dapat memilih slot yang sama hampir bersamaan.
Backend wajib menjadi pengendali final.
5.3 Aturan Konflik Waktu
Gunakan interval waktu setengah terbuka: [start_at, end_at).

Dua booking bertabrakan jika:
existing.start_at < requested.end_at
AND
existing.end_at > requested.start_at
Pengecekan harus mempertimbangkan booking yang statusnya masih menahan
slot atau sudah terkonfirmasi. Booking cancelled, expired, dan rejected
tidak memblokir slot.
5.4 Aturan Pembayaran
- Booking baru memiliki status pending_payment.
- Pembayaran harus menggunakan nominal yang dihitung backend.
- Status pembayaran hanya berubah berdasarkan hasil verifikasi gateway
  atau tindakan admin yang tercatat.
- Redirect pelanggan ke halaman sukses tidak boleh menjadi bukti
  pembayaran.
- Webhook harus diverifikasi signature/token-nya.
- Webhook duplikat tidak boleh membuat transaksi ganda.
- Jika pembayaran gagal atau kedaluwarsa, slot dilepas sesuai aturan.
- Pembayaran yang masuk setelah booking kedaluwarsa harus ditangani
  melalui prosedur rekonsiliasi/refund, bukan otomatis mengambil slot
  yang mungkin sudah dipesan orang lain.
6. Status Booking dan Payment
6.1 Booking Status
  Status              Makna
  pending_payment   Booking dibuat dan menunggu DP
confirmed         DP berhasil diterima dan jadwal terkonfirmasi
checked_in        Pelanggan sudah datang
completed         Sesi bermain selesai
cancelled         Booking dibatalkan
expired           Waktu pembayaran habis
rejected          Booking ditolak oleh admin jika alur manual diaktifkan
6.2 Payment Status
  Status                 Makna
  pending              Menunggu pembayaran
paid                 Pembayaran berhasil
failed               Pembayaran gagal
expired              Instruksi pembayaran kedaluwarsa
refunded             Dana telah dikembalikan
partially_refunded   Sebagian dana dikembalikan

Booking status dan payment status adalah dua hal berbeda. Jangan
menggabungkan keduanya ke dalam satu kolom.
7. Database Design
Gunakan PostgreSQL. Nama tabel dan kolom berikut merupakan rancangan awal
yang dapat disesuaikan saat implementasi.
7.0 Catatan Implementasi PostgreSQL
- Gunakan PostgreSQL sebagai database utama.
- Gunakan BIGINT GENERATED BY DEFAULT AS IDENTITY atau mekanisme ID yang didukung migration framework untuk primary key.
- Gunakan TIMESTAMPTZ untuk waktu absolut seperti start_at, end_at, paid_at, dan expires_at; simpan dan proses secara konsisten dalam UTC.
- Gunakan JSONB untuk payload webhook jika memang diperlukan.
- Gunakan NUMERIC hanya jika ada kebutuhan pecahan; nominal rupiah tetap lebih aman disimpan sebagai BIGINT.
- Tambahkan index yang sesuai, termasuk composite index untuk pencarian booking berdasarkan court dan rentang waktu.
- Untuk perlindungan benturan jadwal, pertimbangkan PostgreSQL range types dan exclusion constraint pada rentang waktu booking aktif jika strategi status dan reservation hold sudah dirancang dengan tepat. Tetap lakukan validasi dalam transaksi backend.
7.1 users
  Kolom               Tipe             Keterangan
  id                  BIGINT           Primary key
name                VARCHAR          Nama pengguna
email               VARCHAR          Email unik
phone               VARCHAR          Nomor telepon
password            VARCHAR          Password hash
role                VARCHAR/ENUM     customer, admin, staff
email_verified_at   TIMESTAMP NULL   Verifikasi email
created_at          TIMESTAMP        Waktu dibuat
updated_at          TIMESTAMP        Waktu diperbarui
7.2 venues
  Kolom         Tipe        Keterangan
  id            BIGINT      Primary key
name          VARCHAR     Nama venue
slug          VARCHAR     URL unik
address       TEXT        Alamat
description   TEXT        Deskripsi
phone         VARCHAR     Kontak
timezone      VARCHAR     Contoh Asia/Jakarta
is_active     BOOLEAN     Status aktif
created_at    TIMESTAMP   Waktu dibuat
updated_at    TIMESTAMP   Waktu diperbarui
7.3 courts
  Kolom          Tipe        Keterangan
  id             BIGINT      Primary key
venue_id       BIGINT      Foreign key venues
name           VARCHAR     Nama court
code           VARCHAR     Kode unik
description    TEXT        Deskripsi
hourly_price   BIGINT      Harga per jam
status         VARCHAR     active, inactive, maintenance
created_at     TIMESTAMP   Waktu dibuat
updated_at     TIMESTAMP   Waktu diperbarui
7.4 court_images
  Kolom        Tipe        Keterangan
  id           BIGINT      Primary key
court_id     BIGINT      Foreign key courts
image_path   VARCHAR     Lokasi file
sort_order   INT         Urutan foto
created_at   TIMESTAMP   Waktu dibuat
7.5 operating_hours
  Kolom         Tipe      Keterangan
  id            BIGINT    Primary key
venue_id      BIGINT    Foreign key venues
day_of_week   TINYINT   Hari dalam minggu
open_time     TIME      Jam buka
close_time    TIME      Jam tutup
is_closed     BOOLEAN   Hari libur operasional
7.6 court_closures
  Kolom        Tipe       Keterangan
  id           BIGINT     Primary key
court_id     BIGINT     Foreign key courts
start_at     DATETIME   Awal penutupan
end_at       DATETIME   Akhir penutupan
reason       VARCHAR    Maintenance/event/dll
created_by   BIGINT     Admin pembuat
7.7 bookings
  Kolom              Tipe            Keterangan
  id                 BIGINT          Primary key
booking_code       VARCHAR         Kode booking unik
user_id            BIGINT          Pemesan
venue_id           BIGINT          Venue
court_id           BIGINT          Court
start_at           DATETIME        Waktu mulai
end_at             DATETIME        Waktu selesai
duration_minutes   INT             Durasi
total_price        BIGINT          Total harga saat booking
dp_amount          BIGINT          Nominal DP
remaining_amount   BIGINT          Sisa pembayaran
booking_status     VARCHAR         Status booking
expires_at         DATETIME NULL   Batas reservation hold
notes              TEXT NULL       Catatan pelanggan
created_at         TIMESTAMP       Waktu dibuat
updated_at         TIMESTAMP       Waktu diperbarui

Harga harus disimpan sebagai snapshot pada booking. Perubahan harga
court di masa depan tidak boleh mengubah transaksi booking yang sudah
dibuat.
7.8 payments
  Kolom               Tipe            Keterangan
  id                  BIGINT          Primary key
booking_id          BIGINT          Foreign key bookings
payment_code        VARCHAR         Kode transaksi internal
gateway             VARCHAR         Provider pembayaran
gateway_reference   VARCHAR NULL    Referensi provider
payment_type        VARCHAR         dp atau settlement
amount              BIGINT          Nominal
payment_status      VARCHAR         Status pembayaran
payment_url         TEXT NULL       URL checkout jika tersedia
paid_at             DATETIME NULL   Waktu pembayaran
expired_at          DATETIME NULL   Batas pembayaran
created_at          TIMESTAMP       Waktu dibuat
updated_at          TIMESTAMP       Waktu diperbarui
7.9 payment_webhook_events
  Kolom               Tipe            Keterangan
  id                  BIGINT          Primary key
provider_event_id   VARCHAR         ID event unik dari gateway
event_type          VARCHAR         Jenis event
payload             JSON            Payload webhook yang sudah diterima
processing_status   VARCHAR         received, processed, failed
processed_at        DATETIME NULL   Waktu diproses
created_at          TIMESTAMP       Waktu diterima

Simpan payload secara aman. Jangan menyimpan data sensitif yang tidak
diperlukan.
7.10 pricing_rules
  Kolom             Tipe           Keterangan
  id                BIGINT         Primary key
court_id          BIGINT NULL    Court tertentu atau default
day_of_week       TINYINT NULL   Hari tertentu
start_time        TIME NULL      Awal periode harga
end_time          TIME NULL      Akhir periode harga
price_per_hour    BIGINT         Harga per jam
effective_from    DATE           Mulai berlaku
effective_until   DATE NULL      Akhir berlaku
is_active         BOOLEAN        Status aktif
7.11 booking_status_logs
  Kolom        Tipe           Keterangan
  id           BIGINT         Primary key
booking_id   BIGINT         Booking terkait
old_status   VARCHAR NULL   Status sebelumnya
new_status   VARCHAR        Status baru
changed_by   BIGINT NULL    User/admin
note         TEXT NULL      Alasan perubahan
created_at   TIMESTAMP      Waktu perubahan
7.12 Relasi Utama
users 1 ─── N bookings
venues 1 ─── N courts
venues 1 ─── N operating_hours
courts 1 ─── N court_images
courts 1 ─── N bookings
courts 1 ─── N court_closures
courts 1 ─── N pricing_rules
bookings 1 ─── N payments
bookings 1 ─── N booking_status_logs
payments 1 ─── N payment_webhook_events
Tambahkan foreign key, unique index, dan index untuk kolom pencarian
yang sering digunakan. Minimal: - users.email unique. -
bookings.booking_code unique. - payments.payment_code unique. -
payment_webhook_events.provider_event_id unique sesuai identitas event
provider. - Index
bookings(court_id, start_at, end_at, booking_status). - Index
bookings(user_id, created_at). - Index
payments(booking_id, payment_status).
8. Payment Gateway Integration
Gunakan adapter/provider interface agar business logic booking tidak
bergantung pada satu vendor.
8.1 Alur Pembayaran
Customer
   │
   ▼
Create Booking
   │
   ▼
Validate Availability
   │
   ▼
Create Temporary Hold
   │
   ▼
Calculate DP on Backend
   │
   ▼
Create Payment Request
   │
   ▼
Payment Gateway Checkout
   │
   ├── Customer pays successfully
   │
   ▼
Gateway sends Webhook
   │
   ▼
Verify Signature & Amount
   │
   ▼
Check Event Idempotency
   │
   ▼
Update Payment = PAID
   │
   ▼
Update Booking = CONFIRMED
   │
   ▼
Send Booking Confirmation
8.2 Ketentuan Integrasi
- Simpan API key dan secret di environment variables/secret manager.
- Jangan pernah menaruh secret key di React/browser.
- Verifikasi signature webhook sesuai dokumentasi provider.
- Cocokkan nominal, currency, payment reference, dan booking terkait.
- Gunakan database transaction saat memperbarui payment dan booking.
- Gunakan unique event ID atau idempotency key untuk mencegah
  pemrosesan ganda.
- Catat event yang gagal diproses agar dapat direkonsiliasi.
- Jangan menganggap halaman redirect sukses sebagai bukti transaksi.
- Sediakan mekanisme pengecekan status transaksi ke provider jika
  webhook terlambat.
8.3 DP dan Pelunasan
Untuk MVP: - Pelanggan membayar DP saat membuat booking. - Sisa
pembayaran dicatat sebagai outstanding balance. - Admin dapat menandai
pelunasan manual dengan bukti dan audit log, atau pelanggan membayar
melalui gateway pada tahap berikutnya. - Sistem tidak boleh menganggap
booking lunas hanya karena DP telah berhasil dibayar.
9. UI/UX dan Halaman
9.1 Customer Pages
  Halaman           Konten
  Home              Hero, CTA booking, venue, fasilitas, promo
Courts            Daftar court dan filter
Court Detail      Foto, fasilitas, deskripsi, harga
Booking           Kalender, slot waktu, durasi
Checkout          Ringkasan booking dan nominal DP
Payment           Instruksi/redirect pembayaran
Booking Success   Kode booking dan detail
My Bookings       Riwayat dan status
Booking Detail    Detail jadwal, transaksi, sisa pembayaran
Profile           Data pelanggan
Login/Register    Autentikasi
9.2 Admin Pages
  Halaman              Konten
  Dashboard            Statistik, grafik, aktivitas
Booking Management   Daftar dan detail booking
Calendar             Jadwal seluruh court
Court Management     CRUD court dan foto
Pricing              Harga dan aturan periode
Operating Hours      Jam operasional
Closures             Maintenance dan penutupan
Payments             Transaksi dan status
Customers            Data pelanggan
Reports              Rekap booking dan pendapatan
Settings             DP, pembatalan, venue, dan konfigurasi
9.3 Prinsip UI
- Responsive untuk desktop, tablet, dan smartphone.
- Visual modern, bersih, dan berorientasi pada foto lapangan.
- CTA booking mudah ditemukan.
- Status booking dan pembayaran memiliki label yang konsisten.
- Kalender mudah dibaca.
- Form checkout menampilkan rincian harga secara transparan.
- Tampilkan loading, empty state, error state, dan success state.
- Jangan menampilkan informasi pribadi pelanggan lain pada kalender
  publik.
- Gunakan komponen reusable dan design tokens Tailwind.
10. Struktur Folder yang Disarankan
Struktur berikut adalah rancangan konseptual. Sesuaikan dengan skeleton
resmi Laravel Rust yang digunakan; jangan memaksakan struktur Laravel
PHP jika konvensi Rust berbeda.
padel-court/
├── src/
│   ├── main.rs
│   ├── routes/
│   │   ├── web.rs
│   │   ├── auth.rs
│   │   ├── booking.rs
│   │   ├── court.rs
│   │   ├── payment.rs
│   │   └── admin.rs
│   ├── handlers/
│   │   ├── auth/
│   │   ├── booking/
│   │   ├── court/
│   │   ├── payment/
│   │   └── admin/
│   ├── models/
│   ├── services/
│   │   ├── booking_service.rs
│   │   ├── availability_service.rs
│   │   ├── pricing_service.rs
│   │   └── payment_service.rs
│   ├── middleware/
│   ├── jobs/
│   └── policies/
├── resources/
│   └── js/
│       ├── components/
│       ├── layouts/
│       ├── pages/
│       │   ├── Auth/
│       │   ├── Customer/
│       │   └── Admin/
│       ├── hooks/
│       ├── lib/
│       └── types/
├── database/
│   ├── migrations/
│   └── seeders/
├── public/
├── tests/
├── .env.example
├── Cargo.toml
├── package.json
└── README.md
11. Business Logic Prioritas
11.1 Availability Check
Input: - court_id - start_at - end_at

Proses: 1. Validasi court aktif. 2. Validasi jam operasional. 3.
Validasi durasi dan interval slot. 4. Periksa court closure/maintenance.
5. Cari booking aktif yang waktunya overlap. 6. Cari reservation hold
yang belum kedaluwarsa. 7. Kembalikan status available atau unavailable.
11.2 Create Booking
Proses harus berjalan di backend: 1. Validasi user dan input. 2. Mulai
database transaction. 3. Ambil lock yang sesuai untuk court/periode. 4.
Periksa ulang availability di dalam transaction. 5. Hitung harga
berdasarkan pricing rules. 6. Hitung DP berdasarkan konfigurasi. 7. Buat
booking dengan status pending_payment. 8. Buat expiration time untuk
hold. 9. Commit transaction. 10. Buat payment request melalui gateway.
11. Simpan referensi transaksi dan payment URL. 12. Kembalikan instruksi
pembayaran ke frontend.

Jika pembuatan payment request gagal, jangan meninggalkan hold tanpa
mekanisme pemulihan. Terapkan retry yang aman atau batalkan hold secara
terkontrol.
11.3 Payment Webhook
1. Terima request webhook.
2. Verifikasi signature.
3. Validasi provider event ID.
4. Cek apakah event sudah pernah diproses.
5. Ambil payment dan booking terkait.
6. Validasi nominal dan referensi transaksi.
7. Mulai database transaction.
8. Update payment status.
9. Update booking status jika seluruh syarat terpenuhi.
10. Simpan event sebagai processed.
11. Commit transaction.
12. Kirim notifikasi melalui queue.
11.4 Cancellation
- Periksa siapa yang meminta pembatalan.
- Periksa status booking.
- Periksa batas waktu pembatalan.
- Hitung konsekuensi biaya berdasarkan policy.
- Catat alasan dan aktor pembatalan.
- Proses refund jika memang berlaku.
- Jangan mengubah transaksi menjadi refunded sebelum refund
  benar-benar terkonfirmasi.
12. Security Requirements
- Password disimpan menggunakan password hashing yang aman.
- Terapkan validasi input di backend.
- Terapkan authorization berdasarkan role dan ownership.
- Proteksi CSRF untuk alur session-based yang relevan.
- Batasi percobaan login dan endpoint sensitif.
- Validasi file upload, ukuran, MIME type, dan ekstensi.
- Simpan file upload di storage yang tidak mengeksekusi file.
- Gunakan HTTPS pada production.
- Jangan commit .env atau secret ke Git.
- Jangan tampilkan stack trace dan secret pada production.
- Verifikasi webhook payment gateway.
- Terapkan idempotency untuk transaksi.
- Catat audit log untuk perubahan booking, harga, role, dan
  pembayaran.
- Lakukan backup database secara berkala.
- Terapkan prinsip least privilege pada akun database dan admin.
- Jangan mempercayai nominal, status, atau ownership yang dikirim
  frontend.
13. Non-Functional Requirements
  Area                                Requirement
  Performance                         Halaman booking dan availability
harus responsif pada penggunaan
normal

  Reliability                         Tidak boleh ada double booking
untuk slot yang sama

  Security                            Data pribadi dan transaksi harus
dilindungi

  Scalability                         Struktur mendukung penambahan court
dan venue

  Maintainability                     Business logic terpisah dan mudah
diuji

  Usability                           Alur booking mudah dipahami
pengguna baru

  Auditability                        Perubahan status dan pembayaran
dapat ditelusuri

  Responsive                          Mendukung desktop dan mobile
browser
Time handling                       Konsisten dengan zona waktu venue
14. Testing Plan
14.1 Unit Tests
- Perhitungan total harga.
- Perhitungan DP.
- Perhitungan sisa pembayaran.
- Validasi durasi.
- Validasi jam operasional.
- Deteksi overlap.
- Aturan pembatalan.
14.2 Integration Tests
- Registrasi dan login.
- Membuat booking.
- Reservation hold.
- Membuat payment request.
- Webhook pembayaran berhasil.
- Webhook pembayaran gagal.
- Webhook duplikat.
- Booking expired.
- Pembatalan dan refund.
- Authorization admin/staff/customer.
14.3 Concurrency Tests
Uji dua atau lebih request yang mencoba memesan court dan waktu yang
sama secara bersamaan.

Kriteria: - Maksimal satu booking aktif yang berhasil menguasai slot. -
Request lain menerima respons slot tidak tersedia. - Tidak ada data
booking atau payment setengah jadi. - Hold kedaluwarsa dapat dilepas
dengan aman.
14.4 Acceptance Criteria MVP
MVP dapat dianggap siap diuji pengguna jika: - Pelanggan dapat
registrasi dan login. - Pelanggan dapat melihat court dan harga. -
Pelanggan dapat melihat slot tersedia. - Pelanggan dapat membuat
booking. - Sistem menghitung DP secara benar. - Pembayaran dapat
diproses melalui sandbox gateway. - Webhook valid memperbarui status
secara benar. - Booking yang tidak dibayar akan expired. - Double
booking dicegah di backend. - Admin dapat mengelola court, harga,
jadwal, dan booking. - Pelanggan dapat melihat riwayat booking. -
Laporan membedakan nilai booking dan uang yang benar-benar diterima.
15. Tahapan Pengembangan
Phase 1 --- Foundation
- Setup Laravel Rust.
- Setup React, TypeScript, Tailwind, dan Inertia.
- Setup MySQL.
- Setup autentikasi.
- Setup role dan authorization.
- Setup layout customer dan admin.
Phase 2 --- Venue & Court
- CRUD venue.
- CRUD court.
- Upload foto.
- Fasilitas.
- Jam operasional.
- Maintenance dan closure.
- Pricing rules.
Phase 3 --- Booking Engine
- Availability calendar.
- Slot selection.
- Duration validation.
- Price calculation.
- Reservation hold.
- Double-booking protection.
- Booking history.
Phase 4 --- Payment
- Payment provider adapter.
- DP calculation.
- Payment request.
- Webhook verification.
- Idempotency.
- Payment status.
- Expiration and reconciliation.
Phase 5 --- Admin & Reports
- Dashboard.
- Booking management.
- Calendar management.
- Payment monitoring.
- Customer management.
- Revenue and booking reports.
Phase 6 --- Quality & Deployment
- Unit and integration tests.
- Concurrency tests.
- Security review.
- Production environment.
- HTTPS and domain.
- Database backup.
- Monitoring and logging.
- UAT dan perbaikan.
16. Environment Configuration
Contoh variabel environment konseptual. Nama variabel aktual harus
mengikuti dokumentasi dan skeleton Laravel Rust yang dipakai.
APP_ENV=local
APP_URL=http://localhost:8000
APP_KEY=

DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=padel_court
DB_USERNAME=postgres
DB_PASSWORD=

PAYMENT_GATEWAY=
PAYMENT_PUBLIC_KEY=
PAYMENT_SECRET_KEY=
PAYMENT_WEBHOOK_SECRET=

BOOKING_HOLD_MINUTES=10
BOOKING_DP_PERCENTAGE=30

APP_TIMEZONE=Asia/Jakarta
Jangan memasukkan credential asli ke file Markdown, repository,
screenshot, atau frontend. Gunakan .env.example hanya untuk nama
variabel dan contoh non-rahasia.
17. Keputusan Produk yang Harus Dikonfirmasi Sebelum Production
Dokumen ini menggunakan asumsi MVP. Hal-hal berikut harus dikonfirmasi
dengan pemilik venue sebelum sistem dipakai untuk transaksi sungguhan:
1. Venue: satu lokasi atau beberapa lokasi?
2. Court: berapa jumlah lapangan dan apakah tiap court memiliki
   harga berbeda?
3. Durasi: pilihan durasi 60, 90, atau 120 menit? Apakah dapat
   dikonfigurasi?
4. Slot: interval booking 30 atau 60 menit?
5. DP: persentase atau nominal tetap? Apakah berbeda pada jam
   ramai?
6. Batas pembayaran: berapa menit pelanggan diberi waktu untuk
   membayar DP?
7. Pelunasan: dibayar online sebelum bermain atau langsung di
   venue?
8. Pembatalan: kapan pelanggan boleh membatalkan dan bagaimana
   aturan refund?
9. Reschedule: apakah booking dapat dijadwalkan ulang?
10. Payment gateway: provider apa yang akan digunakan dan metode
    pembayaran apa yang diperlukan?
11. Notifikasi: email saja atau juga WhatsApp/SMS?
12. Operasional: apakah admin perlu menyetujui booking secara
    manual?
13. Pajak/biaya: apakah harga sudah termasuk pajak atau biaya
    layanan?
Nilai default yang digunakan untuk pengembangan harus disimpan sebagai
konfigurasi, bukan ditanam permanen di kode.
18. Definition of Done
Sebuah fitur dianggap selesai jika: - Business rule terdokumentasi. -
Validasi backend tersedia. - Authorization tersedia. - UI memiliki
loading, empty, success, dan error state. - Database migration dan
relasi sudah benar. - Unit/integration test yang relevan lulus. - Tidak
ada secret yang terekspos. - Error dapat ditelusuri melalui logging. -
Perubahan tidak merusak alur booking dan pembayaran lain. - Fitur sudah
diuji pada desktop dan mobile browser.
19. Kesimpulan
PadelCourt dibangun sebagai aplikasi booking lapangan padel dengan fokus
pada akurasi jadwal, pencegahan double booking, pembayaran DP, dan
kemudahan pengelolaan operasional.

Arsitektur yang dipilih adalah Laravel Rust sebagai backend dan
application framework, React + TypeScript sebagai frontend, Inertia
sebagai penghubung, Tailwind CSS sebagai styling, dan MySQL sebagai
database.

Prioritas implementasi bukan sekadar membuat halaman booking, melainkan
memastikan proses reservasi dan pembayaran konsisten meskipun terjadi
request bersamaan, webhook berulang, pembayaran terlambat, atau
pembatalan.

Prinsip utama: jadwal yang terlihat tersedia harus benar-benar dapat
dipesan, pembayaran yang dinyatakan berhasil harus terverifikasi, dan
setiap perubahan transaksi harus dapat ditelusuri.