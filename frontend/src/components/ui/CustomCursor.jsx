import { useEffect, useRef } from 'react'

export default function CustomCursor() {
  const cursorRef = useRef(null)
  const pos = useRef({ x: 0, y: 0 })
  const current = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const move = (e) => {
      pos.current = { x: e.clientX, y: e.clientY }
    }
    window.addEventListener('mousemove', move)

    let frame
    const animate = () => {
      current.current.x += (pos.current.x - current.current.x) * 0.12
      current.current.y += (pos.current.y - current.current.y) * 0.12
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate(${current.current.x - 12}px, ${current.current.y - 12}px)`
      }
      frame = requestAnimationFrame(animate)
    }
    animate()

    return () => {
      window.removeEventListener('mousemove', move)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <>
      <style>{`* { cursor: none !important; }`}</style>
      <div ref={cursorRef} style={{
        position: 'fixed',
        top: 0, left: 0,
        width: '24px', height: '24px',
        pointerEvents: 'none',
        zIndex: 99999,
        mixBlendMode: 'difference',
      }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M4 4L20 12L12 14L9 20L4 4Z"
            fill="white"
            stroke="white"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </>
  )
}