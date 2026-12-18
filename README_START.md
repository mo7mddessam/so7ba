# صحبة — تشغيل المشروع

```
sohba/
├── backend/    # Express (الباتش متطبّق)
└── frontend/   # React + Vite
```

## الباك إند
```bash
cd backend
npm install
cp .env.example .env     # عدّل القيم (Postgres، CLIENT_URL=http://localhost:5173 ...)
# REDIS_URL اختياري (لو فاضي الكاش بيتعطل بس)
node src/migrate.js      # مرة واحدة: بيعمل الجداول (23 migration)
npm run dev
```

## الفرونت إند
```bash
cd frontend
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:3000
npm run dev              # http://localhost:5173
```

تفاصيل الفرونت في README.md
