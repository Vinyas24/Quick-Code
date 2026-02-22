import { useMemo } from 'react';

// Characters used in the matrix rain columns
const CHARS = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';

function getRandomChar() {
  return CHARS[Math.floor(Math.random() * CHARS.length)];
}

export default function MatrixRain() {
  const columns = useMemo(() => {
    const cols = [];
    const count = Math.floor(window.innerWidth / 38);
    for (let i = 0; i < count; i++) {
      const chars = Array.from({ length: Math.floor(Math.random() * 20) + 8 }, getRandomChar).join('');
      cols.push({
        id: i,
        left: `${(i / count) * 100}%`,
        chars,
        duration: `${Math.random() * 12 + 8}s`,
        delay: `${Math.random() * -20}s`,
        opacity: Math.random() * 0.4 + 0.1,
        fontSize: `${Math.floor(Math.random() * 6) + 11}px`,
      });
    }
    return cols;
  }, []);

  return (
    <div className="matrix-bg" aria-hidden="true">
      {columns.map((col) => (
        <span
          key={col.id}
          className="matrix-column"
          style={{
            left: col.left,
            animationDuration: col.duration,
            animationDelay: col.delay,
            opacity: col.opacity,
            fontSize: col.fontSize,
          }}
        >
          {col.chars}
        </span>
      ))}
    </div>
  );
}
