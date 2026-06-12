export default function SkeletonRow({ cols = 5 }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} style={{ padding: '20px 24px' }}>
          <div style={{
            height: '16px',
            borderRadius: '8px',
            background: 'linear-gradient(90deg, #ffffff05 25%, #ffffff10 50%, #ffffff05 75%)',
            backgroundSize: '200% 100%',
            animation: 'shimmer 1.5s infinite',
            width: i === 0 ? '60%' : i === cols - 1 ? '40%' : '80%',
          }} />
        </td>
      ))}
    </tr>
  )
}