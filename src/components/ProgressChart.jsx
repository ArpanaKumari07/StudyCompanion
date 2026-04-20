import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
  LineChart, Line,
} from 'recharts';
import styles from './ProgressChart.module.css';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className={styles.tooltip}>
        {label && <p className={styles.tooltipLabel}>{label}</p>}
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color || p.fill }}>
            {p.name}: {p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export function SubjectProgressChart({ data }) {
  if (!data.length) return <p className={styles.noData}>No task data yet</p>;
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 10, fontFamily: 'Space Mono', fill: 'var(--text-muted)' }} />
        <YAxis tick={{ fontSize: 10, fontFamily: 'Space Mono', fill: 'var(--text-muted)' }} />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="completed" name="Completed" radius={[2, 2, 0, 0]}>
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color || 'var(--accent-teal)'} fillOpacity={0.85} />
          ))}
        </Bar>
        <Bar dataKey="total" name="Total" fill="var(--border-color)" radius={[2, 2, 0, 0]} fillOpacity={0.4} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function CompletionPieChart({ data }) {
  if (!data.length) return <p className={styles.noData}>No tasks yet</p>;
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={80}
          paddingAngle={3}
          dataKey="value"
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          formatter={(value) => <span style={{ fontSize: '0.7rem', fontFamily: 'Space Mono', color: 'var(--text-secondary)' }}>{value}</span>}
          iconSize={8}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function WeeklyChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={180}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
        <XAxis dataKey="day" tick={{ fontSize: 10, fontFamily: 'Space Mono', fill: 'var(--text-muted)' }} />
        <YAxis tick={{ fontSize: 10, fontFamily: 'Space Mono', fill: 'var(--text-muted)' }} allowDecimals={false} />
        <Tooltip content={<CustomTooltip />} />
        <Line
          type="monotone"
          dataKey="completed"
          name="Tasks Completed"
          stroke="var(--accent-teal)"
          strokeWidth={2}
          dot={{ fill: 'var(--accent-teal)', r: 3 }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
