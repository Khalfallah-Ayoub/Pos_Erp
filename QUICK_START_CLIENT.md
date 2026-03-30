# 🚀 البدء السريع - Howchat Client

## ✅ المتوفر حالياً

المرحلة 1 مكتملة بنسبة 100%:

```
✅ React 18 + TypeScript + Vite
✅ Tailwind CSS v4 + Dark Mode
✅ Electron Desktop App
✅ Arabic (RTL) + English Support
✅ Auto Theme Toggle
✅ Login Page
✅ Dashboard with KPI Cards
✅ Zustand State Management
✅ JWT Authentication
```

---

## 📦 التثبيت والتشغيل

### 1️⃣ التأكد من Node.js
```bash
node --version  # يجب أن يكون 20.20.0 أو أعلى
```

### 2️⃣ التثبيت
```bash
cd /home/ayoub-dev-sf/Desktop/Howchat/client
npm install
```

### 3️⃣ التطوير
```bash
npm run dev
```
سيفتح:
- 🌐 **Web**: http://localhost:5173
- 🖥️ **Electron**: نافذة تطبيق Electron

### 4️⃣ بيانات الاختبار
```
Username: admin
Password: Admin@123
```

---

## 📁 ملخص الملفات المهمة

```
src/
├── App.tsx                    ← Root routing
├── pages/
│   ├── LoginPage.tsx          ← Login form
│   └── Dashboard.tsx          ← Main dashboard
├── store/
│   ├── authStore.ts           ← Auth state (Zustand)
│   └── settingsStore.ts       ← Settings (theme/lang)
├── hooks/
│   ├── useAuth.ts             ← Auth hook
│   └── useDir.ts              ← RTL/Language hook
├── types/
│   └── index.ts               ← TypeScript types
└── index.css                  ← Tailwind + Globals

public/
├── electron.js                ← Electron main process
└── preload.js                 ← IPC bridge
```

---

## 🎨 الميزات المتاحة

### Theme Toggle
أزرار Dark/Light Mode موجودة في:
- ❌ Login Page (أسفل اليسار)
- ❌ Dashboard (Sidebar footer)
- ❌ Top Navigation (في الإعدادات)

### Language Toggle
دعم العربية والإنجليزية:
- في كل صفحة (toggle button)
- RTL يتغير تلقائياً

### Protected Routes
- ❌ `/login` ← عام (public)
- ❌ `/` ← محمي (dashboard)
- ❌ redirect automatic قبل expiry

---

## 🔨 الأوامر

```bash
# Development + Electron
npm run dev

# Web only (no Electron)
npm run build:web

# Production build
npm run build

# Preview production
npm run preview

# Run Electron standalone
npm run electron
```

---

## 📊 النقاط التالية (Phase 2)

| الصفحة | الحالة | الوصف |
|-------|--------|-------|
| Products | ⏳ قادمة | جدول المنتجات + CRUD |
| Suppliers | ⏳ قادمة | الموردين + الميزانية |
| Inventory | ⏳ قادمة | إدارة المخزون |
| Sales (POS) | ⏳ قادمة | نقطة البيع |
| Reports | ⏳ قادمة | التقارير |

---

## 🔌 الـ API Integration

Backend يعمل على: `http://localhost:3000`

جميع الـ endpoints موثقة في:
`/home/ayoub-dev-sf/Desktop/Howchat/COMPLETE_API_DOCUMENTATION.md`

---

## 🐛 تصحيح الأخطاء الشائعة

### Error: "Cannot find module"
```bash
# اعد التثبيت
rm -rf node_modules package-lock.json
npm install
```

### Error: "PORT already in use"
```bash
# غير الـ PORT في vite.config.ts
# أو اقتل العملية
killall node npm
```

### Dark Mode لا يعمل
- تحقق من: `useSettingsStore()` في Dashboard
- تأكد من: `<ThemeProvider>` في App.tsx

---

## 📚 المراجع

1. **API Docs**: `COMPLETE_API_DOCUMENTATION.md`
2. **Database Schema**: `server/prisma/schema.prisma`
3. **Backend**: `http://localhost:3000`

---

**🎉 جاهز للبدء؟**
```bash
npm run dev
```

ثم اذهب إلى: http://localhost:5173
