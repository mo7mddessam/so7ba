export const PRAYERS = [
  { key: 'fajr', name: 'الفجر', icon: 'sunrise' },
  { key: 'dhuhr', name: 'الظهر', icon: 'sun' },
  { key: 'asr', name: 'العصر', icon: 'sun' },
  { key: 'maghrib', name: 'المغرب', icon: 'sunset' },
  { key: 'isha', name: 'العشاء', icon: 'moon' },
];
export const PRAYER_NAME = Object.fromEntries(PRAYERS.map((p) => [p.key, p.name]));

// Mirrors the statuses accepted by the backend (logPrayerSchema)
export const STATUSES = {
  jamaa: { label: 'جماعة', hint: 'صليتها مع الجماعة', icon: 'users' },
  alone: { label: 'منفرد', hint: 'صليتها لوحدك في وقتها', icon: 'user' },
  qadaa: { label: 'قضاء', hint: 'صليتها بعد خروج وقتها', icon: 'clock' },
  missed: { label: 'فائتة', hint: 'فاتتك ولم تصلّها', icon: 'x' },
  excused: { label: 'عذر شرعي', hint: 'لعذر شرعي', icon: 'heart', femaleOnly: true },
};

// Mirrors backend constants/reasons.js
export const REASONS = {
  sleep: 'كنت نايم',
  work: 'كنت في الشغل',
  study: 'كنت في الكلية أو بذاكر',
  travel: 'كنت مسافر أو في الطريق',
  sick: 'كنت تعبان',
  far: 'المسجد بعيد',
  forgot: 'نسيت',
  lazy: 'كسلت',
  private: 'أفضل مقولش',
  other: 'سبب تاني',
};

export const EMOJIS = ['💪', '🤲', '🌟', '❤️'];

export const NAFL = {
  sunnah_fajr: 'سنة الفجر',
  duha: 'صلاة الضحى',
  sunnah_dhuhr_before: 'سنة الظهر القبلية',
  sunnah_dhuhr_after: 'سنة الظهر البعدية',
  sunnah_maghrib: 'سنة المغرب',
  sunnah_isha: 'سنة العشاء',
  witr: 'الوتر',
  qiyam: 'قيام الليل',
};

export const FAST_DAY = {
  ramadan: 'رمضان — صيامه فرض وليس من التحديات',
  forbidden: 'يوم منهي عن صيامه',
  sunnah: 'يوم يُستحب صيامه',
  other: 'يوم عادي',
};

export const ROLE_LABEL = { owner: 'صاحب الجروب', admin: 'مشرف', member: 'عضو' };

export const PENALTY_STATUS = {
  pending: 'منتظرة',
  done: 'تم التنفيذ',
  review: 'العذر قيد المراجعة',
  cancelled: 'ملغية',
};
