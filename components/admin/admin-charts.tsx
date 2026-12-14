'use client';

import {useId} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import {formatCurrency, formatNumber} from '@/lib/utils';

export const CHART_COLORS = [
  '#E10600',
  '#FF3B30',
  '#991010',
  '#7F1D1D',
  '#71717A',
  '#A1A1AA',
  '#3F3F46'
];

const tooltipStyle = {
  background: '#161618',
  border: '1px solid #2A2A30',
  borderRadius: 12,
  color: '#F5F5F5',
  fontSize: 12
};

export function RevenueBarChart({
  data
}: {
  data: Array<{label: string; value: number}>;
}) {
  const locale = useLocale();
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{top: 8, right: 4, left: -18, bottom: 0}}>
        <defs>
          <linearGradient id="bar-red" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FF2A1F" stopOpacity={0.95} />
            <stop offset="100%" stopColor="#8C0A05" stopOpacity={0.55} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#26262B" strokeDasharray="3 6" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{fill: '#8D8D96', fontSize: 11}}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{fill: '#8D8D96', fontSize: 10}}
          axisLine={false}
          tickLine={false}
          tickFormatter={(value) => formatNumber(Number(value), locale)}
        />
        <Tooltip
          cursor={{fill: 'rgba(225,6,0,0.06)'}}
          contentStyle={tooltipStyle}
          formatter={(value) => [formatCurrency(Number(value), locale), '']}
        />
        <Bar dataKey="value" fill="url(#bar-red)" radius={[5, 5, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function AreaTrend({
  data,
  kind = 'number',
  color = '#E10600',
  compact = false
}: {
  data: Array<{label: string; value: number}>;
  kind?: 'number' | 'currency';
  color?: string;
  compact?: boolean;
}) {
  const locale = useLocale();
  const rawId = useId();
  const id = `area-${rawId.replaceAll(':', '')}`;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{top: 8, right: 4, left: -20, bottom: 0}}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.44} />
            <stop offset="100%" stopColor={color} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        {!compact ? (
          <CartesianGrid stroke="#26262B" strokeDasharray="3 6" vertical={false} />
        ) : null}
        {!compact ? (
          <XAxis
            dataKey="label"
            tick={{fill: '#8D8D96', fontSize: 10}}
            axisLine={false}
            tickLine={false}
            interval="preserveStartEnd"
          />
        ) : null}
        {!compact ? (
          <YAxis
            tick={{fill: '#8D8D96', fontSize: 10}}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value) =>
              kind === 'currency'
                ? formatCurrency(Number(value), locale)
                : formatNumber(Number(value), locale)
            }
          />
        ) : null}
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(value) => [
            kind === 'currency'
              ? formatCurrency(Number(value), locale)
              : formatNumber(Number(value), locale),
            ''
          ]}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2}
          fill={`url(#${id})`}
          dot={compact ? false : {r: 2.5, fill: color, strokeWidth: 0}}
          activeDot={{r: 4, fill: color, stroke: '#0A0A0B', strokeWidth: 2}}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function DonutChart({
  data,
  centerValue,
  centerLabel,
  height = 190
}: {
  data: Array<{label: string; value: number}>;
  centerValue: string;
  centerLabel: string;
  height?: number;
}) {
  const t = useTranslations('admin');
  const locale = useLocale();
  return (
    <div className="relative" style={{height}}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="label"
            innerRadius="68%"
            outerRadius="92%"
            paddingAngle={3}
            stroke="none"
          >
            {data.map((item, index) => (
              <Cell
                key={item.label}
                fill={CHART_COLORS[index % CHART_COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value) => [formatNumber(Number(value), locale), t('overview.membersShort')]}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <p className="font-display text-3xl font-extrabold leading-none text-foreground">
          {centerValue}
        </p>
        <p className="mt-1 max-w-24 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          {centerLabel}
        </p>
      </div>
    </div>
  );
}

export function MiniArea({
  data,
  color = '#E10600'
}: {
  data: Array<{label: string; value: number}>;
  color?: string;
}) {
  return (
    <div className="h-14">
      <AreaTrend data={data} color={color} compact />
    </div>
  );
}
