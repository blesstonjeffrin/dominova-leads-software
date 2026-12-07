import {
  Area,
  AreaChart as RechartsAreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCurrency } from '../../lib/utils'

export interface AreaChartProps {
  data: Array<Record<string, unknown>>
  xKey: string
  yKey: string
  height?: number
  isCurrency?: boolean
  color?: string
}

export function AreaChart({
  data,
  xKey,
  yKey,
  height = 280,
  isCurrency = true,
  color = '#4f46e5',
}: AreaChartProps) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsAreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="dominovaAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.25} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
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
            formatter={(val) => [
              isCurrency ? formatCurrency(Number(val)) : String(val),
              yKey,
            ]}
          />
          <Area
            type="monotone"
            dataKey={yKey}
            stroke={color}
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#dominovaAreaGrad)"
          />
        </RechartsAreaChart>
      </ResponsiveContainer>
    </div>
  )
}
