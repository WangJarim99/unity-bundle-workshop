UNITY BUNDLE WORKSHOP 1B - RENDER FREE
======================================

Paket ini disiapkan untuk Render Native Python Web Service.
Tidak perlu memilih Docker dan tidak perlu memasang Python di Android.

CARA DEPLOY:
1. Unduh dan ekstrak ZIP ini di Android.
2. Buat repository GitHub baru khusus kode aplikasi. Jangan unggah AssetBundle game ke repository.
3. Unggah SEMUA isi folder hasil ekstrak ke root repository.
4. Buka https://render.com dan masuk/daftar.
5. Pilih New > Web Service.
6. Hubungkan repository GitHub yang berisi kode ini.
7. Render akan membaca render.yaml. Pastikan plan = Free.
8. Jika pengaturan diminta manual:
   - Runtime: Python
   - Build Command: pip install -r requirements.txt
   - Start Command: uvicorn main:app --host 0.0.0.0 --port $PORT
   - Health Check Path: /api/health
9. Deploy. Setelah selesai, buka URL *.onrender.com.

CATATAN PENTING:
- Ini bukan Docker deployment. Gunakan Native Python runtime.
- Free instance Render memiliki 512 MB RAM dan 0.1 CPU, serta tidur setelah 15 menit tanpa trafik.
- Render memberikan 750 free instance hours per workspace per bulan.
- Filesystem bersifat sementara. File upload dihapus oleh kode setelah parsing, dan file sementara juga hilang ketika service restart/sleep.
- Render dapat me-restart service. Tidak ada penyimpanan permanen untuk upload.
- Batas upload prototype 100 MB bukan jaminan bahwa file sebesar itu dapat diproses pada RAM 512 MB. Untuk uji awal gunakan bundle kecil; file Akagi dan Haruna juga bisa gagal jika proses dekompresi membutuhkan memori lebih besar.
- Belum ada ekstraksi tekstur, edit PhysicMaterial, atau rebuild bundle. Tahap ini hanya inventaris objek.
- Hasil parser harus diuji. UnityPy mungkin tidak mengenali sebagian file atau objek game tertentu.
- Jangan masukkan AssetBundle ke GitHub. Upload file hanya ke endpoint aplikasi saat sudah siap diuji.
