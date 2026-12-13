# RUN WITH JERRY — Android APK melalui GitHub Actions

Paket ini mengemas aplikasi web RUN WITH JERRY menjadi aplikasi Android menggunakan Capacitor 7.

## Isi aplikasi
- Program latihan lari pemula 8 minggu, checklist, timer, jurnal dan ekspor data.
- GPS menggunakan plugin resmi Capacitor Geolocation pada Android.
- Peta OpenStreetMap melalui Leaflet (memerlukan internet).
- Data latihan tersimpan lokal pada perangkat.

## Upload melalui HP (cara yang lebih mudah)
1. Buat repository GitHub bernama `run-with-jerry` (sudah dilakukan).
2. Unggah file ZIP ini ke halaman utama repository: **Add file → Upload files → pilih `run_with_jerry_capacitor_github.zip` → Commit changes**.
3. Di GitHub, pilih **Add file → Create new file**.
4. Pada nama file, ketik persis `.github/workflows/android-apk.yml`.
5. Buka file `GITHUB_WORKFLOW.txt` di dalam ZIP ini, salin seluruh isinya, lalu tempel ke editor GitHub. Commit changes.
6. Buka tab **Actions**. Pilih **Build RUN WITH JERRY APK** lalu **Run workflow**. Jika workflow berjalan otomatis setelah commit, tunggu saja.
7. Setelah selesai (centang hijau), buka run tersebut, gulir ke **Artifacts**, lalu unduh `run-with-jerry-debug-apk`. Ekstrak ZIP artifact untuk memperoleh `app-debug.apk`.

## Catatan
- Build pertama membuat proyek Android dengan `npx cap add android` di runner GitHub Actions.
- APK debug dapat dipasang untuk pengujian; ini belum APK release bertanda tangan untuk distribusi Play Store.
- Izin lokasi harus diberikan saat diminta. GPS memerlukan lokasi aktif; peta memerlukan internet.
- Rekaman GPS tidak dijamin berlanjut saat aplikasi ditutup atau Android membatasi proses latar belakang. Fitur background tracking/foreground service belum ditambahkan.
- Selalu simpan salinan ekspor jurnal secara berkala.
