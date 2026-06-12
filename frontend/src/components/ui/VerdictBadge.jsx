export default function VerdictBadge({ verdict }) {
  const map = {
    'PROCEED':              { bg: '#22c55e15', border: '#22c55e30', text: '#22c55e', label: 'PROCEED' },
    'PROCEED WITH CAUTION': { bg: '#f59e0b15', border: '#f59e0b30', text: '#f59e0b', label: 'CAUTION' },
    'DO NOT PROCEED':       { bg: '#ef444415', border: '#ef444430', text: '#ef4444', label: 'DO NOT PROCEED' },
    'INVEST':               { bg: '#22c55e15', border: '#22c55e30', text: '#22c55e', label: 'INVEST' },
    'INVEST WITH CAUTION':  { bg: '#f59e0b15', border: '#f59e0b30', text: '#f59e0b', label: 'INVEST WITH CAUTION' },
    'STRONG INVEST':        { bg: '#0099FF15', border: '#0099FF30', text: '#0099FF', label: 'STRONG INVEST' },
    'PASS':                 { bg: '#ef444415', border: '#ef444430', text: '#ef4444', label: 'PASS' },
    'UNKNOWN':              { bg: '#77777715', border: '#77777730', text: '#777777', label: 'UNKNOWN' },
  }

  const style = map[verdict] || map['UNKNOWN']

  return (
    <span style={{
      background:   style.bg,
      border:       `1px solid ${style.border}`,
      color:        style.text,
      borderRadius: '99px',
      padding:      '4px 12px',
      fontSize:     '11px',
      fontWeight:   600,
      letterSpacing: '0.05em',
      textTransform: 'uppercase',
      whiteSpace:   'nowrap',
    }}>
      {style.label}
    </span>
  )
}