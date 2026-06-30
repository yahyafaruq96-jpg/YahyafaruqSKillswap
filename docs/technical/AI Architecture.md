SkillSwap V2 AI Architecture

Version : 1.0

Engine :

MediaPipe Tasks Vision
Face Landmarker
Firebase Storage
Cloud Firestore
1. AI Philosophy

SkillSwap menggunakan Artificial Intelligence untuk membangun kepercayaan antar pengguna.

AI tidak digunakan untuk mengenali identitas seseorang terhadap database eksternal, melainkan untuk memastikan bahwa proses verifikasi dilakukan oleh manusia yang benar-benar hadir dan memenuhi syarat kualitas verifikasi.

Tujuan utama AI adalah meningkatkan keamanan dan mengurangi akun palsu.

2. AI Modules

SkillSwap memiliki enam modul AI utama.

AI Engine

├── Camera Manager

├── Face Detection

├── Face Quality Check

├── Liveness Detection

├── Trust Engine

└── Verification Engine
3. AI Workflow
User

↓

Open Camera

↓

Camera Ready

↓

Face Detection

↓

Face Quality Check

↓

Liveness Detection

↓

Best Frame Selection

↓

Upload Image

↓

Verification Collection

↓

Trust Engine

↓

Trust Score Update

↓

Verified Badge
4. Camera Manager

Tugas:

Mengakses kamera depan.
Menampilkan preview.
Mengontrol FPS.
Mengambil frame terbaik.

Input

Camera Stream

Output

Video Frame
5. Face Detection

Menggunakan

MediaPipe Face Landmarker

Output

Face Found

Face Landmark

BlendShape

Transformation Matrix
6. Face Quality Check

Sebelum foto disimpan, AI mengecek:

wajah berada di tengah
wajah cukup besar
pencahayaan cukup
tidak blur
hanya satu wajah
wajah tidak tertutup objek

Jika gagal

↓

Minta pengguna memperbaiki posisi.

7. Liveness Detection

SkillSwap menggunakan liveness aktif.

Tahapan:

Blink

↓

Smile

↓

Look Left

↓

Look Right

Semua tahap harus berhasil.

Jika salah satu gagal

↓

Verifikasi gagal.

8. Best Frame Selection

Selama kamera aktif

AI terus mengambil frame.

Kemudian memilih frame dengan kualitas terbaik berdasarkan:

Lighting
Sharpness
Face Center
Pose
Eye Open

Frame terbaik saja yang diunggah.

9. Verification Engine

Setelah frame terbaik dipilih

↓

Upload ke Firebase Storage

↓

Simpan metadata ke Firestore

↓

Update status verifikasi.

10. Trust Engine

Trust Engine menghitung:

Verification

+

Profile

+

Activity

+

Rating

+

Community

Output

Trust Score
11. AI Components
camera.js

↓

mediapipe.js

↓

face-quality.js

↓

liveness.js

↓

trust-engine.js

Setiap modul hanya memiliki satu tanggung jawab.

12. AI Data Flow
Camera

↓

MediaPipe

↓

478 Face Landmark

↓

Quality Check

↓

Liveness

↓

Best Frame

↓

Firebase Storage

↓

verification Collection

↓

trust Collection
13. Firestore Integration

Collection

verification

Contoh data

{
    "uid":"user123",

    "verified":true,

    "quality":97,

    "liveness":true,

    "verifiedAt":"2026-07-10",

    "imageURL":"..."
}
14. Trust Update

Setelah verifikasi berhasil

↓

AI memanggil

TrustService.updateTrustScore(uid)

Trust Score otomatis diperbarui.

15. Future AI

Roadmap AI berikutnya:

AI Skill Recommendation
AI Mentor Matching
AI Career Advisor
AI Fake Profile Detection
AI Community Moderation
AI Session Summary
AI Learning Path
16. AI Principles

SkillSwap AI menerapkan prinsip:

Privacy First
Human Verification
Transparent Processing
Secure Storage
Explainable Result
17. AI Performance Target
Komponen	Target
Face Detection	< 1 detik
Liveness	< 5 detik
Upload	< 3 detik
Trust Update	< 1 detik
Total Verification	< 15 detik
18. AI Success Flow
Camera Ready

↓

Face Detected

↓

Lighting Good

↓

Blink

↓

Smile

↓

Look Left

↓

Look Right

↓

Quality Passed

↓

Upload

↓

Trust Updated

↓

Verification Success
Progress