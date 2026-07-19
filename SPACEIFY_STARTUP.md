# 🚀 Spaceify Startup Script Troubleshooting

## المشكلة
```
/entrypoint.sh: line 11: ./start.sh: not found
```

## الحلول المتاحة

لدينا الآن **3 نسخ مختلفة** من scripts startup. جرب كل واحد:

### ✅ Option 1: start.sh (البدء المباشر)
```bash
#!/bin/bash
cd /home/container
python3 -m http.server 8000
```

**في Spaceify، استخدم:**
```
./start.sh
```

---

### ✅ Option 2: server.sh (بديل)
```bash
#!/bin/bash
cd /home/container
python3 -m http.server 8000
```

**في Spaceify، استخدم:**
```
./server.sh
```

---

### ✅ Option 3: run.sh (مع Node.js/HTTP Server)
```bash
#!/bin/bash
exec npx http-server -p 8000 /home/container --gzip
```

**في Spaceify، استخدم:**
```
./run.sh
```

---

## 🔧 خطوات الحل في Spaceify

1. **اذهب إلى Server Manager**

2. **في Startup Config:**
   
   جرب واحد من هذه:
   ```
   ./start.sh
   ```
   أو
   ```
   sh start.sh
   ```
   أو
   ```
   bash start.sh
   ```
   أو
   ```
   /bin/bash ./start.sh
   ```

3. **إذا لم تنجح، جرب الأوامر المباشرة:**
   ```
   python3 -m http.server 8000 --directory /home/container
   ```

4. **أو جرب PHP (إذا كان موجود):**
   ```
   php -S 0.0.0.0:8000
   ```

---

## 🎯 أسرع حل

في Spaceify dashboard، استخدم هذا الأمر **مباشرة** بدل start.sh:

```
python3 -m http.server 8000 --directory /home/container
```

أو بدون `--directory`:

```
python3 -m http.server 8000
```

---

## 📝 ملخص

| الملف | الأمر | حالة |
|------|------|------|
| `start.sh` | `./start.sh` | ✅ محاولة |
| `server.sh` | `./server.sh` | ✅ محاولة |
| `run.sh` | `./run.sh` | ✅ محاولة |
| أمر مباشر | `python3 -m http.server 8000` | ✅ الأفضل |

---

## ⚠️ ملاحظات مهمة

1. **تأكد من:** جميع الملفات موجودة بصيغة صحيحة (index.html في `/home/container`)

2. **إذا ظهر خطأ Permission Denied:**
   ```
   chmod +x start.sh
   chmod +x server.sh
   chmod +x run.sh
   ```

3. **إذا كان Python غير موجود، جرب Node.js:**
   ```
   npx http-server -p 8000
   ```

---

## 💡 الأفضل: استخدم الأمر المباشر

بدل استخدام script، استخدم مباشرة في Spaceify:
```
python3 -m http.server 8000
```

هذا يتجنب مشاكل permissions والـ line endings!
