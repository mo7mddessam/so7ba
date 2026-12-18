import { useState } from 'react';
import Icon from '../../../components/Icon.jsx';
import Avatar from '../../../components/Avatar.jsx';
import Modal from '../../../components/Modal.jsx';
import ConfirmModal from '../../../components/ConfirmModal.jsx';
import { Async, EmptyState, SkeletonCard } from '../../../components/States.jsx';
import { useAsync } from '../../../hooks/useAsync.js';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useToast } from '../../../context/ToastContext.jsx';
import { groupsApi } from '../../../api/index.js';
import { ROLE_LABEL } from '../../../utils/constants.js';

function JoinRequests({ groupId, onChanged }) {
  const toast = useToast();
  const state = useAsync(() => groupsApi.requests(groupId), [groupId]);
  const [busy, setBusy] = useState('');
  const act = async (id, approve) => {
    setBusy(id);
    try {
      await (approve ? groupsApi.approve(groupId, id) : groupsApi.reject(groupId, id));
      toast.success(approve ? 'تمت الموافقة' : 'تم الرفض');
      await state.reload();
      onChanged();
    } catch (e) { toast.error(e.message); } finally { setBusy(''); }
  };
  return (
    <Async state={state} skeleton={<SkeletonCard lines={2} />}>
      {(list) => (
        <div className="card appear">
          <div className="card-title"><h3><Icon name="users" size={20} /> طلبات الانضمام</h3>{list.length > 0 && <span className="badge badge-gold num">{list.length}</span>}</div>
          {list.length ? list.map((r) => (
            <div key={r.id} className="list-row">
              <Avatar name={r.name} />
              <strong className="grow">{r.name}</strong>
              <button className="btn btn-sm" disabled={busy === r.id} onClick={() => act(r.id, true)}>قبول</button>
              <button className="btn btn-sm btn-danger" disabled={busy === r.id} onClick={() => act(r.id, false)}>رفض</button>
            </div>
          )) : <p className="muted small">مفيش طلبات منتظرة.</p>}
        </div>
      )}
    </Async>
  );
}

function ManageModal({ groupId, member, isOwner, onClose, onChanged }) {
  const toast = useToast();
  const [confirm, setConfirm] = useState(null);
  const run = async (fn, msg) => { try { await fn(); toast.success(msg); onChanged(); onClose(); } catch (e) { toast.error(e.message); } };

  if (confirm === 'kick') {
    return <ConfirmModal danger title="إزالة عضو" message={`تأكيد إزالة ${member.name} من الجروب؟`} confirmLabel="إزالة"
      onClose={() => setConfirm(null)} onConfirm={async () => { await groupsApi.kick(groupId, member.user_id); toast.success('تمت الإزالة'); onChanged(); onClose(); }} />;
  }
  if (confirm === 'transfer') {
    return <ConfirmModal title="نقل الملكية" message={`هتنقل ملكية الجروب لـ ${member.name} وتبقى إنت مشرف. متأكد؟`} confirmLabel="نقل الملكية"
      onClose={() => setConfirm(null)} onConfirm={async () => { await groupsApi.transfer(groupId, member.user_id); toast.success('تم نقل الملكية'); onChanged(); onClose(); }} />;
  }
  return (
    <Modal title={member.name} onClose={onClose}>
      <div className="stack">
        <span className="badge" style={{ alignSelf: 'flex-start' }}>{ROLE_LABEL[member.role]}</span>
        {isOwner && (
          <>
            {member.role === 'member'
              ? <button className="btn btn-soft" onClick={() => run(() => groupsApi.setRole(groupId, member.user_id, 'admin'), 'اتحوّل لمشرف')}><Icon name="shield" size={18} /> ترقية لمشرف</button>
              : <button className="btn btn-soft" onClick={() => run(() => groupsApi.setRole(groupId, member.user_id, 'member'), 'رجع عضو عادي')}>إلغاء الإشراف</button>}
            <button className="btn btn-ghost" onClick={() => setConfirm('transfer')}><Icon name="crown" size={18} /> نقل الملكية</button>
          </>
        )}
        <button className="btn btn-ghost" onClick={() => run(() => groupsApi.cancelVacation(groupId, member.user_id), 'تم إنهاء الإجازة')}><Icon name="calendar" size={18} /> إنهاء إجازة العضو</button>
        <button className="btn btn-danger" onClick={() => setConfirm('kick')}><Icon name="trash" size={18} /> إزالة من الجروب</button>
      </div>
    </Modal>
  );
}

export default function MembersTab({ groupId, isAdmin, isOwner, reloadGroup }) {
  const { user } = useAuth();
  const members = useAsync(() => groupsApi.members(groupId), [groupId]);
  const garden = useAsync(() => groupsApi.garden(groupId).catch(() => []), [groupId]);
  const [target, setTarget] = useState(null);
  const treeOf = Object.fromEntries((garden.data || []).map((g) => [g.user_id, g]));
  const order = { owner: 0, admin: 1, member: 2 };

  const changed = () => { members.reload(); garden.reload(); reloadGroup(); };

  return (
    <div className="stack">
      {isAdmin && <JoinRequests groupId={groupId} onChanged={changed} />}
      <Async state={members} skeleton={<SkeletonCard lines={4} h={200} />}>
        {(list) => (
          <div className="card appear">
            <div className="card-title"><h3><Icon name="users" size={20} /> الأعضاء</h3><span className="badge num">{list.length}</span></div>
            {list.length ? [...list].sort((a, b) => order[a.role] - order[b.role]).map((m) => {
              const t = treeOf[m.user_id];
              const manageable = isAdmin && m.role !== 'owner' && m.user_id !== user?.id && (isOwner || m.role === 'member');
              return (
                <div key={m.user_id} className="list-row">
                  <Avatar name={m.name} />
                  <div className="grow">
                    <strong>{m.name}{m.user_id === user?.id ? ' (أنت)' : ''}</strong>
                    <div className="row" style={{ gap: 6, marginTop: 2 }}>
                      <span className={`badge ${m.role === 'member' ? 'badge-muted' : 'badge-gold'}`}>{ROLE_LABEL[m.role]}</span>
                      {t && <span className="muted small">🌳 مستوى <span className="num">{t.level}</span>{t.state === 'sleepy' ? ' · نعسانة 😴' : ''}</span>}
                    </div>
                  </div>
                  {manageable && <button className="btn btn-icon" onClick={() => setTarget(m)} aria-label="إدارة"><Icon name="sliders" size={18} /></button>}
                </div>
              );
            }) : <EmptyState title="مفيش أعضاء" />}
          </div>
        )}
      </Async>
      {target && <ManageModal groupId={groupId} member={target} isOwner={isOwner} onClose={() => setTarget(null)} onChanged={changed} />}
    </div>
  );
}
