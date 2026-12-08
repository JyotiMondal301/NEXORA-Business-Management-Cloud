import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '@/src/context/AppContext';
import type { MonthlyMetricPoint } from '@/src/types/saas';

const PIE_COLORS = ['#64748B', '#2563EB', '#0F766E'];

function useChartTheme() {
  const { state } = useApp();
  const isDark = state.theme === 'dark';
  return {
    gridColor: isDark ? '#1E293B' : '#E2E8F0',
    textColor: isDark ? '#94A3B8' : '#64748B',
    tooltipBg: isDark ? '#0F172A' : '#FFFFFF',
    tooltipBorder: isDark ? '#1E293B' : '#E2E8F0',
    tooltipText: isDark ? '#F1F5F9' : '#0F172A',
  };
}

export function MonthlyRevenueChart({ data }: { data: MonthlyMetricPoint[] }) {
  const theme = useChartTheme();
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="nexoraRevGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#2563EB" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={theme.gridColor} vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fill: theme.textColor, fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: theme.textColor, fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `$${v}`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: theme.tooltipBg,
              borderColor: theme.tooltipBorder,
              borderRadius: '8px',
              color: theme.tooltipText,
              fontSize: '12px',
            }}
            formatter={(val) => [`$${val}`, 'MRR']}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#2563EB"
            strokeWidth={2}
            fill="url(#nexoraRevGradient)"
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function UserGrowthChart({ data }: { data: MonthlyMetricPoint[] }) {
  const theme = useChartTheme();
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={theme.gridColor} vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fill: theme.textColor, fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: theme.textColor, fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: theme.tooltipBg,
              borderColor: theme.tooltipBorder,
              borderRadius: '8px',
              color: theme.tooltipText,
              fontSize: '12px',
            }}
          />
          <Line
            type="monotone"
            dataKey="users"
            name="Active Users"
            stroke="#0F766E"
            strokeWidth={2.25}
            dot={{ r: 3.5, fill: '#0F766E' }}
            activeDot={{ r: 5 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function OrganizationRegistrationChart({
  data,
}: {
  data: MonthlyMetricPoint[];
}) {
  const theme = useChartTheme();
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={theme.gridColor} vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fill: theme.textColor, fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: theme.textColor, fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: theme.tooltipBg,
              borderColor: theme.tooltipBorder,
              borderRadius: '8px',
              color: theme.tooltipText,
              fontSize: '12px',
            }}
          />
          <Bar
            dataKey="organizations"
            name="Organizations"
            fill="#2563EB"
            radius={[4, 4, 0, 0]}
            maxBarSize={36}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SubscriptionPieChart({
  data,
}: {
  data: Array<{ name: string; count: number; mrr: number }>;
}) {
  const theme = useChartTheme();
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="h-52 w-full sm:w-52 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={48}
              outerRadius={76}
              paddingAngle={3}
              isAnimationActive={false}
            >
              {data.map((_, idx) => (
                <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: theme.tooltipBg,
                borderColor: theme.tooltipBorder,
                borderRadius: '8px',
                color: theme.tooltipText,
                fontSize: '12px',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex-1 space-y-2.5">
        {data.map((item, idx) => (
          <div
            key={item.name}
            className="flex items-center justify-between border-b border-slate-100 pb-2 text-sm last:border-b-0 last:pb-0 dark:border-slate-800"
          >
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-xs shrink-0"
                style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                aria-hidden="true"
              />
              <span className="font-medium text-slate-800 dark:text-slate-200">
                {item.name}
              </span>
            </div>
            <div className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
              {item.count} orgs · ${item.mrr}/mo
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
