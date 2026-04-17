import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useMemo } from 'react';

export default function MetricsDashboard({ data, year }: { data: any, year: number }) {
  const chartData = useMemo(() => {
    if (!data) return [];
    
    const delta = year - 2026;
    if (delta <= 0) {
      return [{
        year: 2026,
        glucose: data.glucose_level,
        cortisol: data.cortisol_level,
        hrv: data.hrv,
      }];
    }
    
    const points = [];
    for (let i = 0; i <= delta; i += Math.max(1, Math.floor(delta/5))) {
      const simYear = 2026 + i;
      const progress = i / delta;
      
      points.push({
        year: simYear,
        glucose: 90 + (data.glucose_level - 90) * progress,
        cortisol: 15 + (data.cortisol_level - 15) * progress,
        hrv: 60 + (data.hrv - 60) * progress,
      });
    }
    // ensure last point is exactly the target year and data
    if (points[points.length - 1].year !== year) {
        points.push({
            year: year,
            glucose: data.glucose_level,
            cortisol: data.cortisol_level,
            hrv: data.hrv,
        });
    }
    return points;
  }, [data, year]);

  if (!data) return <div className="animate-pulse h-full bg-secondary/50 rounded-xl"></div>;

  return (
    <div className="h-full flex flex-col gap-2">
      <h3 className="font-semibold text-sm text-emerald-400">Biological Trajectory</h3>
      <div className="flex-1 w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="year" stroke="#a1a1aa" fontSize={10} />
            <YAxis stroke="#a1a1aa" fontSize={10} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px' }}
              itemStyle={{ fontSize: '12px' }}
              labelStyle={{ color: '#10b981', marginBottom: '4px' }}
            />
            <Line type="monotone" dataKey="glucose" name="Glucose" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="cortisol" name="Cortisol" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="hrv" name="HRV" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
