import { useMemo } from 'react';

// Visual stage derived ONLY from the real level returned by the backend (/trees/me).
export const TREE_STAGES = [
  { stage: 1, from: 1, name: 'بذرة' },
  { stage: 2, from: 5, name: 'شتلة' },
  { stage: 3, from: 15, name: 'شجرة صغيرة' },
  { stage: 4, from: 30, name: 'شجرة مزهرة' },
  { stage: 5, from: 60, name: 'شجرة معطاءة' },
];
export const stageOf = (level) => [...TREE_STAGES].reverse().find((s) => level >= s.from) || TREE_STAGES[0];

const CANOPY = {
  2: [[100, 100, 24], [82, 112, 18], [118, 112, 18]],
  3: [[100, 82, 30], [74, 100, 24], [126, 100, 24], [88, 116, 22], [114, 116, 22]],
  4: [[100, 66, 32], [70, 88, 28], [130, 88, 28], [82, 112, 26], [118, 112, 26], [100, 94, 28]],
  5: [[100, 56, 34], [66, 80, 30], [134, 80, 30], [78, 110, 28], [122, 110, 28], [100, 88, 32], [54, 106, 20], [146, 106, 20]],
};
const FRUITS = { 4: [[84, 82], [118, 76], [98, 108], [128, 100]], 5: [[78, 70], [122, 66], [96, 98], [134, 96], [64, 104], [112, 118]] };

export default function Tree({ level = 1, sleepy = false, size = 180, animate = true }) {
  const { stage } = stageOf(level);
  const trunkH = [0, 0, 44, 66, 86, 104][stage];
  const canopy = CANOPY[stage];
  const fruits = FRUITS[stage] || [];
  const key = useMemo(() => `${stage}-${sleepy}`, [stage, sleepy]);

  return (
    <svg key={key} width={size} height={size} viewBox="0 0 200 200" role="img"
      aria-label={sleepy ? 'شجرتك نعسانة، سجّل صلاة تصحّيها' : 'شجرتك صاحية'}
      style={{ filter: sleepy ? 'saturate(0.45) brightness(0.92)' : 'none', transition: 'filter 0.6s' }}>
      {stage === 5 && <circle cx="100" cy="90" r="82" fill="var(--gold)" opacity="0.12" />}
      <ellipse cx="100" cy="176" rx="64" ry="9" fill="var(--surface-2)" />
      <g style={animate && !sleepy ? { transformOrigin: '100px 176px', animation: 'grow 0.9s var(--ease) both' } : undefined}>
        {stage === 1 ? (
          <g>
            <path d="M100 176 C100 160 100 150 100 138" stroke="var(--primary-2)" strokeWidth="5" strokeLinecap="round" fill="none" />
            <ellipse cx="86" cy="136" rx="16" ry="8" transform="rotate(-28 86 136)" fill="var(--primary-2)" />
            <ellipse cx="114" cy="130" rx="16" ry="8" transform="rotate(28 114 130)" fill="var(--primary)" />
          </g>
        ) : (
          <>
            <path d={`M92 176 C94 ${176 - trunkH / 2} 96 ${176 - trunkH} 100 ${176 - trunkH} C104 ${176 - trunkH} 106 ${176 - trunkH / 2} 108 176 Z`} fill="#8b6b4a" />
            <g style={animate && !sleepy ? { transformOrigin: `100px ${176 - trunkH}px`, animation: 'sway 6s ease-in-out infinite' } : undefined}>
              {canopy.map(([cx, cy, r], i) => (
                <circle key={i} cx={cx} cy={cy + (stage === 2 ? 14 : 0) + (stage === 3 ? 8 : 0)} r={r} fill={i % 2 ? 'var(--primary)' : 'var(--primary-2)'} />
              ))}
              {fruits.map(([x, y], i) => (
                <circle key={i} cx={x} cy={y + (stage === 3 ? 8 : 0)} r={stage === 5 ? 4.5 : 3.5} fill={stage === 5 ? 'var(--gold)' : '#f6d8e0'} />
              ))}
            </g>
          </>
        )}
      </g>
      {sleepy && (
        <g fill="var(--text-2)" fontWeight="800" fontFamily="Cairo, sans-serif">
          <text x="140" y="44" fontSize="22">Z</text>
          <text x="156" y="28" fontSize="16">z</text>
          <text x="168" y="16" fontSize="12">z</text>
        </g>
      )}
    </svg>
  );
}
