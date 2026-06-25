interface Props {
  name: string; letter: string; color: string
  meta?: string; done?: boolean
  onCheck?: () => void; onClick?: () => void
}

export default function HabitRow({ name, letter, color, meta, done, onCheck, onClick }: Props) {
  return (
    <div className="habit-row" onClick={onClick}>
      <div className="h-ltr" style={{ background: color + '22', color }}>{letter}</div>
      <div className="h-info">
        <div className="h-name">{name}</div>
        {meta && <div className="h-meta">{meta}</div>}
      </div>
      {onCheck !== undefined && (
        <button className={`check ${done ? 'done' : ''}`}
          style={done ? { background: color, borderColor: color } : {}}
          onClick={e => { e.stopPropagation(); onCheck() }}
          aria-label={done ? 'Mark incomplete' : 'Mark complete'}>
          {done && (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          )}
        </button>
      )}
    </div>
  )
}
