# 🚀 Phase 2: Cloudflare Tunnel - Implementation Guide

**التاريخ:** 2026-03-27
**الحالة:** ✅ Installation Complete - Ready for Configuration
**الإصدار:** v0.7 (Tunnel Setup)

---

## 📊 الحالة الحالية

### ✅ الخطوات المكتملة

1. **✅ Cloudflared CLI Install**
   - Version: 2026.3.0
   - Location: `/tmp/cloudflared`
   - Status: Ready for use

2. **✅ Configuration Files Created**
   - Config directory: `~/.cloudflared/`
   - Config template: `~/.cloudflared/config.yml`
   - Setup script: `server/setup-tunnel.sh`

3. **✅ Server Verified**
   - Backend running: http://localhost:3000/health ✅
   - API responding: {"status":"ok"} ✅

### ⏳ الخطوات التالية

1. **Cloudflare Account Configuration** (3-5 min)
2. **Tunnel Installation** (2 min)
3. **DNS Routing Setup** (5 min)
4. **Testing & Validation** (5 min)
5. **Systemd Service Setup** (5 min)

---

## 🔧 الخطوات التفصيلية

### الخطوة 1️⃣: إنشاء Cloudflare Tunnel

#### المتطلبات:
- ✅ Cloudflare Account active
- ✅ Domain registered with Cloudflare
- ✅ Access to Cloudflare Dashboard

#### الخطوات:

```bash
# 1. اذهب إلى Cloudflare Dashboard
https://dash.cloudflare.com/

# 2. اختر domain الخاص بك

# 3. اذهب إلى Account > Cloudflare Tunnel > Connectors
https://dash.cloudflare.com/account/tunnel

# 4. اضغط "Create a tunnel"

# 5. اختر "Cloudflared" كنوع الـ connector

# 6. أدخل اسم الـ tunnel: "howchat-tunnel"

# 7. اضغط "Save tunnel"

# 8. ستظهر صفحة بـ Installation instructions
# - الخياران:
#   a. Docker
#   b. Linux (اختر هذا)
#   c. macOS
#   d. Windows

# 9. اختر Linux وسيظهر command مثل:
# /opt/cloudflare-argo-tunnel/cloudflared service install --token [VERY-LONG-TOKEN]

# 10. انسخ الـ TOKEN (الجزء الطويل)
```

### الخطوة 2️⃣: تشغيل Tunnel

#### طريقة سريعة (بدون systemd):

```bash
# 1. استخدم setup script
cd /home/ayoub-dev-sf/Desktop/Howchat/server
bash setup-tunnel.sh

# 2. اختر option 1 (Token-based)

# 3. الصق الـ TOKEN عندما يطلب

# 4. يحفظ الـ TOKEN automatically

# 5. ابدأ الـ tunnel
/tmp/cloudflared tunnel run --token YOUR_TOKEN_HERE
```

#### طريقة يدوية:

```bash
# اذا كان لديك الـ token مباشرة:
/tmp/cloudflared tunnel run --token "ey...LONG_TOKEN...=="

# ستشوف output مثل:
# 2026-03-27T14:15:00Z INF Thank you for trying Cloudflare Tunnel. Improvements to quic are ongoing, we reserve the right to to disable quic related config options for future versions of daemons.
# 2026-03-27T14:15:00Z INF Validating the ingress configuration.
# 2026-03-27T14:15:00Z INF Using Tracing Edge at sfo06
# 2026-03-27T14:15:00Z INF Registered tunnel connection connIndex=0 connection=XXXXXXXXXXXX
```

### الخطوة 3️⃣: إضافة DNS Records

بعد تشغيل الـ tunnel، اذهب إلى Cloudflare Dashboard:

1. اذهب إلى **DNS > Records**

2. أضف CNAME record:
   ```
   Name: api
   Content: howchat-tunnel.cfargotunnel.com
   Type: CNAME
   Proxied: ✓
   ```

3. أضف CNAME آخر (للـ admin لاحقاً):
   ```
   Name: admin
   Content: howchat-tunnel.cfargotunnel.com
   Type: CNAME
   Proxied: ✓
   ```

### الخطوة 4️⃣: اختبار الاتصال

```bash
# بعد تشغيل الـ tunnel وإضافة DNS records

# من الآلة المحلية:
curl https://api.yourdomain.com/health

# يجب أن ترى:
# {"status":"ok","timestamp":"2026-03-27T14:15:00.000Z"}

# من جهاز آخر على الإنترنت:
curl https://api.yourdomain.com/api/suppliers

# يجب أن تحصل على بيانات الموردين
```

---

## 🔐 Security Configuration

