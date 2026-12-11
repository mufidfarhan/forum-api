# Forum API
**Forum API** adalah sebuah proyek backend yang dibangun menggunakan JavaScript, dirancang untuk menyediakan layanan API bagi aplikasi forum diskusi. Proyek ini mengikuti struktur modular dan dilengkapi dengan pengujian untuk memastikan keandalan dan skalabilitasnya.

## Fitur
- CRUD Threads: Membuat, membaca, memperbarui, dan menghapus thread diskusi.
- Komentar: Menambahkan dan mengelola komentar pada thread.
- Autentikasi: Sistem login dan registrasi pengguna.
- Pengujian: Tersedia pengujian untuk memastikan fungsi-fungsi berjalan dengan baik.

## Struktur Proyek
```
forum-api/
├── .github/workflows/ # CI (GitHub Actions)
├── migrations/        # Skrip migrasi database (node-pg-migrate)
├── src/               # Kode sumber utama (clean architecture)
│   ├── Applications/  # Use case dan antarmuka keamanan
│   ├── Commons/       # Konfigurasi dan exception
│   ├── Domains/       # Entitas dan antarmuka repository
│   ├── Infrastructures/ # Server Hapi, database, repository, keamanan
│   └── Interfaces/    # Handler dan rute HTTP
├── tests/             # Helper tabel untuk pengujian dengan Jest
├── .editorconfig      # Konfigurasi editor
├── .env               # Variabel lingkungan untuk pengembangan (tidak di-commit)
├── .eslintrc.js       # Konfigurasi ESLint
├── .gitignore         # File dan folder yang diabaikan Git
├── .test.env          # Variabel lingkungan untuk pengujian
├── package.json       # Konfigurasi npm dan dependensi
├── render.yaml        # Blueprint deploy ke Render
└── README.md          # Dokumentasi proyek
```
## Instalasi
1. Kloning Repository
    ```
    git clone https://github.com/mufidfarhan/forum-api.git
    cd forum-api
    ```

2. Instalasi Dependensi

    ```
    npm install
    ```
    
3. Konfigurasi Lingkungan\
Buat file .env di direktori root dengan contoh konfigurasi berikut:
    ```
    # Server
    HOST=localhost
    PORT=5000
    NODE_ENV=development
    
    # PostgreSQL
    PGHOST=localhost
    PGUSER=your_user
    PGDATABASE=forumapi
    PGPASSWORD=your_password
    PGPORT=5432
    
    # PostgreSQL untuk pengujian
    PGHOST_TEST=localhost
    PGUSER_TEST=your_user
    PGDATABASE_TEST=forumapi_test
    PGPASSWORD_TEST=your_password
    PGPORT_TEST=5432
    
    # JWT
    ACCESS_TOKEN_KEY=your_access_token_key
    REFRESH_TOKEN_KEY=your_refresh_token_key
    ACCESS_TOKEN_AGE=3600

    # CORS (origin frontend, pisahkan dengan koma jika lebih dari satu)
    CORS_ORIGIN=http://localhost:5173
    ```

4. Migrasi Database
    ```
    npm run migrate up
    ```

## Menjalankan Server
- Untuk menjalankan server:
    ```
    npm start
    ```
- Untuk pengembangan dengan hot reload:
    ```
    npm run start:dev
    ```

## Pengujian
Proyek ini menggunakan Jest untuk pengujian. Untuk menjalankan pengujian:
```
npm run test
```
Pastikan database pengujian telah dikonfigurasi dengan benar di file .env dan .test.env.

