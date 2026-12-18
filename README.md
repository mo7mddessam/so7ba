# صحبة (Sohba)

تطبيق ويب عربي لمتابعة الصلاة مع الأصحاب. كل واحد بيسجّل صلواته، والمجموعة بتشجّع بعض وتتنافس منافسة هادئة، والهدف إن الصحبة تقرّبنا من الصلاة مش العكس.

## المميزات

- **متابعة الصلوات الخمس** بمواعيدها الفعلية حسب المدينة، مع عدّاد تنازلي لوقت كل صلاة.
- **الجروبات**: أنشئ جروب أو انضم بكود دعوة، مع صلاحيات للمشرف وطلبات انضمام.
- **لوحة الصدارة** وسلسلة الأيام المتتالية وشجرة بتكبر مع الالتزام.
- **النوافل والقرآن** وتتبع الإجازة والعذر الشرعي.
- **الصحبة**: أدعية الجروب وكلمة "آمين"، وتشجيع الأصحاب، ونظام الصاحب (Buddy).
- **الصفحة الرئيسية** بمشهد بيتغير مع وقت اليوم وشريط أدعية متحرك.
- **الخصوصية**: الرجال بيظهر لغيرهم "صلّى" أو لا، من غير تفاصيل الجماعة أو المنفرد.
- وضع فاتح وداكن، وواجهة RTL كاملة بخط Cairo.

## التقنيات

| الجزء | التقنيات |
|---|---|
| Frontend | React + Vite، React Router، Context API، CSS variables |
| Backend | Node.js، Express، Sequelize |
| قاعدة البيانات | PostgreSQL |
| إضافات | Redis (كاش اختياري)، Cloudinary (الصور)، Nodemailer (الإيميل)، تسجيل الدخول بجوجل |

## هيكل المشروع

```
so7ba/
├── backend/    # Express API + migrations
└── frontend/   # React + Vite
```

## التشغيل محليًا

المتطلبات: Node 18+ وPostgreSQL.

### 1) الباك إند

```bash
cd backend
npm install
cp .env.example .env      # على ويندوز: copy .env.example .env
```

عدّل `backend/.env` (القيم الأساسية فقط، من غير أي أسرار في الريبو):

```env
PORT=3000
CLIENT_URL=http://localhost:5173

DB_HOST=localhost
DB_PORT=5432
DB_NAME=so7ba
DB_USER=postgres
DB_PASS=
DB_SSL=false

JWT_SECRET=
MAIL_USER=
MAIL_PASS=
GOOGLE_CLIENT_ID=
REDIS_URL=                # اختياري
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

أنشئ قاعدة البيانات وشغّل الـ migrations ثم السيرفر:

```bash
createdb so7ba            # أو من pgAdmin
node src/migrate.js
npm run dev
```

السيرفر بيشتغل على `http://localhost:3000`.

### 2) الفرونت إند

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

```env
VITE_API_URL=http://localhost:3000
VITE_GOOGLE_CLIENT_ID=    # اختياري، لو فاضي زر جوجل بيختفي
```

الموقع على `http://localhost:5173`.

## النشر

- **الباك إند**: على أي استضافة Node مع PostgreSQL. لازم تضبط `NODE_ENV=production`، و`CLIENT_URL` برابط الفرونت الحقيقي، وتشغّل `node src/migrate.js` مرة عند كل نسخة فيها migrations جديدة.
- **الفرونت إند**: `npm run build` وبعدين ارفع فولدر `dist`. اضبط `VITE_API_URL` برابط الباك إند قبل البناء.

> في وضع التطوير حدود الطلبات (rate limit) مقفولة عشان التجربة، وفي الإنتاج بتشتغل بحدود صارمة.

## الأمان

- ملف `.env` ممنوع يترفع على GitHub، وموجود في `.gitignore`.
- لو أي سر اتكشف بالغلط، غيّره فورًا.

## المطوّر

محمد عصام
