import { motion } from 'framer-motion';

// Lightweight SVG "route map": animated arcs between financial hubs. No WebGL, 60fps on low-end phones.
const hubs = [[90, 120], [210, 95], [250, 210], [330, 140], [420, 110], [470, 250], [160, 240], [380, 270]];
const routes = [[0, 1], [1, 3], [3, 4], [1, 2], [2, 6], [3, 7], [4, 5], [0, 6], [2, 5], [6, 7]];

export default function Globe() {
  return (
    <svg className="globe" viewBox="0 0 560 360" aria-hidden>
      {[...Array(9)].map((_, i) => (
        <ellipse key={i} cx="280" cy="180" rx={260 - i * 28} ry="150" fill="none" stroke="#ECEEF3" />
      ))}
      {routes.map(([a, b], i) => {
        const [x1, y1] = hubs[a]; const [x2, y2] = hubs[b];
        const d = `M${x1},${y1} Q${(x1 + x2) / 2},${Math.min(y1, y2) - 70} ${x2},${y2}`;
        return (
          <g key={i}>
            <motion.path d={d} fill="none" stroke="#3B5BFF" strokeWidth="1.5" strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }} whileInView={{ pathLength: 1, opacity: 0.8 }}
              transition={{ duration: 1.6, delay: i * 0.15, ease: 'easeInOut' }} viewport={{ once: true }} />
            <circle r="3" fill="#3B5BFF">
              <animateMotion dur={`${2.5 + (i % 4)}s`} repeatCount="indefinite" path={d} />
            </circle>
          </g>
        );
      })}
      {hubs.map(([x, y], i) => (
        <g key={i}>
          <motion.circle cx={x} cy={y} r="14" fill="#3B5BFF" opacity="0.12" animate={{ scale: [1, 1.8, 1], opacity: [0.18, 0, 0.18] }} transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.3 }} style={{ originX: `${x}px`, originY: `${y}px` }} />
          <circle cx={x} cy={y} r="4.5" fill="#0A0A0B" />
        </g>
      ))}
    </svg>
  );
}