## Deployment
Backend dideploy ke [Render](https://render.com), database di [Neon](https://neon.tech) (PostgreSQL), dan frontend terpisah di Vercel yang memanggil API ini dari browser. Semuanya bisa memakai paket gratis.

### Variabel lingkungan
| Variabel | Wajib | Keterangan |
|----------|-------|------------|
| `PGHOST` | Ya | Host Neon, contoh `ep-xxxx.ap-southeast-1.aws.neon.tech`. Pakai host langsung, bukan host dengan akhiran `-pooler`, karena migrasi memakai advisory lock |
| `PGPORT` | Tidak | Default `5432` |
| `PGUSER` | Ya | Nama pengguna database |
| `PGPASSWORD` | Ya | Kata sandi database |
| `PGDATABASE` | Ya | Nama database, contoh `neondb` |
| `PGSSLMODE` | Ya untuk Neon | Isi `require`. Dibaca otomatis oleh `pg` dan `node-pg-migrate`, tanpa perubahan kode |
| `ACCESS_TOKEN_KEY` | Ya | Kunci rahasia access token |
| `REFRESH_TOKEN_KEY` | Ya | Kunci rahasia refresh token |
| `ACCESS_TOKEN_AGE` | Ya | Masa berlaku access token dalam detik, contoh `3600` |
| `HOST` | Tidak | Tidak dibaca aplikasi. Alamat server ditentukan `NODE_ENV`: `0.0.0.0` jika `production`, selain itu `localhost` |
| `PORT` | Ya | Port server. Render mengisinya otomatis |
| `NODE_ENV` | Ya | Isi `production` agar server mendengarkan di `0.0.0.0` |
| `CORS_ORIGIN` | Disarankan | Origin frontend yang boleh memanggil API dari browser |

Aturan `CORS_ORIGIN`:
- Beberapa origin dipisah koma, contoh `http://localhost:5173,https://forum-app.vercel.app`. Spasi dan garis miring di akhir diabaikan.
- Tulis origin lengkap dengan skema, tanpa path.
- Jika kosong atau tidak diisi, CORS dimatikan. Request dari browser di domain lain akan diblokir browser, sedangkan request dari server atau `curl` tidak terpengaruh.
- Isi `*` hanya untuk mengizinkan semua origin.
- Yang diizinkan: metode `GET`, `POST`, `PUT`, `DELETE`, serta header `Authorization` dan `Content-Type`. Cookie tidak dipakai, token dikirim lewat JSON dan header.

### 1. Siapkan database di Neon
1. Buat akun dan project baru di Neon.
2. Buka halaman **Connect**, matikan opsi **Connection pooling**, lalu salin host, pengguna, kata sandi, dan nama database.
3. Neon mewajibkan SSL, jadi `PGSSLMODE=require` harus diisi di Render.
4. Compute Neon di paket gratis tidur setelah sekitar 5 menit tanpa aktivitas. Query pertama setelahnya sedikit lebih lambat.

### 2. Deploy ke Render
Dengan blueprint (disarankan):
1. Dorong repository ini ke GitHub.
2. Di Render pilih **New > Blueprint**, lalu pilih repository ini. Render membaca `render.yaml`.
3. Isi variabel yang diminta: `PGHOST`, `PGUSER`, `PGPASSWORD`, `PGDATABASE`, dan `CORS_ORIGIN`. `ACCESS_TOKEN_KEY` dan `REFRESH_TOKEN_KEY` dibuat otomatis.

Tanpa blueprint (manual): buat **Web Service** dari repository GitHub dengan pengaturan berikut, lalu isi variabel lingkungan pada tabel di atas.

| Pengaturan | Nilai |
|------------|-------|
| Runtime | Node |
| Build Command | `npm install` |
| Start Command | `npm run migrate up && npm start` |
| Health Check Path | `/` |
| Instance Type | Free |

Migrasi database berjalan setiap kali service dimulai, lewat start command. Migrasi yang sudah dijalankan dilewati.

Setiap push ke branch `main` men-deploy ulang service secara otomatis. Tes dijalankan oleh GitHub Actions (`.github/workflows/ci.yml`) pada pull request ke `main`.

### 3. Sambungkan frontend
Setelah frontend di Vercel mendapat URL, isi `CORS_ORIGIN` di Render dengan URL tersebut (contoh `https://forum-app.vercel.app`). Render akan memulai ulang service.

### Cold start di paket gratis Render
Render menidurkan service gratis setelah sekitar 15 menit tanpa request. Request pertama sesudahnya butuh sekitar 30 sampai 60 detik karena service dimulai ulang, termasuk menjalankan migrasi. Frontend sebaiknya menampilkan pesan "menghubungkan ke server" selama menunggu.