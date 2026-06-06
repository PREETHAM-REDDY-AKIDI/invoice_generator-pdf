export default function StatsCard({ title, value, icon: Icon, trend, trendLabel, loading }) {
  if (loading) {
    return (
      <div className="card stat-card" style={{ padding: 24 }}>
        <div className="skeleton" style={{ width: 80, height: 12, marginBottom: 12 }} />
        <div className="skeleton" style={{ width: 120, height: 32, marginBottom: 8 }} />
        <div className="skeleton" style={{ width: 100, height: 14 }} />
      </div>
    );
  }

  const isPositive = trend > 0;
  const trendColor = isPositive ? 'var(--color-accent-400)' : 'var(--color-danger-400)';

  return (
    <div className="card stat-card" style={{ padding: 24 }} id={`stat-${title?.toLowerCase().replace(/\s+/g, '-')}`}>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          marginBottom: 16,
        }}
      >
        <span
          style={{
            fontSize: 13,
            fontWeight: 500,
            color: 'var(--color-surface-700)',
            letterSpacing: '0.01em',
          }}
        >
          {title}
        </span>
        {Icon && (
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 'var(--radius-md)',
              background: 'rgba(16, 185, 129, 0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-accent-400)',
            }}
          >
            <Icon size={18} weight="bold" />
          </div>
        )}
      </div>

      <div
        style={{
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: '-0.02em',
          lineHeight: 1.1,
          marginBottom: 8,
        }}
      >
        {value}
      </div>

      {(trend !== undefined || trendLabel) && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 12,
            fontWeight: 500,
          }}
        >
          {trend !== undefined && (
            <span
              style={{
                color: trendColor,
                fontFamily: 'var(--font-mono)',
                fontWeight: 600,
              }}
            >
              {isPositive ? '+' : ''}{trend}%
            </span>
          )}
          {trendLabel && (
            <span style={{ color: 'var(--color-surface-600)' }}>
              {trendLabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
