// Client-side rules that mirror the backend zod schemas (the backend only answers "Invalid data").
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const rules = {
  email: (v) => (!v?.trim() ? 'اكتب الإيميل' : !EMAIL.test(v.trim()) ? 'الإيميل غير صحيح' : ''),
  password8: (v) => (!v ? 'اكتب كلمة السر' : v.length < 8 ? 'كلمة السر لازم تكون 8 حروف على الأقل' : ''),
  password72: (v) => (!v ? 'اكتب كلمة السر' : v.length < 8 ? 'كلمة السر لازم تكون 8 حروف على الأقل' : v.length > 72 ? 'كلمة السر أطول من 72 حرف' : ''),
  name: (v) => (!v?.trim() ? 'اكتب اسمك' : v.length > 50 ? 'الاسم أطول من 50 حرف' : ''),
  code6: (v) => (!/^\d{6}$/.test(v || '') ? 'الكود 6 أرقام' : ''),
  gender: (v) => (v === 'male' || v === 'female' ? '' : 'اختار النوع'),
};
