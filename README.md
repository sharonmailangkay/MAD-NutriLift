# Nutrilift - Project & AI Agent Instructions

Haloo! File `README.md` ini secara khusus dirancang untuk dibaca oleh **AI Agent** yang akan melanjutkan atau membangun fitur ke dalam Proyek Nutrilift.

---

## 📌 Sekilas Proyek (Project Overview)
**Nutrilift** adalah aplikasi seluler yang dibangun menggunakan kerangka kerja (framework) **Expo (React Native)**. Aplikasi ini memungkinkan pengguna untuk menemukan keseimbangan sehat dengan melacak makanan masuk (*Calorie Intake*) serta kalori yang terbakar dari kegiatan olahraga berat berlandas GPS (*Calorie Out / Burn*).

Seluruh infrastruktur database (Backend) dibangun menggunakan **Convex**, sehingga pengambilan dan pengelolaan datanya bersifat instan (mutasi lokal yang *real-time*).

## 🧰 Tech Stack
- Frontend: React Native (Expo v54+)
- Routing/Navigasi: `expo-router`
- Integrasi Peta: `expo-location` (Pencatat GPS dinamis) & `react-native-maps` (Tampilan bentang alam Polyline rute).
- Backend NoSQL Serverless: **Convex** (Dijalankan dengan perintah `npx convex dev`).
- Autentikasi Dasar: `AsyncStorage` menyimpan properti `userId`.

---

## 🗄️ Susunan Database Convex (Schema)
Silakan merujuk pada `convex/schema.ts` untuk struktur relasional penuh. Entri utama yang ada di sistem ini meliputi:
1. `users` (Menyimpan identitas pengguna).
2. `foodDictionary` (Ensiklopedia ribuan makanan beserta nutrisi detail).
3. `foodLogs` (Riwayat makanan masuk harian per-user).
4. `activities` (Riwayat pembakaran kalori dari lari/olahraga yang berisi `duration`, `caloriesBurned`, referensi tabel `location`, serta array dari jejak koordinat titik `routeCoords` untuk menggambar ulang rute pada peta).
5. `reminders` (Jam digital alarm pemberitahuan pengguna).

---

## 🤖 MISI UTAMA AI BERIKUTNYA: Membangun Fitur "Tanya AI" (NutriKuy AI)
Tugas utama / fokus pengembangan yang diminta oleh pengembang adalah merealisasikan fitur asisten cerdas in-app.

Di dalam halaman Dashboard utama (`app/(tabs)/index.tsx`), terdapat sebuah tombol mati:
```typescript
{ title: 'Tanya AI', icon: 'psychology', lib: 'MaterialIcons', route: null }
```
Tombol ini jika diklik pada hari ini hanya menampilkan *Popup Dummy*: *"NutriKuy AI sedang meramu rekomendasi..."*.

### Panduan Implementasi (Agent Instructions!):
Sebagai AI Agent, jika Anda diminta untuk "mengurus fitur Tanya AI", inilah rencana kerja (Blueprint) Anda:
1. **Perbarui Tab:** Masuk ke `app/(tabs)/index.tsx` dan ubah `route: null` pada tombol "Tanya AI" menjadi `route: '/tanya-ai'`.
2. **Buat Layar Chat:** Bikin file baru di `app/tanya-ai.tsx`. Desain antarmuka pesannya hingga menyerupai ChatGPT / Whatsapp (Input box, Chat Bubbles, warna mengikuti tema hijau aplikasi `= #10B981` dan `#064E3B`).
3. **Persiapkan Convex Action:** Berhubung panggilan ke API AI Eksternal (seperti OpenAI, Gemini, Claude, dsbg) membutuhkan perlindungan API Keys dan penanganan berlarut, buatlah fungsi di kerangka Convex khusus berjenis **`action`** (ingat: gunakan *actions* `import { action } from "./_generated/server"`, bukan *mutations/query*).
4. **Berikan AI Konteks Nutrisi Pengguna (Retrieval-Augmented):** Tarik koleksi kalori hari ini dari memori database Convex, lalu pasangkan statik tersebut berdampingan dengan dorongan sistem bawaan prompt AI-nya.
   - Contoh hasil keluaran AI-nya nanti: *"Halo Tuan! Saya lihat Anda baru lari membakar 200 Kalori, tapi kenapa sarapannya nyaris 900 Kalori? Harus kurangi itu ya!"*

---

## 🎨 Tip Desain Estetika (Styling)
Aplikasi ini dituntut untuk memiliki cita rasa yang cemerlang dan mewah.
- Jangan pernah sekadar memakai `backgroundColor: 'red' / 'blue'`.
- Jadikan komponen berwarna degradasi menggunakan komponen `<LinearGradient colors={['#065F46', '#064E3B']} />` bawaan perpustakaan Expo.
- Lengkapi ujung-ujung bersudut tegak dengan `borderRadius: 20` keatas.

---

*_End of README. Semangat menulis kode!_*
