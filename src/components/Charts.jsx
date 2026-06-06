import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useTheme } from '../context/ThemeContext';

const SAMPLE_MONTHLY_DATA = [
  { month: 'Jan', revenue: 4200, invoices: 12 },
  { month: 'Feb', revenue: 5800, invoices: 16 },
  { month: 'Mar', revenue: 4900, invoices: 14 },
  { month: 'Apr', revenue: 7200, invoices: 20 },
  { month: 'May', revenue: 6400, invoices: 18 },
  { month: 'Jun', revenue: 8100, invoices: 23 },
  { month: 'Jul', revenue: 7600, invoices: 21 },
  { month: 'Aug', revenue: 9200, invoices: 26 },
  { month: 'Sep', revenue: 8800, invoices: 24 },
  { month: 'Oct', revenue: 10500, invoices: 29 },
  { month: 'Nov', revenue: 9800, invoices: 27 },
  { month: 'Dec', revenue: 11200, invoices: 31 },
];

function CustomTooltip({ active, payload, label, formatter }) {
  if (!active || !payload?.length) return null;

  return (
    <div
      style={{
        background: 'var(--color-surface-100)',
        border: '1px solid var(--color-surface-300)',
        borderRadius: 'var(--radius-md)',
        padding: '10px 14px',
        boxShadow: 'var(--shadow-elevated)',
        fontSize: 13,
      }}
    >
      <div
        style={{
          fontWeight: 600,
          marginBottom: 4,
          color: 'var(--color-surface-900)',
        }}
      >
        {label}
      </div>
      {payload.map((entry, i) => (
        <div
          key={i}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            color: entry.color,
            fontFamily: 'var(--font-mono)',
            fontSize: 12,
            fontWeight: 500,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: entry.color,
              flexShrink: 0,
            }}
          />
          {formatter ? formatter(entry.value) : entry.value}
        </div>
      ))}
    </div>
  );
}

export function RevenueChart({ data }) {
  const { theme } = useTheme();
  const chartData = data?.length ? data : SAMPLE_MONTHLY_DATA;
  const gridColor = theme === 'dark' ? 'rgba(38, 48, 82, 0.5)' : 'rgba(226, 229, 237, 0.8)';
  const textColor = theme === 'dark' ? '#6b7394' : '#5e6687';

  return (
    <div className="card" style={{ padding: 24 }} id="revenue-chart">
      <h3
        style={{
          fontSize: 15,
          fontWeight: 600,
          marginBottom: 20,
          letterSpacing: '-0.01em',
        }}
      >
        Monthly Revenue
      </h3>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 11, fill: textColor }}
              tickLine={false}
              axisLine={{ stroke: gridColor }}
            />
            <YAxis
              tick={{ fontSize: 11, fill: textColor, fontFamily: 'var(--font-mono)' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
            />
            <Tooltip
              content={
                <CustomTooltip
                  formatter={(v) => `$${v.toLocaleString()}`}
                />
              }
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#10b981"
              strokeWidth={2}
              fill="url(#revenueGradient)"
              dot={false}
              activeDot={{
                r: 5,
                fill: '#10b981',
                stroke: 'var(--color-surface-100)',
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function InvoiceCountChart({ data }) {
  const { theme } = useTheme();
  const chartData = data?.length ? data : SAMPLE_MONTHLY_DATA;
  const gridColor = theme === 'dark' ? 'rgba(38, 48, 82, 0.5)' : 'rgba(226, 229, 237, 0.8)';
  const textColor = theme === 'dark' ? '#6b7394' : '#5e6687';

  return (
    <div className="card" style={{ padding: 24 }} id="invoice-count-chart">
      <h3
        style={{
          fontSize: 15,
          fontWeight: 600,
          marginBottom: 20,
          letterSpacing: '-0.01em',
        }}
      >
        Invoice Activity
      </h3>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 11, fill: textColor }}
              tickLine={false}
              axisLine={{ stroke: gridColor }}
            />
            <YAxis
              tick={{ fontSize: 11, fill: textColor, fontFamily: 'var(--font-mono)' }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar
              dataKey="invoices"
              fill="#10b981"
              radius={[4, 4, 0, 0]}
              maxBarSize={36}
              opacity={0.85}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
