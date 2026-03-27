# 🚀 Cloudflare Tunnel - Quick Reference Guide

**دليل مختصر سريع التوصل للخطوات**

---

## 📋 الخطوات بسرعة

### ✅ الخطوة 1: التسجيل (2 دقيقة)

```
الرابط: https://dash.cloudflare.com/
1. Sign Up
2. أدخل: Email + Password
3. تأكيد البريد
```

### ✅ الخطوة 2: إضافة Domain (3 دقائق)

```
1. Add Site
2. أدخل: yourdomain.com
3. اختر: Free Plan
4. اتبع تعليمات تغيير Nameservers
```

### ✅ الخطوة 3: إنشاء Tunnel (1 دقيقة)

```
Dashboard > Cloudflare Tunnel > Create Tunnel
1. اختر: Cloudflared
2. أدخل اسم: howchat-tunnel
3. اختر: Linux
```

### ✅ الخطوة 4: نسخ Token (30 ثانية)

```
من صفحة التثبيت:
1. اضغط: Copy (الأمر الطويل)
2. الـ Token هو: الجزء بعد --token
```

### ✅ الخطوة 5: تشغيل Script (2 دقيقة)

```
Terminal:
cd /home/ayoub-dev-sf/Desktop/Howchat/server
bash setup-tunnel.sh

اختر: 1
الصق: Token
اضغط: Enter
```

### ✅ الخطوة 6: إضافة DNS (3 دقائق)

```
Dashboard > DNS > Records > Add Record

Type: CNAME
Name: api
Content: howchat-tunnel.cfargotunnel.com
Proxy: ✓

Save!
```

### ✅ الخطوة 7: الاختبار (2 دقيقة)

```
Terminal:
curl https://api.yourdomain.com/health

يجب تشوف: {"status":"ok"}
```

---

## 🔑 أوامر مهمة

### البدء

```bash
# في Terminal، اذهب للمجلد
cd /home/ayoub-dev-sf/Desktop/Howchat/server

# شغّل Setup Script
bash setup-tunnel.sh

# أو شغّل مباشرة (إذا عندك Token)
/tmp/cloudflared tunnel run --token YOUR_TOKEN_HERE
```

### الاختبار

```bash
# اختبار محلي
curl http://localhost:3000/health

# اختبار بعيد
curl https://api.yourdomain.com/health

# اختبار API
curl https://api.yourdomain.com/api/suppliers
```

### Service (دائم)

```bash
# التثبيت
sudo systemctl enable cloudflared-tunnel
sudo systemctl start cloudflared-tunnel

# الفحص
sudo systemctl status cloudflared-tunnel

# المراقبة
sudo journalctl -u cloudflared-tunnel -f

# الإيقاف
sudo systemctl stop cloudflared-tunnel
```

---

## ❓ أسئلة سريعة

**Q: أين أحصل على Token؟**
A: من Cloudflare Dashboard بعد إنشاء Tunnel

**Q: كيف أشيل Token إذا نسيته؟**
A: أحذف Tunnel وأنشئ واحد جديد

**Q: هل يعمل بدون domain؟**
A: لا، تحتاج domain أو subdomain

**Q: كم السعر؟**
A: مجاني تماماً!

**Q: كم الـ latency (التأخير)؟**
A: +50-100ms طبيعي

**Q: آمن؟**
A: نعم جداً! HTTPS + Zero Trust

---

## 🆘 حل المشاكل

| المشكلة | الحل |
|--------|------|
| Token rejected | أحصل على token جديد |
| Connection refused | تأكد npm run dev يشتغل |
| DNS not found | انتظر 10 دقائق |
| 504 Timeout | أعد تشغيل كل شيء |
| آخر... | اقرأ CLOUDFLARE_BEGINNER_GUIDE.md |

---

## 📁 Files Reference

| ملف | الهدف |
|-----|-------|
| `CLOUDFLARE_BEGINNER_GUIDE.md` | شرح مفصل (قرأ أولاً!) |
| `PHASE2_START_HERE.md` | نظرة عامة سريعة |
| `setup-tunnel.sh` | Script تفاعلي |
| `install-tunnel.sh` | Full system setup |
| `PHASE2_TUNNEL_SETUP.md` | مرجع تقني |

---

**Ready? ابدأ من CLOUDFLARE_BEGINNER_GUIDE.md الآن!** ✨
