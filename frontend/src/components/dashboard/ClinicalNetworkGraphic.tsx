import { motion } from 'framer-motion'

const nodes = [
  { id: 'trial', x: 200, y: 200, r: 22, label: 'Trial' },
  { id: 'site-a', x: 80, y: 90, r: 14, label: 'Site' },
  { id: 'site-b', x: 340, y: 80, r: 14, label: 'Site' },
  { id: 'site-c', x: 60, y: 320, r: 14, label: 'Site' },
  { id: 'site-d', x: 350, y: 330, r: 14, label: 'Site' },
  { id: 'patient-1', x: 140, y: 30, r: 6 },
  { id: 'patient-2', x: 20, y: 130, r: 6 },
  { id: 'patient-3', x: 390, y: 140, r: 6 },
  { id: 'patient-4', x: 10, y: 380, r: 6 },
  { id: 'patient-5', x: 120, y: 390, r: 6 },
  { id: 'patient-6', x: 380, y: 390, r: 6 },
]

const edges: [string, string][] = [
  ['trial', 'site-a'],
  ['trial', 'site-b'],
  ['trial', 'site-c'],
  ['trial', 'site-d'],
  ['site-a', 'patient-1'],
  ['site-a', 'patient-2'],
  ['site-b', 'patient-3'],
  ['site-c', 'patient-4'],
  ['site-c', 'patient-5'],
  ['site-d', 'patient-6'],
]

function findNode(id: string) {
  return nodes.find((n) => n.id === id)!
}

export function ClinicalNetworkGraphic() {
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="edgeGradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#6366F1" stopOpacity="0.15" />
        </linearGradient>
      </defs>

      {edges.map(([a, b], i) => {
        const na = findNode(a)
        const nb = findNode(b)
        return (
          <motion.line
            key={i}
            x1={na.x}
            y1={na.y}
            x2={nb.x}
            y2={nb.y}
            stroke="url(#edgeGradient)"
            strokeWidth={1.5}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.2, delay: 0.15 * i, ease: 'easeOut' }}
          />
        )
      })}

      <circle cx={200} cy={200} r={60} fill="url(#coreGlow)" opacity={0.5} />

      {nodes.map((n, i) => (
        <motion.g
          key={n.id}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.15 * i + 0.3, ease: 'backOut' }}
        >
          <motion.circle
            cx={n.x}
            cy={n.y}
            r={n.r}
            fill={n.id === 'trial' ? '#38BDF8' : '#0D1B2A'}
            stroke={n.id === 'trial' ? '#7dd3fc' : '#38BDF8'}
            strokeWidth={n.id === 'trial' ? 0 : 1.5}
            animate={n.id === 'trial' ? { scale: [1, 1.06, 1] } : undefined}
            transition={n.id === 'trial' ? { duration: 3, repeat: Infinity, ease: 'easeInOut' } : undefined}
          />
        </motion.g>
      ))}
    </svg>
  )
}
