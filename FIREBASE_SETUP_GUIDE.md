# 🔥 Firebase Setup Guide - Phase 4

## التاريخ
28 مارس 2026

## الحالة
✅ Phase 4 Firebase Integration - Ready for Production

---

## 📋 الفهرس

1. [نظرة عامة](#نظرة-عامة)
2. [المتطلبات](#المتطلبات)
3. [إعداد Firebase](#إعداد-firebase)
4. [تثبيت Local](#تثبيت-local)
5. [متغيرات البيئة](#متغيرات-البيئة)
6. [اختبار الإعداد](#اختبار-الإعداد)
7. [استكشاف الأخطاء](#استكشاف-الأخطاء)

---

## 🎯 نظرة عامة

### ما هي Firebase Cloud Messaging؟

Firebase Cloud Messaging (FCM) توفر:
- ✅ إرسال إشعارات فورية إلى الأجهزة
- ✅ توصيل موثوق مع إعادة محاولة تلقائية
- ✅ دعم Android و iOS و Web
- ✅ تتبع حالة الإرسال

### ما تم تطبيقه في Phase 4

```
✅ Firebase Admin SDK Integration
✅ Device Management Endpoints (5 endpoints)
✅ Real Firebase Sending (replaces simulator)
✅ Multicast Support (batch sending)
✅ Error Handling & Retry Logic
✅ Exponential Backoff Strategy
✅ Queue Processing with Firebase
```

---

## 📋 المتطلبات

### 1. حساب Firebase
- الموقع: [https://console.firebase.google.com](https://console.firebase.google.com)
- متطلب: حساب Google

### 2. Node.js و npm
```bash
node --version  # v20.20.0 or higher
npm --version   # v10.0.0 or higher
```

### 3. PostgreSQL Database
```bash
# Check if running
psql -U postgres -d howchat -c "SELECT version();"
```

---

## 🔧 إعداد Firebase

### 1️⃣ إنشاء Firebase Project

#### الخطوة 1: الذهاب إلى Firebase Console
```
https://console.firebase.google.com
```

#### الخطوة 2: إضغط على "Create a project"
```
- اسم المشروع: Howchat
- المنطقة الجغرافية: Middle East (or your preferred region)
- قبول الشروط والأحكام
- Click "Create project"
```

#### الخطوة 3: انتظر إنشاء المشروع (2-3 دقائق)

### 2️⃣ تفعيل Cloud Messaging

#### الخطوة 1: من Firebase Console انتقل إلى "Cloud Messaging"
```
الجانب الأيسر > Engage > Cloud Messaging
```

#### الخطوة 2: اتبع المتطلبات
```
- Enable Cloud Messaging API
- Download Server Key (Server API Key)
```

### 3️⃣ إنشاء Service Account Key

#### الخطوة 1: من Firebase Console
```
الجانب الأيسر > Project Settings (⚙️) > Service Accounts
```

#### الخطوة 2: اختر "Firebase Admin SDK"
```
- اللغة: Node.js
- اضغط "Generate new private key"
```

#### الخطوة 3: ستُحمل ملف .json
```json
{
  "type": "service_account",
  "project_id": "howchat-xxxxx",
  "private_key_id": "xxxxxx",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-xxxxx@howchat-xxxxx.iam.gserviceaccount.com",
  "client_id": "xxxxxx",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "xxxxx"
}
```

---

## 🚀 تثبيت Local

### 1️⃣ نسخ Service Account Key

```bash
# حفظ الملف المحمل في مكان آمن
cp ~/Downloads/serviceAccountKey.json /path/to/project/server/serviceAccountKey.json

# تحديث الـ permission
chmod 600 /path/to/project/server/serviceAccountKey.json
```

### 2️⃣ تثبيت Firebase Admin SDK

```bash
cd /home/ayoub-dev-sf/Desktop/Howchat/server

# تم التثبيت بالفعل في Phase 4
# تحقق من package.json
grep "firebase-admin" package.json
```

### 3️⃣ Build الـ TypeScript

```bash
npm run build

# يجب أن تنجح بدون أخطاء
# ✅ 0 errors
```

### 4️⃣ تشغيل السيرفر

```bash
# في Terminal 1
npm run dev

# انتظر حتى تراه يقول:
# ✅ Database connected successfully
# ✅ Firebase Admin initialized successfully
# ✅ Server listening on port 3000
```

---

## 🔑 متغيرات البيئة

### 📝 الملف: `.env`

#### الطريقة 1: استخدام ملف JSON

```bash
# في .env
FIREBASE_CREDENTIALS_PATH=/home/ayoub-dev-sf/Desktop/Howchat/server/serviceAccountKey.json
```

#### الطريقة 2: استخدام متغيرات البيئة

```bash
# استخراج المعلومات من JSON
FIREBASE_PROJECT_ID=howchat-xxxxx
FIREBASE_PRIVATE_KEY_ID=xxxxx
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@howchat-xxxxx.iam.gserviceaccount.com
FIREBASE_CLIENT_ID=xxxxx
```

### ✅ التحقق من الإعدادات

```bash
# 1. تحقق من .env يحتوي على قيم صحيحة
cat server/.env | grep FIREBASE

# 2. تحقق من أن Service Account حقيقي (ليس stub)
grep "private_key" server/serviceAccountKey.json | wc -c
# يجب أن يكون > 1000 character
```

---

## 🧪 اختبار الإعداد

### 1️⃣ اختبار التوصيل

```bash
# جرب Firebase connection
npm run dev

# يجب أن تراه في logs:
# ✅ Firebase Admin initialized successfully
```

### 2️⃣ اختبار Device Registration

```bash
# Terminal جديد

# احصل على Token من الـ auth endpoint
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "password123"
  }' | jq -r '.data.accessToken')

echo "Token: $TOKEN"

# سجل جهاز
curl -X POST http://localhost:3000/api/devices/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "deviceId": "test-device",
    "deviceName": "Test Device",
    "deviceType": "android",
    "fcmToken": "fV_MXa1cT4OuH5xZ2y9kL8mN7pQ6rS3tUv4wX2a1bC0"
  }' | jq
```

### 3️⃣ اختبار إرسال Notification

```bash
# إرسال تنبيه عبر Firebase
curl -X POST http://localhost:3000/api/notifications/send \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "userId": "550e8400-e29b-41d4-a716-446655440000",
    "type": "SYSTEM",
    "title": "Test Notification",
    "body": "Sent via Firebase",
    "data": {
      "test": "true"
    }
  }' | jq
```

---

## 🧪 استكشاف الأخطاء الشائعة

### ❌ المشكلة: "Firebase credentials not found"

**السبب**: لم يتم تعيين FIREBASE_CREDENTIALS_PATH

**الحل**:
```bash
# 1. نسخ service account key
cp ~/Downloads/serviceAccountKey.json ./server/

# 2. تحديث .env
echo "FIREBASE_CREDENTIALS_PATH=$(pwd)/server/serviceAccountKey.json" >> .env

# 3. أعد تشغيل السيرفر
npm run dev
```

### ❌ المشكلة: "Invalid FCM token"

**السبب**: Format الـ token غير صحيح

**الحل**:
```bash
# FCM tokens يجب أن تكون:
# - 50+ character
# - alphanumeric + '-' + '_'

# مثال صحيح:
# fV_MXa1cT4OuH5xZ2y9kL8mN7pQ6rS3tUv4wX2a1bC0dE7fG-H1i_J2k3L

# مثال خاطئ:
# short token
# token!@#$
```

### ❌ المشكلة: "Unavailable" error

**السبب**: Firebase services مشغول أو غير قابل للوصول

**الحل**:
```bash
# 1. تحقق من الاتصال بالإنترنت
ping google.com

# 2. تحقق من حالة Firebase API
# https://status.firebase.google.com

# 3. أعد المحاولة (النظام يحاول تلقائياً مع exponential backoff)
```

### ❌ المشكلة: "NotFound" error

**السبب**: JWT توكن مفقود أو منتهي الصلاحية

**الحل**:
```bash
# احصل على توكن جديد
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "password123"
  }' | jq -r '.data.accessToken')

# استخدم الـ token الجديد
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/devices
```

---

## 📊 لوحات التحكم المفيدة

### 1. Firebase Console
- https://console.firebase.google.com/project/howchat-xxxxx

### 2. Cloud Messaging Dashboard
- https://console.firebase.google.com/project/howchat-xxxxx/messaging

### 3. Firebase Status
- https://status.firebase.google.com

---

## 🔐 الأمان والممارسات الأفضل

### 1️⃣ حماية Service Account Key
```bash
# ❌ لا تحفظ في Git
echo "serviceAccountKey.json" >> .gitignore

# ✅ استخدم بدلاً من ذلك في CI/CD:
# GitHub Secrets, GitLab CI Variables, إلخ
```

### 2️⃣ Rotation المفاتيح
```bash
# كل 3 أشهر:
# 1. اذهب إلى Firebase Console
# 2. أنشئ key جديد
# 3. حديث .env
# 4. احذف الـ key القديم
```

### 3️⃣ المراقبة
```bash
# تحقق من logs
tail -f /tmp/howchat.log | grep Firebase

# تتبع عدد الرسائل المرسلة
curl http://localhost:3000/api/notifications/stats
```

---

## 📝 ملاحظات مهمة

### ✅ ما تم إنجازه
- ✅ Firebase Admin SDK 12.0+ installed
- ✅ Service Account authentication working
- ✅ Multicast sending implemented
- ✅ Error handling with categorization
- ✅ Retry logic with exponential backoff
- ✅ Device management endpoints
- ✅ Queue processing integrated

### ⏳ ما القادم (Phase 5)
- Real-time delivery notifications
- FCM topic subscriptions for broadcasts
- Comprehensive reporting and analytics
- Mobile app integration

---

## 📞 الدعم والمساعدة

### الأخطاء الشائعة
```bash
# الخطأ 1: Firebase not initialized
# السبب: .env لم يتم تحديثه
# الحل: احفظ service account key وحدث .env

# الخطأ 2: Unauthorized
# السبب: توكن JWT خاطئ
# الحل: احصل على توكن جديد من /auth/login

# الخطأ 3: Device not found
# السبب: لم يتم تسجيل الجهاز
# الحل: استخدم POST /api/devices/register أولاً
```

---

**آخر تحديث:** 28/03/2026
**الحالة:** ✅ Phase 4 Complete - Ready for Production