### HTTPS Automatic
Cloudflare Tunnel يوفر HTTPS تلقائياً على جميع الـ requests.

```
Flow:
Client (HTTPS)
  ↓
Cloudflare Edge (HTTPS)
  ↓
Tunnel (Secure)
  ↓
Local Service (HTTP)
```

### Headers Security
أضف headers آمنة إلى Express app:

```typescript
// في app.ts - أضف بعد إنشاء Express app
app.use((req, res, next) => {
  // Set security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
});
```

---

## 🔄 Systemd Service Setup

### إنشاء Service File

```bash
# 1. نشئ ملف الخدمة
sudo tee /etc/systemd/system/cloudflared-tunnel.service > /dev/null << 'EOF'
[Unit]
Description=Cloudflare Tunnel for Howchat
After=network.target
Wants=network-online.target

[Service]
Type=simple
User=ayoub-dev-sf
WorkingDirectory=/home/ayoub-dev-sf/Desktop/Howchat/server
ExecStart=/tmp/cloudflared tunnel run --token YOUR_TOKEN_HERE
Restart=on-failure
RestartSec=5s

# Security settings
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=yes
ReadWritePaths=/home/ayoub-dev-sf/.cloudflared

# Logging
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
EOF

# 2. Reload systemd
sudo systemctl daemon-reload

# 3. Enable and start
sudo systemctl enable cloudflared-tunnel
sudo systemctl start cloudflared-tunnel

# 4. Check status
sudo systemctl status cloudflared-tunnel

# 5. Monitor logs
sudo journalctl -u cloudflared-tunnel -f
```

---

## 📊 Configuration Summary

### URLs بعد التشغيل

```
Local Access:
  http://localhost:3000/health

Remote Access (via Cloudflare):
  https://api.yourdomain.com/health
  https://api.yourdomain.com/api/suppliers
  https://api.yourdomain.com/api/products
  ... etc

Admin Dashboard (Future):
  https://admin.yourdomain.com
```

### Tunnel Ingress Rules

```yaml
tunnel: howchat-tunnel
credentials-file: /home/ayoub-dev-sf/.cloudflared/howchat-tunnel.json

ingress:
  # API Routes
  - hostname: api.yourdomain.com
    service: http://localhost:3000

  # Admin Dashboard (Future)
  - hostname: admin.yourdomain.com
    service: http://localhost:3000

  # Catch-all (return 404)
  - service: http_status:404
```

---

## ✅ Verification Checklist

- [ ] Cloudflared CLI installed
- [ ] Cloudflare account configured
- [ ] Tunnel 'howchat-tunnel' created
- [ ] Installation token obtained
- [ ] Tunnel started successfully
- [ ] DNS records added (api, admin)
- [ ] Local access working: localhost:3000
- [ ] Remote HTTPS access working
- [ ] Systemd service configured
- [ ] Auto-restart on failure verified
- [ ] Logs monitored successfully

---

## 🔧 Troubleshooting

### Issue: "Tunnel credential is invalid"

```bash
# Solution: Regenerate tunnel credentials
# 1. Go to Cloudflare Dashboard
# 2. Delete existing tunnel
# 3. Create new tunnel
# 4. Get new token
# 5. Run setup script again
```

### Issue: "Failed to connect to backend"

```bash
# Check if server is running:
curl http://localhost:3000/health

# If not, start it:
cd /home/ayoub-dev-sf/Desktop/Howchat/server
npm run dev
```

### Issue: "DNS not resolving"

```bash
# Wait 5-10 minutes for DNS propagation
# Then test:
nslookup api.yourdomain.com

# Or use curl with verbose:
curl -v https://api.yourdomain.com/health
```

### Issue: "Connection timeout"

```bash
# Check firewall:
sudo ufw allow 7844/udp  # Cloudflare Tunnel port

# Check tunnel logs:
sudo journalctl -u cloudflared-tunnel -n 50
```

---

## 📞 Files Reference

```
/tmp/cloudflared                          # Tunnel CLI binary
~/.cloudflared/config.yml                 # Configuration template
~/.cloudflared/howchat-tunnel.json        # Credentials (auto-created)
/etc/systemd/system/cloudflared-tunnel.service  # Systemd service
server/setup-tunnel.sh                    # Setup helper script
server/PHASE2_TUNNEL_SETUP.md             # This file
```

---

## 🚀 Next Steps

1. **Immediately**: Get Cloudflare account + domain
2. **5-10 min**: Create tunnel and get token
3. **Follow steps 1-4 above**: Configure and test
4. **Complete**: Remote access ready!

---

**Phase 2 Status**: ✅ Ready for Configuration
**Next Phase**: 🎯 Phase 3 - Customers & Sales Modules
