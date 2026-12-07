import {
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCurrency } from '../../lib/utils'

export interface BarChartProps {
  data: Array<Record<string, unknown>>
  xKey: string
  yKey: string
  height?: number
  isCurrency?: boolean
  color?: string
}

export function BarChart({
  data,
  xKey,
  yKey,
  height = 280,
  isCurrency = false,
  color = '#6366f1',
}: BarChartProps) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} opacity={0.5} />
          <XAxis
            dataKey={xKey}
            tick={{ fontSize: 11, fill: '#6b7280' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#6b7280' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => (isCurrency ? `₹${Math.round(Number(v) / 1000)}k` : String(v))}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#18181b',
              border: 'none',
              borderRadius: '8px',
              color: '#fff',
              fontSize: '12px',
            }}
            formatter={(val) => [isCurrency ? formatCurrency(Number(val)) : String(val), yKey]}
          />
          <Bar dataKey={yKey} fill={color} radius={[4, 4, 0, 0]} maxBarSize={42} />
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  )
}
