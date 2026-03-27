import { useEffect, useState } from 'react';
import { fetchApi } from '../lib/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Thermometer, Droplets, Wind, Sprout } from 'lucide-react';
import { format } from 'date-fns';

export default function Dashboard() {
  const [envData, setEnvData] = useState<any[]>([]);
  const [stats, setStats] = useState({ greenhouses: 0, crops: 0, equipment: 0 });

  useEffect(() => {
    Promise.all([
      fetchApi('/environment'),
      fetchApi('/greenhouses'),
      fetchApi('/crops'),
      fetchApi('/equipment')
    ]).then(([envRes, ghRes, cropRes, eqRes]) => {
      // Format data for chart
      const formatted = envRes.reverse().map((d: any) => ({
        ...d,
        time: format(new Date(d.create_time), 'HH:mm')
      }));
      setEnvData(formatted);
      setStats({
        greenhouses: ghRes.length,
        crops: cropRes.length,
        equipment: eqRes.length
      });
    });
  }, []);

  const StatCard = ({ title, value, icon: Icon, color }: any) => (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex items-center">
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div className="ml-4">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard title="温室总数" value={stats.greenhouses} icon={Home} color="bg-blue-500" />
        <StatCard title="当前作物" value={stats.crops} icon={Sprout} color="bg-emerald-500" />
        <StatCard title="设备数量" value={stats.equipment} icon={Wrench} color="bg-amber-500" />
        <StatCard title="平均温度" value={envData.length ? `${(envData.reduce((a,b)=>a+b.temperature,0)/envData.length).toFixed(1)}°C` : '--'} icon={Thermometer} color="bg-rose-500" />
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800 mb-6">实时环境趋势</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={envData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="time" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis yAxisId="left" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis yAxisId="right" orientation="right" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="temperature" name="温度 (°C)" stroke="#f43f5e" strokeWidth={2} dot={false} />
              <Line yAxisId="right" type="monotone" dataKey="humidity" name="湿度 (%)" stroke="#3b82f6" strokeWidth={2} dot={false} />
              <Line yAxisId="right" type="monotone" dataKey="soil_moisture" name="土壤湿度 (%)" stroke="#10b981" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

// Need to import icons used in StatCard
import { Home, Wrench } from 'lucide-react';
