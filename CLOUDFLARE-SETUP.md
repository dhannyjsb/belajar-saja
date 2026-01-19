# Panduan Setup Cloudflare Tunnel

## 📋 Langkah-langkah Setup

### 1. Buat Akun Cloudflare (Gratis)

Daftar di https://dash.cloudflare.com jika belum punya akun.

### 2. Buat Tunnel di Cloudflare Zero Trust

1. Login ke https://one.dash.cloudflare.com/
2. Pilih menu **Networks** > **Tunnels**
3. Klik **Create a tunnel**
4. Pilih **Cloudflared** sebagai connector
5. Beri nama tunnel, misalnya: `sistem-nilai-siswa`
6. Klik **Save tunnel**

### 3. Dapatkan Token

Setelah tunnel dibuat, Anda akan melihat perintah instalasi.
Copy bagian token setelah `--token`:

```
cloudflared service install <TOKEN_ANDA_DISINI>
```

### 4. Simpan Token ke .env

Edit file `.env` dan ganti `your_tunnel_token_here` dengan token Anda:

```env
CLOUDFLARE_TUNNEL_TOKEN=eyJhIjoixxxxxxxxx...
```

### 5. Konfigurasi Public Hostname di Cloudflare

1. Di halaman tunnel, klik **Configure**
2. Pilih tab **Public Hostname**
3. Klik **Add a public hostname**
4. Isi konfigurasi:
   - **Subdomain**: `nilai` (atau sesuai keinginan)
   - **Domain**: Pilih domain Anda
   - **Service Type**: `HTTP`
   - **URL**: `daftar-nilai-app:3000`
5. Klik **Save hostname**

### 6. Jalankan Docker

```bash
# Build dan jalankan
docker-compose up -d

# Lihat logs
docker-compose logs -f

# Lihat status
docker-compose ps
```

### 7. Akses Aplikasi

Setelah running, aplikasi bisa diakses melalui:

- **Lokal**: http://localhost:3000
- **Online**: https://nilai.yourdomain.com (sesuai konfigurasi)

---

## 🔧 Perintah Docker Berguna

```bash
# Start semua services
docker-compose up -d

# Stop semua services
docker-compose down

# Restart services
docker-compose restart

# Lihat logs aplikasi
docker-compose logs -f daftar-nilai-app

# Lihat logs cloudflared
docker-compose logs -f cloudflared

# Rebuild setelah perubahan kode
docker-compose up -d --build
```

---

## ⚠️ Troubleshooting

### Tunnel tidak terhubung

- Pastikan token sudah benar di file `.env`
- Cek logs: `docker-compose logs cloudflared`

### Aplikasi tidak bisa diakses

- Pastikan public hostname sudah dikonfigurasi dengan URL: `daftar-nilai-app:3000`
- Cek apakah container berjalan: `docker-compose ps`

### Reset semua

```bash
docker-compose down -v
docker-compose up -d --build
```

---

## 🔒 Keamanan

1. **Jangan commit file `.env`** - sudah ada di `.gitignore`
2. **Gunakan Access Policies** di Cloudflare Zero Trust untuk membatasi akses
3. **Aktifkan 2FA** di akun Cloudflare Anda

---

## 📚 Referensi

- [Cloudflare Tunnel Documentation](https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
