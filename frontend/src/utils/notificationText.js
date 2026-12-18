// Arabic texts for the notification types the backend actually emits.
const TEXT = {
  join_approved: { icon: 'check', text: 'تمت الموافقة على طلب انضمامك للجروب' },
  join_rejected: { icon: 'x', text: 'للأسف تم رفض طلب انضمامك للجروب' },
  buddy_request: { icon: 'heart', text: 'وصلك طلب صحبة جديد' },
  buddy_accepted: { icon: 'heart', text: 'تم قبول طلب الصحبة بتاعك' },
  dua_amen: { icon: 'hands', text: 'حد قال آمين على دعائك 🤲' },
  message: { icon: 'send', text: 'وصلتك رسالة من صاحبك 💌' },
  excuse_accepted: { icon: 'check', text: 'تم قبول عذرك وإلغاء العقوبة' },
  excuse_rejected: { icon: 'alert', text: 'تم رفض عذرك، العقوبة رجعت منتظرة' },
};

export function describeNotification(n) {
  const t = TEXT[n.type];
  if (!t) return { icon: 'bell', text: 'لديك إشعار جديد', groupId: n.data?.group_id };
  const text = n.type === 'message' && n.data?.from_name ? `${n.data.from_name} بعتلك رسالة 💌` : t.text;
  return { ...t, text, groupId: n.data?.group_id, fromId: n.data?.from, type: n.type };
}
