// فرقعة إيموجي صغيرة تطلع من مكان الزرار — تتفعّل كل ما قيمة trigger تزيد.
const PARTICLES = Array.from({ length: 10 }, (_, i) => {
  const a = (i / 10) * Math.PI * 2 + (i % 2 ? 0.2 : 0);
  const d = 46 + (i % 3) * 14;
  return { dx: Math.round(Math.cos(a) * d), dy: Math.round(Math.sin(a) * d) - 10, delay: (i % 4) * 25 };
});

export default function Burst({ trigger, emoji = '✨' }) {
  if (!trigger) return null;
  return (
    <span className="burst" key={trigger} aria-hidden="true">
      {PARTICLES.map((p, i) => (
        <i key={i} style={{ '--dx': `${p.dx}px`, '--dy': `${p.dy}px`, animationDelay: `${p.delay}ms` }}>{emoji}</i>
      ))}
    </span>
  );
}
