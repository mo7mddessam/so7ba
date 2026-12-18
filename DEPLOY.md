# ديبلوي صحبة على Vercel + Neon

## 1) Neon (قاعدة البيانات)
1. اعمل Project على neon.tech.
2. من زرار **Connect** اختار **Pooled connection** وانسخ الرابط (فيه `-pooler`).
   شكله: `postgresql://user:pass@ep-xxx-pooler.region.aws.neon.tech/neondb?sslmode=require`

## 2) GitHub
ارفع فولدر `backend` وفولدر `frontend` (ريبو واحد فيه الاتنين، أو ريبوهين، الاتنين شغالين).
ملف `.env` مش في المشروع ومتتحطش على GitHub.

## 3) الباك على Vercel
- Add New → Project → اختار الريبو.
- **Root Directory = `backend`** ، Framework Preset = **Other**.
- قبل Deploy ضيف الـ Environment Variables دي:
  `DATABASE_URL` (رابط Neon)، `JWT_SECRET` (نص عشوائي طويل)، `CLIENT_URL` (رابط الفرونت، هتحطه بعد الخطوة 4 وتعمل Redeploy)،
  `CRON_SECRET` (نص عشوائي طويل)، `MAIL_USER`، `MAIL_PASS`، `GOOGLE_CLIENT_ID`،
  `CLOUDINARY_CLOUD_NAME`، `CLOUDINARY_API_KEY`، `CLOUDINARY_API_SECRET`، و`REDIS_URL` (اختياري).
- Deploy. الـ build بيشغّل المايجريشن لوحده وبيعمل الجداول على Neon.
- جرّب: `https://<رابط-الباك>/health` لازم يرجّع `{"status":"ok"}`.

## 4) الفرونت على Vercel
- Add New → Project → نفس الريبو → **Root Directory = `frontend`** ، Preset = **Vite**.
- Environment Variables: `VITE_API_URL` = رابط الباك (من غير `/` في الآخر)، و`VITE_GOOGLE_CLIENT_ID` لو بتستخدم جوجل.
- Deploy.

## 5) اربطهم
- ارجع للباك → Settings → Environment Variables → `CLIENT_URL` = رابط الفرونت → Redeploy.
- لو بتستخدم تسجيل جوجل: ضيف رابط الفرونت في Authorized JavaScript origins في Google Cloud.

## ملاحظة: العقوبات التلقائية
كان بيشتغل `setInterval` كل 10 دقايق، وده مبيشتغلش على Vercel. بدله فيه Cron يومي (21:00 UTC) على `/cron/penalties`.
لو عايز يشتغل كل 10 دقايق زي الأول: اعمل job مجاني على cron-job.org يطلب
`https://<رابط-الباك>/cron/penalties` كل 10 دقايق وبـ Header: `Authorization: Bearer <CRON_SECRET>`.
