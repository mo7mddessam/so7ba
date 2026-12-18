# صحبة (Sohba) — Frontend

React + Vite (JavaScript) · React Router · plain CSS variables · Fetch API · Context API · Cairo · RTL · Light/Dark.

## تشغيل
```bash
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:3000
npm run dev              # http://localhost:5173  (CLIENT_URL في الباك إند لازم يكون نفس العنوان)
npm run build
```
`VITE_GOOGLE_CLIENT_ID` (نفس GOOGLE_CLIENT_ID في الباك إند) — لو فاضي زر جوجل بيختفي.

## الباك إند (الباتش متطبّق بالفعل في فولدر backend)
```bash
(الباتش اتطبّق بالفعل على فولدر backend)
```
الباتش بيعمل:
1. **Quran**: الراوتر كان بينادي `service.setPages` (مش موجودة) والـ validator كان `pages` — بقى `{ done: boolean }` وبينادي `setDone`.
2. **POST /groups** كان بيتجاهل `description`.
3. `/notifications` كان متسجل بعد `errorHandler`.
4. **خصوصية**: `GET /prayers/group/:id` كان بيرجّع حالة الصلاة الفعلية (جماعة/منفرد/…) للرجال — بقى `prayed` أو `null` فقط. و`GET /leaderboard/groups/:id` بقى يرجّع تفاصيل النقاط (الفرائض/الصيام…) لصاحبها بس.
5. **جديد** `GET /prayers/times` (مواعيد البداية والنهاية + وقت السيرفر) للعد التنازلي.
6. **جديد** `GET /groups/:id` (عدد الأعضاء، الصورة، كود الدعوة وإعدادات العقوبات للمشرفين، الجائزة، إجازتي) + `member_count` و`image_url` في `GET /groups`.
7. إضافة `user_id` في قائمة العقوبات والأدعية (لمعرفة صاحب العقوبة/الدعاء).

## ما لا يدعمه الباك إند (غير موجود في الواجهة عمدًا)
- إحصائيات الصلاة التاريخية، وسجل النشاط، وأوسمة من السيرفر (الإنجازات محسوبة على العميل من مستوى الشجرة والسلسلة والنقاط فقط).
- اكتشاف الجروبات العامة، وخلاصة نشاط موحّدة للجروب (الخلاصة مبنية من الأدعية والتشجيع).
- صور الأعضاء الآخرين (بتظهر الحروف الأولى).
