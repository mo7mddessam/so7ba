import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import GroupPicker from '../../components/GroupPicker.jsx';
import NoGroup from '../../components/NoGroup.jsx';
import Icon from '../../components/Icon.jsx';
import Avatar from '../../components/Avatar.jsx';
import Burst from '../../components/Burst.jsx';
import { Async, EmptyState, SkeletonCard } from '../../components/States.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useGroups } from '../../context/GroupsContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { buddyApi, cheerApi, duasApi, groupsApi, messagesApi } from '../../api/index.js';
import { EMOJIS, PRAYERS } from '../../utils/constants.js';
import { dateAr, relativeTime } from '../../utils/format.js';

const DUA_IDEAS = ['اللهم اغفر لنا', 'اللهم ثبّتنا على الصلاة', 'اللهم اشفِ مرضانا', 'اللهم ارزقنا الفردوس الأعلى'];
const QUICK = ['صلّيت؟ ⏰', 'يلا نصلي جماعة 🕌', 'تقبّل الله منك 🤲', 'ماشاء الله 🌟', 'جزاك الله خيرًا 💚'];

const bump = (set, id) => set((m) => ({ ...m, [id]: (m[id] || 0) + 1 }));

/* ---------------- الأدعية ---------------- */
function Duas({ group }) {
  const { user } = useAuth();
  const toast = useToast();
  const state = useAsync(() => duasApi.list(group.id), [group.id]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [bursts, setBursts] = useState({});
  const [published, setPublished] = useState(0);
  const isAdmin = group.role !== 'member';

  const add = async (e) => {
    e.preventDefault();
    const t = text.trim();
    if (t.length < 2) return toast.error('الدعاء لازم يكون حرفين على الأقل');
    setBusy(true);
    try { await duasApi.add(group.id, t); setText(''); setPublished((n) => n + 1); toast.success('تم نشر الدعاء 🤲'); await state.reload(); } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };
  const amen = async (d) => {
    if (d.said_amen) return;
    bump(setBursts, d.id);
    state.setData((l) => l.map((x) => (x.id === d.id ? { ...x, said_amen: true, amens: x.amens + 1 } : x)));
    try { await duasApi.amen(group.id, d.id); } catch (err) { toast.error(err.message); state.reload(); }
  };
  const remove = async (d) => {
    try { await duasApi.remove(group.id, d.id); await state.reload(); } catch (err) { toast.error(err.message); }
  };

  return (
    <div className="stack pane">
      <form className="card stack-sm no-lift" onSubmit={add}>
        <h3><Icon name="hands" size={20} /> اكتب دعاء لصحبتك</h3>
        <div className="quick-chips">
          {DUA_IDEAS.map((d) => <button type="button" key={d} className="chip" onClick={() => setText(d)}>{d}</button>)}
        </div>
        <textarea className="textarea" maxLength={300} value={text} onChange={(e) => setText(e.target.value)} placeholder="اللهم…" />
        <div className="row-between">
          <span className="field-hint num">{text.length}/300</span>
          <button className="btn btn-sm" disabled={busy || !text.trim()} style={{ position: 'relative' }}>
            <Burst trigger={published} emoji="🤲" />
            {busy ? <span className="spinner" /> : <><Icon name="send" size={16} /> نشر</>}
          </button>
        </div>
      </form>
      <Async state={state} skeleton={<SkeletonCard lines={3} />}>
        {(list) => list.length ? (
          <ul className="stack">
            {list.map((d, i) => (
              <li key={d.id} className="card dua appear" style={{ animationDelay: `${i * 50}ms` }}>
                <div className="row"><Avatar name={d.name} size="sm" /><strong className="grow">{d.name}</strong>
                  {(isAdmin || d.user_id === user?.id) && <button className="btn btn-icon" style={{ width: 34, height: 34 }} onClick={() => remove(d)} aria-label="حذف"><Icon name="trash" size={15} /></button>}
                </div>
                <p className="dua-text">{d.text}</p>
                <button className={`btn btn-sm amen-btn ${d.said_amen ? 'btn-soft said' : 'btn-gold'}`} disabled={d.said_amen} onClick={() => amen(d)}>
                  <Burst trigger={bursts[d.id]} emoji="🤲" />
                  🤲 {d.said_amen ? 'قلت آمين' : 'آمين'} · <span className="num">{d.amens}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : <div className="card"><EmptyState icon="hands" title="لسه مفيش أدعية" /></div>}
      </Async>
    </div>
  );
}

/* ---------------- التشجيع ---------------- */
function Cheer({ group }) {
  const { user } = useAuth();
  const toast = useToast();
  const members = useAsync(() => groupsApi.members(group.id), [group.id]);
  const mine = useAsync(() => cheerApi.mine(group.id), [group.id]);
  const [sent, setSent] = useState({});
  const [bursts, setBursts] = useState({});

  const send = async (m, emoji) => {
    bump(setBursts, m.user_id);
    try { await cheerApi.send(group.id, m.user_id, emoji); setSent((s) => ({ ...s, [m.user_id]: emoji })); toast.success(`وصل تشجيعك لـ ${m.name} ${emoji}`); } catch (e) {
      if (e.status === 409) setSent((s) => ({ ...s, [m.user_id]: s[m.user_id] || '✔' }));
      toast.error(e.message);
    }
  };

  return (
    <div className="stack pane">
      <div className="card no-lift">
        <div className="card-title"><h3><Icon name="heart" size={20} /> شجّع أصحابك</h3></div>
        <Async state={members} skeleton={<SkeletonCard lines={3} />}>
          {(list) => list.filter((m) => m.user_id !== user?.id).map((m, i) => (
            <div key={m.user_id} className="list-row cheer-row appear" style={{ animationDelay: `${i * 45}ms` }}>
              <Avatar name={m.name} />
              <strong className="grow">{m.name}</strong>
              <Burst trigger={bursts[m.user_id]} emoji={sent[m.user_id] && sent[m.user_id] !== '✔' ? sent[m.user_id] : '💚'} />
              {sent[m.user_id] ? <span className="badge sent-badge"><Icon name="check" size={14} /> {sent[m.user_id] !== '✔' && sent[m.user_id]} تم اليوم</span> : (
                <div className="row" style={{ gap: 4 }}>{EMOJIS.map((e) => <button key={e} className="emoji-btn" onClick={() => send(m, e)} aria-label={`إرسال ${e}`}>{e}</button>)}</div>
              )}
            </div>
          ))}
        </Async>
      </div>
      <Async state={mine} skeleton={<SkeletonCard lines={2} />}>
        {(list) => (
          <div className="card no-lift">
            <div className="card-title"><h3>تشجيع وصلك</h3></div>
            {list.length ? list.map((c, i) => (
              <div key={i} className="list-row appear" style={{ animationDelay: `${i * 40}ms` }}><span style={{ fontSize: '1.5rem' }}>{c.emoji}</span><strong className="grow">{c.from}</strong><span className="muted small">{dateAr(c.date)}</span></div>
            )) : <div className="chat-empty">💚</div>}
          </div>
        )}
      </Async>
    </div>
  );
}

/* ---------------- الرسائل ---------------- */
function Chat({ group, peer, onRead }) {
  const { user } = useAuth();
  const toast = useToast();
  const thread = useAsync(() => messagesApi.thread(group.id, peer.user_id), [group.id, peer.user_id]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [flying, setFlying] = useState(0);
  const [fresh, setFresh] = useState(new Set());
  const log = useRef(null);
  const { reload } = thread;

  useEffect(() => { const id = window.setInterval(reload, 8000); return () => window.clearInterval(id); }, [reload]);
  useEffect(() => { onRead?.(); }, [thread.data?.length]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [thread.data?.length]);

  const send = async (value) => {
    const t = (value ?? text).trim();
    if (!t || busy) return;
    setBusy(true); setFlying((n) => n + 1);
    try {
      const m = await messagesApi.send(group.id, peer.user_id, t);
      setFresh((s) => new Set(s).add(m.id));
      thread.setData((l) => [...(l || []), m]);
      setText('');
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  return (
    <div className="card chat appear no-lift">
      <div className="row"><Avatar name={peer.name} /><strong className="grow">{peer.name}</strong></div>
      <div className="chat-log" ref={log}>
        {thread.loading && !thread.data ? <SkeletonCard lines={2} /> : (thread.data || []).length ? thread.data.map((m) => (
          <div key={m.id} className={`bubble ${m.from_id === user?.id ? 'me' : 'them'} ${fresh.has(m.id) ? 'fresh' : ''}`}>
            {m.text}
            <time>{relativeTime(m.created_at)}</time>
          </div>
        )) : <div className="chat-empty">💌</div>}
      </div>
      <div className="quick-chips">
        {QUICK.map((q) => <button key={q} className="chip" disabled={busy} onClick={() => send(q)}>{q}</button>)}
      </div>
      <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <input className="input" maxLength={280} value={text} onChange={(e) => setText(e.target.value)} placeholder="اكتب رسالة…" />
        <button className={`btn send-btn ${busy ? 'go' : ''}`} key={flying} disabled={!text.trim() || busy} aria-label="إرسال">
          <Icon name="send" size={20} />
        </button>
      </form>
    </div>
  );
}

function Messages({ group, initialWith, onUnread }) {
  const { user } = useAuth();
  const members = useAsync(() => groupsApi.members(group.id), [group.id]);
  const inbox = useAsync(() => messagesApi.inbox(group.id), [group.id]);
  const buddy = useAsync(() => buddyApi.get(group.id), [group.id]);
  const [peerId, setPeerId] = useState(initialWith || null);

  useEffect(() => { const id = window.setInterval(inbox.reload, 15000); return () => window.clearInterval(id); }, [inbox.reload]);
  const unreadOf = Object.fromEntries((inbox.data || []).map((c) => [c.user_id, c.unread]));
  useEffect(() => { onUnread?.(Object.values(unreadOf).reduce((a, b) => a + b, 0)); }, [inbox.data]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="stack pane">
      <Async state={members} skeleton={<SkeletonCard lines={2} />}>
        {(list) => {
          const others = list.filter((m) => m.user_id !== user?.id);
          if (!others.length) return <div className="card"><EmptyState icon="users" title="لسه مفيش حد معاك في الجروب" /></div>;
          const buddyId = buddy.data?.buddy?.id;
          const sorted = [...others].sort((a, b) => (b.user_id === buddyId) - (a.user_id === buddyId) || (unreadOf[b.user_id] || 0) - (unreadOf[a.user_id] || 0));
          const peer = others.find((m) => m.user_id === peerId);
          return (
            <>
              <div className="person-pick">
                {sorted.map((m) => (
                  <button key={m.user_id} className={`person ${peerId === m.user_id ? 'on' : ''} ${m.user_id === buddyId ? 'buddy' : ''}`} onClick={() => setPeerId(m.user_id)}>
                    <Avatar name={m.name} />
                    <small>{m.name.split(' ')[0]}</small>
                    {unreadOf[m.user_id] > 0 && <span className="tab-dot">{unreadOf[m.user_id]}</span>}
                  </button>
                ))}
              </div>
              {peer ? <Chat key={peer.user_id} group={group} peer={peer} onRead={inbox.reload} /> : <div className="card"><div className="chat-empty">💌</div></div>}
            </>
          );
        }}
      </Async>
    </div>
  );
}

/* ---------------- الأصحاب ---------------- */
function Buddies({ group, goMessage }) {
  const { user } = useAuth();
  const toast = useToast();
  const buddy = useAsync(() => buddyApi.get(group.id), [group.id]);
  const members = useAsync(() => groupsApi.members(group.id), [group.id]);
  const [busy, setBusy] = useState('');
  const [bursts, setBursts] = useState({});

  const run = async (id, fn, msg) => {
    setBusy(id);
    try { await fn(); bump(setBursts, id); toast.success(msg); await buddy.reload(); } catch (e) { toast.error(e.message); } finally { setBusy(''); }
  };

  return (
    <Async state={buddy} skeleton={<SkeletonCard lines={3} />}>
      {(b) => {
        const pendingIds = new Set([...b.incoming, ...b.outgoing].map((x) => x.id));
        return (
          <div className="stack pane">
            <div className="card no-lift">
              <div className="card-title"><h3><Icon name="heart" size={20} /> صاحبي في الجروب</h3></div>
              {b.buddy ? (
                <div className="stack-sm">
                  <div className="row"><Avatar name={b.buddy.name} /><div className="grow"><strong>{b.buddy.name}</strong>
                    <div className="row" style={{ gap: 6, marginTop: 6 }}>
                      {PRAYERS.map((p) => <span key={p.key} className="stack-sm center" style={{ gap: 2, alignItems: 'center' }}><span className={`mini-dot lg ${b.buddy.today[p.key] ? 'on' : ''}`} /><span className="small muted">{p.name}</span></span>)}
                    </div></div></div>
                  <div className="row wrap" style={{ gap: 8 }}>
                    <button className="btn btn-sm" onClick={() => goMessage(b.buddy.id)}><Icon name="send" size={16} /> ابعتله رسالة</button>
                    <button className="btn btn-sm btn-danger" disabled={busy === 'rm'} onClick={() => run('rm', () => buddyApi.remove(group.id, b.buddy.id), 'تم إنهاء الصحبة')}>إنهاء الصحبة</button>
                  </div>
                </div>
              ) : <div className="chat-empty">🤝</div>}
            </div>

            {b.incoming.length > 0 && (
              <div className="card no-lift"><div className="card-title"><h3>طلبات صحبة وصلتك</h3></div>
                {b.incoming.map((r) => (
                  <div key={r.id} className="list-row appear"><Avatar name={r.name} /><strong className="grow">{r.name}</strong>
                    <button className="btn btn-sm" style={{ position: 'relative' }} disabled={busy === r.id} onClick={() => run(r.id, () => buddyApi.accept(group.id, r.id), 'بقيتوا أصحاب 🤝')}><Burst trigger={bursts[r.id]} emoji="🤝" />قبول</button>
                    <button className="btn btn-sm btn-danger" disabled={busy === r.id} onClick={() => run(r.id, () => buddyApi.remove(group.id, r.id), 'تم رفض الطلب')}>رفض</button>
                  </div>
                ))}
              </div>
            )}
            {b.outgoing.length > 0 && (
              <div className="card no-lift"><div className="card-title"><h3>طلبات أرسلتها</h3></div>
                {b.outgoing.map((r) => (
                  <div key={r.id} className="list-row appear"><Avatar name={r.name} /><strong className="grow">{r.name}</strong><span className="badge badge-muted">منتظر</span>
                    <button className="btn btn-sm btn-ghost" disabled={busy === r.id} onClick={() => run(r.id, () => buddyApi.remove(group.id, r.id), 'تم إلغاء الطلب')}>إلغاء</button>
                  </div>
                ))}
              </div>
            )}

            {!b.buddy && (
              <div className="card no-lift"><div className="card-title"><h3>اطلب صحبة</h3></div>
                <Async state={members} skeleton={<SkeletonCard lines={2} />}>
                  {(list) => list.filter((m) => m.user_id !== user?.id && !pendingIds.has(m.user_id)).map((m, i) => (
                    <div key={m.user_id} className="list-row appear" style={{ animationDelay: `${i * 45}ms` }}><Avatar name={m.name} /><strong className="grow">{m.name}</strong>
                      <button className="btn btn-sm btn-soft" style={{ position: 'relative' }} disabled={busy === m.user_id} onClick={() => run(m.user_id, () => buddyApi.request(group.id, m.user_id), 'تم إرسال الطلب')}><Burst trigger={bursts[m.user_id]} emoji="💚" />طلب صحبة</button>
                    </div>
                  ))}
                </Async>
              </div>
            )}
          </div>
        );
      }}
    </Async>
  );
}

/* ---------------- النشاط ---------------- */
function Feed({ group }) {
  const duas = useAsync(() => duasApi.list(group.id), [group.id]);
  return (
    <div className="stack pane">
      <Async state={duas} skeleton={<SkeletonCard lines={3} />}>
        {(list) => (
          <div className="card no-lift"><div className="card-title"><h3><Icon name="hands" size={20} /> أحدث الأدعية</h3></div>
            {list.length ? list.slice(0, 5).map((d, i) => (
              <div key={d.id} className="feed-item appear" style={{ animationDelay: `${i * 50}ms` }}><Avatar name={d.name} size="sm" /><div className="grow"><strong className="small">{d.name} دعا:</strong><p>{d.text}</p><span className="small muted">🤲 <span className="num">{d.amens}</span> آمين</span></div></div>
            )) : <div className="chat-empty">🤲</div>}
          </div>
        )}
      </Async>
    </div>
  );
}

const TABS = [
  { key: 'feed', label: 'النشاط', icon: 'star' },
  { key: 'duas', label: 'الأدعية', icon: 'hands' },
  { key: 'cheer', label: 'التشجيع', icon: 'heart' },
  { key: 'messages', label: 'الرسائل', icon: 'send' },
  { key: 'buddy', label: 'الأصحاب', icon: 'users' },
];

export default function Social() {
  const { active, setActiveId } = useGroups();
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState(TABS.some((t) => t.key === params.get('tab')) ? params.get('tab') : 'feed');
  const [peer, setPeer] = useState(params.get('with'));
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    const g = params.get('group');
    if (g && active?.id !== g) setActiveId?.(g);
    if (params.toString()) setParams({}, { replace: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const goMessage = (userId) => { setPeer(userId); setTab('messages'); };

  return (
    <div className="stack">
      <div className="page-head"><h1><Icon name="heart" size={26} /> الصحبة</h1></div>
      <GroupPicker />
      {!active ? <NoGroup /> : (
        <>
          <div className="tabs social-tabs" role="tablist">
            {TABS.map((t) => (
              <button key={t.key} role="tab" aria-selected={tab === t.key} className={`tab ${tab === t.key ? 'on' : ''}`} onClick={() => setTab(t.key)}>
                <Icon name={t.icon} size={16} /> {t.label}
                {t.key === 'messages' && unread > 0 && <span className="tab-dot">{unread}</span>}
              </button>
            ))}
          </div>
          {tab === 'feed' && <Feed key={active.id} group={active} />}
          {tab === 'duas' && <Duas key={active.id} group={active} />}
          {tab === 'cheer' && <Cheer key={active.id} group={active} />}
          {tab === 'messages' && <Messages key={`${active.id}-${peer}`} group={active} initialWith={peer} onUnread={setUnread} />}
          {tab === 'buddy' && <Buddies key={active.id} group={active} goMessage={goMessage} />}
        </>
      )}
    </div>
  );
}
