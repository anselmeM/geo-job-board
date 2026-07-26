export default function SimpleLineChart({ data = [], dataKey = 'views', color = '#3B82F6' }) {
  if (!data.length) return null

  const max = Math.max(...data.map((d) => d[dataKey] || 0), 1)

  return (
    <div className="flex items-end gap-px h-32">
      {data.map((entry, i) => {
        const value = entry[dataKey] || 0
        const pct = (value / max) * 100
        return (
          <div
            key={i}
            className="flex-1 min-w-0"
            title={`${entry.date}: ${value}`}
          >
            <div
              className="w-full rounded-t-sm transition-all duration-300"
              style={{
                height: `${pct}%`,
                backgroundColor: color,
                minHeight: value > 0 ? 2 : 0,
              }}
            />
          </div>
        )
      })}
    </div>
  )
}
