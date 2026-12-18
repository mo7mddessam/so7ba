import { useState } from 'react';
import Icon from '../Icon.jsx';
import ConfirmModal from '../ConfirmModal.jsx';
import { streakApi } from '../../api/index.js';
import { useToast } from '../../context/ToastContext.jsx';
import { useCountUp } from '../../hooks/useCountUp.js';

export default function StreakCard({ streak, onChanged }) {
  const toast = useToast();
  const [confirm, setConfirm] = useState(false);
  const n = useCountUp(streak.streak);
  const usable = streak.shield_available && !streak.shield_used_today && !streak.today_done;

  return (
    <div className="card streak-card appear">
      <div className="row">
        <div className="flame"><Icon name="flame" size={30} fill="var(--gold)" stroke={1.4} /></div>
        <div className="grow">
          <div className="muted small">سلسلة الالتزام</div>
          <div><strong className="streak-n num">{n}</strong> <span className="muted">يوم متواصل</span></div>
        </div>
        <span className={`badge ${streak.today_done ? '' : 'badge-muted'}`}>{streak.today_done ? 'يوم النهارده تمّ' : 'النهارده لسه'}</span>
      </div>
      <div className="shield-row">
        <Icon name="shield" size={20} className={streak.shield_used_today ? 'gold' : ''} />
        <span className="grow small">
          {streak.shield_used_today ? 'درع الحماية شغال النهارده — سلسلتك آمنة'
            : streak.shield_available ? 'درع الحماية متاح هذا الأسبوع (مرة واحدة)'
              : 'استخدمت درع الحماية هذا الأسبوع'}
        </span>
        {usable && <button className="btn btn-sm btn-gold" onClick={() => setConfirm(true)}>تفعيل</button>}
      </div>
      {confirm && (
        <ConfirmModal title="تفعيل درع الحماية" message="الدرع بيحمي سلسلة اليوم ده ويتاح مرة كل أسبوع. تفعّله؟" confirmLabel="فعّل الدرع"
          onClose={() => setConfirm(false)}
          onConfirm={async () => { await streakApi.shield(); toast.success('تم تفعيل الدرع 🛡️'); onChanged(); }} />
      )}
    </div>
  );
}
