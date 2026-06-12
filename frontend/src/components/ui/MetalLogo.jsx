export default function MetalLogo({ size = 32 }) {
  const id = `metal-${size}`
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
      <defs>
        <linearGradient id={`${id}-grad1`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%"   stopColor="#ffffff" stopOpacity="1" />
          <stop offset="30%"  stopColor="#a0c8ff" stopOpacity="1" />
          <stop offset="60%"  stopColor="#0099FF" stopOpacity="1" />
          <stop offset="100%" stopColor="#003366" stopOpacity="1" />
        </linearGradient>
        <linearGradient id={`${id}-grad2`} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%"   stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="40%"  stopColor="#66b3ff" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#0066cc" stopOpacity="1" />
        </linearGradient>
        <filter id={`${id}-glow`}>
          <feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={`${id}-shadow`}>
          <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#0099FF" floodOpacity="0.6" />
        </filter>
      </defs>

      {/* Top shape — white/silver */}
      <path
        d="M8 6 L28 6 L22 18 L8 6Z"
        fill={`url(#${id}-grad1)`}
        filter={`url(#${id}-shadow)`}
        style={{ opacity: 0.95 }}
      />
      {/* Bottom shape — dark blue with glow */}
      <path
        d="M12 20 L26 14 L20 34 L12 20Z"
        fill={`url(#${id}-grad2)`}
        filter={`url(#${id}-glow)`}
        style={{ opacity: 0.9 }}
      />
      {/* Inner highlight */}
      <path
        d="M14 8 L22 8 L18 15 Z"
        fill="white"
        opacity="0.3"
      />
    </svg>
  )
}