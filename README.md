# 🧮 Kalkulator Web

Kalkulator interaktif berbasis web dengan tampilan modern dan fitur riwayat perhitungan.

## ✨ Fitur

- Operasi dasar: tambah, kurang, kali, bagi
- Riwayat perhitungan (klik item untuk isi ulang display)
- Keyboard shortcut penuh
- Responsive — bisa dipakai di HP maupun desktop
- Hindari floating point error (0.1 + 0.2 = 0.3, bukan 0.30000000004)
- Tombol backspace ⌫ untuk hapus digit terakhir

## ⌨️ Keyboard Shortcut

| Tombol           | Fungsi               |
| ---------------- | -------------------- |
| `0–9`            | Input angka          |
| `.`              | Desimal              |
| `+ - * /`        | Operator             |
| `Enter` atau `=` | Hitung               |
| `Backspace`      | Hapus digit terakhir |
| `Escape`         | Reset (AC)           |
| `%`              | Persen               |
| `H`              | Toggle panel riwayat |

## 🗂️ Struktur File

```
kalkulator/
├── index.html   # Struktur HTML + tombol
├── style.css    # Tampilan & tema (edit warna di sini)
├── script.js    # Logika kalkulasi & history
└── README.md
```

## Kustomisasi

Buka `style.css` dan ubah variabel di bagian `:root`:

```css
--bg-btn-op: #ff9f0a; /* warna tombol operator */
--accent: #ff9f0a; /* warna aksen utama */
--radius-btn: 16px; /* sudut tombol */
```

## Cara Pakai

Cukup buka `index.html` di browser. Tidak perlu install apapun.

---

Made by [M. Rafly Maulana](https://github.com/Sirzech1)
