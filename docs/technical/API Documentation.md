Authentication
Login
AuthService.login(email,password)

Menggunakan

Firebase Authentication

Return

{
   uid,
   email,
   displayName
}
Register
AuthService.register()

Return

{
   uid,
   createdAt
}
User Service
UserService.getUser(uid)

Collection

users

Return

{
   uid,
   fullName,
   photoURL,
   trustScore
}
Trust Service
TrustService.getTrust(uid)

Return

{
   trustScore:92,
   badge:"Verified",
   verified:true
}
Verification Service
VerificationService.verifyFace()

Menggunakan

MediaPipe Face Landmarker

Output

{
   faceDetected:true,
   blink:true,
   smile:true,
   liveness:true,
   quality:96
}
Chat Service
MessageService.send()

Collection

messages

Return

{
   success:true
}
Storage Service
StorageService.uploadVerification()

Folder

storage/

verification/

Output

{
   imageURL
}
AI Engine

Ini yang menurut saya akan menjadi nilai jual SkillSwap.

Dokumentasikan seperti ini.

AI Engine

↓

Camera

↓

MediaPipe

↓

Face Mesh

↓

Liveness

↓

Quality Check

↓

Best Frame

↓

Firebase Storage

↓

Verification Collection

↓

Trust Score Update
Data Flow

Saya ingin membuat diagram.

User

↓

Register

↓

Firebase Auth

↓

users

↓

Trust Center

↓

MediaPipe

↓

Storage

↓

verification

↓

trust

↓

Workspace
Security

Dokumentasikan.

Misalnya.

Authentication

↓

Authorization

↓

Firestore Rules

↓

Storage Rules
Future API

Walaupun sekarang belum ada backend.

Tetap tuliskan.

POST /api/auth/login

POST /api/auth/register

GET /api/user

PUT /api/profile

GET /api/discover

POST /api/session

GET /api/messages