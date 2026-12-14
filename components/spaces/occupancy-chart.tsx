'use client';

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import {occupancySeries} from '@/lib/occupancy';

export function OccupancyChart({
  spaceId,
  label
}: {
  spaceId: string;
  label: string;
}) {
  const data = occupancySeries(spaceId);

  return (
    <div className="h-[230px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{top: 8, right: 20, left: -22, bottom: 0}}>
          <defs>
            <linearGradient id="occupancyFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E10600" stopOpacity={0.45} />
              <stop offset="100%" stopColor="#E10600" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#26262b" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{fill: '#8b8b93', fontSize: 10}}
            axisLine={false}
            tickLine={false}
            interval={2}
          />
          <YAxis
            domain={[0, 100]}
            tick={{fill: '#8b8b93', fontSize: 10}}
            axisLine={false}
            tickLine={false}
            ticks={[0, 50, 100]}
            tickFormatter={(value) => `${value}%`}
          />
          <Tooltip
            contentStyle={{
              background: '#121214',
              border: '1px solid #2a2a30',
              borderRadius: 8,
              fontSize: 12
            }}
            labelStyle={{color: '#f5f5f5'}}
            formatter={(value) => [`${value}%`, label]}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#E10600"
            strokeWidth={2}
            fill="url(#occupancyFill)"
            activeDot={{r: 4, fill: '#FF2A1F'}}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
