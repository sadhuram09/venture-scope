export default function AnimatedTextGradient({ children, className = '' }) {
  return (
    <span
      className={className}
      style={{
        background: 'linear-gradient(135deg, #ffffff 0%, #0099FF 50%, #ffffff 100%)',
        backgroundSize: '200% auto',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        animation: 'gradientShift 4s linear infinite',
      }}
    >
      {children}
      <style>{`
        @keyframes gradientShift {
          0%   { background-position: 0% center; }
          100% { background-position: 200% center; }
        }
      `}</style>
    </span>
  )
}