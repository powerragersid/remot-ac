# Panduan Build APK RemotAC (Android + IR Blaster)

Proyek ini sudah disiapkan dengan **Capacitor** (`capacitor.config.ts`) dan **plugin native Android `ConsumerIrManager`** (`android-native/IrBlasterPlugin.java`) sehingga siap dikemas menjadi file **`.apk`** yang bisa mengakses pemancar inframerah (IR Blaster) HP Android.

## Apa yang Sudah Disiapkan?
- `capacitor.config.ts` — Konfigurasi APK (`appId: com.remotac.app`, `appName: RemotAC`, `webDir: dist`).
- `src/utils/irHardware.ts` — Konverter sinyal IR ke pola pulsa mikrodetik (`38000 Hz`) + jembatan otomatis ke `ConsumerIrManager` Android.
- `android-native/IrBlasterPlugin.java` — Plugin native Capacitor untuk mengecek sensor IR (`hasIrEmitter`) dan memancarkan sinyal (`transmit`).
- `android-native/MainActivity.java` — Mendaftarkan `IrBlasterPlugin` saat aplikasi dibuka.
- `android-native/AndroidManifest.xml` — Izin wajib `android.permission.TRANSMIT_IR` dan fitur opsional `android.hardware.consumerir`.
- `.github/workflows/build-apk.yml` — Workflow otomatis untuk membangun APK di GitHub Actions tanpa perlu menginstal Android Studio.

---

## Opsi A: Build APK Otomatis di GitHub Actions (Paling Mudah)
1. Push / simpan proyek ini ke repositori GitHub Anda (branch `main`).
2. Buka tab **Actions** pada repositori GitHub.
3. Pilih workflow **Build Android APK (RemotAC)** lalu jalankan **Run workflow** (atau otomatis berjalan saat push ke `main`).
4. Setelah selesai, unduh artifact **`RemotAC-debug-apk`** yang berisi file `app-debug.apk`.
5. Pasang `app-debug.apk` di HP Android Anda (aktifkan izin *Install from unknown sources* jika diminta).

---

## Opsi B: Build APK Lokal dengan Android Studio
Pastikan Anda sudah menginstal **Node.js 20+**, **Java 17**, dan **Android Studio** di komputer:

```bash
# 1. Install dependensi dan build web
npm install
npm run build

# 2. Buat folder proyek Android via Capacitor
npx cap add android

# 3. Salin plugin native IR Blaster & manifest izin TRANSMIT_IR
mkdir -p android/app/src/main/java/com/remotac/app
cp android-native/IrBlasterPlugin.java android/app/src/main/java/com/remotac/app/IrBlasterPlugin.java
cp android-native/MainActivity.java android/app/src/main/java/com/remotac/app/MainActivity.java
cp android-native/AndroidManifest.xml android/app/src/main/AndroidManifest.xml

# 4. Sinkronkan file web ke proyek Android
npx cap sync android

# 5. Buka di Android Studio untuk build APK
npx cap open android
```

Di Android Studio: pilih menu **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

---

## Catatan Penting Saat Menguji ke AC Asli
- Aplikasi akan otomatis mendeteksi apakah HP memiliki sensor IR:
  - Jika **ada IR Blaster**, status pada panel **Sinyal IR Terakhir** berubah menjadi **IR Blaster Android Siap**, dan setiap tombol remot akan memanggil `ConsumerIrManager.transmit()`.
  - Jika **tidak ada IR Blaster** (atau dibuka di browser), aplikasi tetap berjalan aman dalam **Mode Simulasi**.
- Pola pulsa mikrodetik bawaan (`encodeRawIrPattern`) mengikuti struktur standar protokol HVAC 38 kHz untuk jembatan dan pengujian hardware. Untuk mengontrol tiap tipe AC fisik secara akurat (Daikin, Changhong, Sharp, LG, Panasonic, dll.), sesuaikan tabel byte/timing pulsa asli pada `src/utils/irProtocol.ts` dan `src/utils/irHardware.ts` dengan hasil tangkapan IR receiver (seperti IRremoteESP8266 / Flipper Zero) dari remot fisik Anda.
