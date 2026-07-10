# Ava Reminder

Ava Reminder adalah bot WhatsApp yang membantu pengguna membuat **pengingat otomatis (automatic reminder)** melalui chat WhatsApp.

Pengguna cukup mengirimkan perintah ke bot, kemudian bot akan mengirimkan pesan pengingat secara otomatis sesuai jadwal yang telah ditentukan.

---

## ✨ Fitur

- ⏰ Reminder harian
- 📅 Reminder mingguan berdasarkan hari
- 📌 Reminder satu kali (One Time Reminder)
- 📨 Mengirim pesan otomatis ke nomor WhatsApp
- 📋 Melihat daftar reminder
- ❌ Menghapus reminder
- 🔔 Mengaktifkan atau menonaktifkan reminder
- ⚙️ Mengubah jam reminder
- ✏️ Mengubah isi pesan reminder

---

## 🏗️ Tech Stack

- Node.js
- WhatsApp Web.js
- Node Cron

---

## 🚀 Instalasi

### Clone Repository

Install dependency

```bash
npm install
```

---

## ▶️ Menjalankan Aplikasi

Development

```bash
npm run start:dev
```

Production

```bash
npm run build
npm run start
```

---

## 📱 Cara Penggunaan

Semua pengaturan reminder dilakukan melalui chat WhatsApp.

### Melihat bantuan

```
/reminder help
```

---

### Mengaktifkan reminder

```
/reminder on
```

---

### Menonaktifkan reminder

```
/reminder off
```

---

### Mengatur jam reminder

```
/reminder set 08:00
```

Bot akan mengirimkan reminder setiap pukul **08:00**.

---

### Mengatur hari reminder

```
/reminder days Senin,Rabu,Jumat
```

atau

```
/reminder days Monday,Wednesday,Friday
```

Reminder hanya akan dikirim pada hari yang dipilih.

---

### Reminder satu kali

Format

```
/reminder once DD/MM/YYYY HH:MM Pesan
```

Contoh

```
/reminder once 25/12/2026 09:00 Meeting dengan client
```

---

### Mengubah isi pesan

```
/reminder message Jangan lupa minum air putih 💧
```

---

### Melihat daftar reminder

```
/reminder list
```

Contoh

```
1. Setiap hari - 08:00
2. Senin, Rabu - 20:00
3. 25/12/2026 09:00
```

---

### Menghapus reminder

```
/reminder delete 2
```

Reminder nomor **2** akan dihapus.

---

## 📚 Daftar Perintah

| Perintah | Keterangan |
|----------|------------|
| `/reminder on` | Mengaktifkan reminder |
| `/reminder off` | Menonaktifkan reminder |
| `/reminder set HH:MM` | Mengatur jam reminder |
| `/reminder days Hari1,Hari2` | Mengatur hari reminder |
| `/reminder once DD/MM/YYYY HH:MM Pesan` | Membuat reminder satu kali |
| `/reminder message [isi pesan]` | Mengubah isi pesan reminder |
| `/reminder list` | Menampilkan semua reminder |
| `/reminder delete [nomor]` | Menghapus reminder |
| `/reminder help` | Menampilkan bantuan |

---

## 💬 Contoh Bantuan Bot

Bot akan menampilkan pesan berikut ketika pengguna mengetik:

```
/reminder help
```

```
📚 Perintah yang tersedia:

- /reminder on | off
- /reminder set HH:MM
- /reminder days Hari1,Hari2,Hari3
- /reminder once DD/MM/YYYY HH:MM Pesan
- /reminder message [isi pesan]
- /reminder list
- /reminder delete [nomor]
- /reminder help
```

---

## 🔄 Alur Kerja

```
Pengguna
     │
     ▼
 WhatsApp
     │
     ▼
 Ava Reminder Bot
     │
     ▼
 Database
     │
     ▼
 Scheduler (Cron)
     │
     ▼
 Mengirim Pesan WhatsApp
```

---

---

## 🤝 Contributing

Kontribusi dalam bentuk Issue maupun Pull Request sangat diterima untuk pengembangan Ava Reminder.
