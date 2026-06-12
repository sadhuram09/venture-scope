export default function Spotlight() {
  return (
    <>
      {/* Wide diffuse base */}
      <div style={{
        position: 'fixed',
        bottom: '-300px', left: '50%',
        transform: 'translateX(-50%)',
        width: '1000px', height: '800px',
        background: 'radial-gradient(ellipse at 50% 90%, rgba(0,100,200,0.12) 0%, rgba(0,80,160,0.04) 50%, transparent 70%)',
        pointerEvents: 'none', zIndex: 0,
        filter: 'blur(60px)',
      }} />
      {/* Tight bright column */}
      <div style={{
        position: 'fixed',
        bottom: '-100px', left: '50%',
        transform: 'translateX(-50%)',
        width: '200px', height: '600px',
        background: 'linear-gradient(to top, rgba(0,153,255,0.18) 0%, rgba(0,153,255,0.04) 60%, transparent 100%)',
        pointerEvents: 'none', zIndex: 0,
        filter: 'blur(30px)',
      }} />
      {/* Horizon line glow */}
      <div style={{
        position: 'fixed',
        bottom: 0, left: '50%',
        transform: 'translateX(-50%)',
        width: '600px', height: '1px',
        background: 'linear-gradient(90deg, transparent 0%, rgba(0,153,255,0.5) 50%, transparent 100%)',
        pointerEvents: 'none', zIndex: 0,
        boxShadow: '0 0 40px 8px rgba(0,153,255,0.15)',
      }} />
    </>
  )
}