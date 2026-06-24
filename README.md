# 🔐 Auth API — Express.js + MySQL + JWT

API autentikasi lengkap dengan Express.js, MySQL, bcrypt, dan JWT.

## 📁 Struktur Folder

```
auth-api/
├── config/
│   └── database.js         # Konfigurasi koneksi MySQL
├── controllers/
│   └── authController.js   # Logic register, login, profile
├── database/
│   └── migration.sql       # SQL untuk membuat tabel
├── middleware/
│   └── authMiddleware.js   # Verifikasi token JWT + cek role
├── models/
│   └── userModel.js        # Query ke tabel users
├── routes/
│   └── authRoutes.js       # Definisi endpoint
├── .env                    # Konfigurasi environment
├── .env.example            # Contoh konfigurasi
├── package.json
└── server.js               # Entry point
```

## ⚙️ Instalasi

```bash
# 1. Install dependencies
npm install

# 2. Salin file env
cp .env.example .env

# 3. Isi konfigurasi di .env (DB_USER, DB_PASSWORD, JWT_SECRET)

# 4. Jalankan SQL migration
mysql -u root -p < database/migration.sql

# 5. Jalankan server
npm run dev   # development (nodemon)
npm start     # production
```

## 🌐 Endpoint

### POST `/api/register`
Daftar akun baru.

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "rahasia123",
  "role": "user"   // opsional: "user" atau "admin"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registrasi berhasil!",
  "data": { "id": 1, "name": "John Doe", "email": "...", "role": "user" }
}
```

---

### POST `/api/login`
Login dan dapatkan JWT token.

**Body:**
```json
{
  "email": "john@example.com",
  "password": "rahasia123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login berhasil!",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": { "id": 1, "name": "John Doe", "email": "...", "role": "user" }
  }
}
```

---

### GET `/api/profile`
Lihat profil user yang sedang login. **Butuh token!**

**Header:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Data profil berhasil diambil.",
  "data": { "id": 1, "name": "John Doe", "email": "...", "role": "user", "created_at": "..." }
}
```

## 👥 Role User

| Role    | Deskripsi              |
|---------|------------------------|
| `user`  | User biasa (default)   |
| `admin` | Administrator          |

## 🔒 Keamanan

- Password di-hash dengan **bcrypt** (salt rounds: 10)
- Autentikasi menggunakan **JWT** (JSON Web Token)
- Token dikirim via header `Authorization: Bearer <token>`
- Token expired sesuai `JWT_EXPIRES_IN` di `.env` (default: 24h)
