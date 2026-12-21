# Panduan Kotlin Asli (Jetpack Compose) di Android Studio

Folder `kotlin-compose/` berisi konversi penuh aplikasi **RemotAC** ke **Kotlin asli (Jetpack Compose + Material 3)** dengan pemanggil perangkat keras pemancar inframerah asli **`ConsumerIrManager`**. Kode ini **tidak membutuhkan library tambahan** di luar template **Empty Activity** bawaan Android Studio.

## Isi Folder
- `kotlin-compose/AcModels.kt` — 10 model remot AC (Daikin, Panasonic, LG, Sharp, Gree, Mitsubishi Heavy, **Changhong CSC-09RDX4**, Samsung WindFree Cassette, Midea Portable, Universal K-1028E), database 15 merek kode universal, logika suhu/mode/daya, encoder HEX, dan pola pulsa mikrodetik.
- `kotlin-compose/IrBlasterHelper.kt` — Pembungkus asli **`ConsumerIrManager`** (`hasIrEmitter()` dan `transmit(raw)`).
- `kotlin-compose/MainActivity.kt` — UI penuh Jetpack Compose (tab **Remot**, **Kode Universal**, **Ruangan**, penyimpanan `SharedPreferences`, bunyi bip `ToneGenerator`, dan tombol salin HEX).
- `kotlin-compose/AndroidManifest.snippet.xml` — Izin `TRANSMIT_IR` untuk ditempel ke `AndroidManifest.xml`.

## Langkah Memasang ke Android Studio
1. Buka Android Studio → **New Project** → pilih **Empty Activity** (Jetpack Compose).
2. Atur **Package name** menjadi `com.remotac.app` (atau jika memakai package lain, ubah baris `package com.remotac.app` di bagian atas ketiga file `.kt` agar sama dengan proyek Anda).
3. Salin ketiga file:
   - `AcModels.kt` → `app/src/main/java/com/remotac/app/AcModels.kt`
   - `IrBlasterHelper.kt` → `app/src/main/java/com/remotac/app/IrBlasterHelper.kt`
   - `MainActivity.kt` → `app/src/main/java/com/remotac/app/MainActivity.kt` (timpa file bawaan)
4. Buka `app/src/main/AndroidManifest.xml`, lalu tambahkan izin dari `AndroidManifest.snippet.xml` di dalam tag `<manifest>`:
   ```xml
   <uses-permission android:name="android.permission.TRANSMIT_IR" />
   <uses-feature android:name="android.hardware.consumerir" android:required="false" />
   ```
5. Tekan **Sync Now**, lalu **Build → Build Bundle(s) / APK(s) → Build APK(s)** atau langsung **Run** ke HP Android ber-IR Blaster.

## Catatan Pengujian
- Di HP yang memiliki **IR Blaster**, status di kartu sinyal otomatis berubah menjadi **IR Blaster Android Terdeteksi** dan tombol remot langsung memanggil `ConsumerIrManager.transmit()`.
- Di emulator atau HP tanpa sensor IR, aplikasi otomatis berjalan aman dalam **Mode Simulasi** tanpa crash.
- Untuk mengontrol tiap unit AC fisik tertentu secara presisi, ganti fungsi `encodeRawIrPattern` di `AcModels.kt` dengan *raw microsecond timings* asli dari hasil tangkapan remot fisik merek AC Anda.
