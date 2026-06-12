import { useState, useEffect } from 'react'

export default function TypewriterEffect({ text = '', speed = 12, onComplete }) {
  const [displayed, setDisplayed] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    setDisplayed('')
    setDone(false)
    if (!text) return

    let i = 0
    const interval = setInterval(() => {
      if (i < text.length) {
        setDisplayed(text.slice(0, i + 1))
        i++
      } else {
        clearInterval(interval)
        setDone(true)
        onComplete?.()
      }
    }, speed)

    return () => clearInterval(interval)
  }, [text, speed])

  return (
    <span>
      {displayed}
      {!done && (
        <span
          style={{
            display: 'inline-block',
            width: '2px',
            height: '1em',
            background: '#0099FF',
            marginLeft: '2px',
            verticalAlign: 'text-bottom',
            animation: 'pulse 1s ease-in-out infinite',
          }}
        />
      )}
    </span>
  )
}