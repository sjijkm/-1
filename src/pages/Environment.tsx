import { useEffect, useState } from 'react';
import { fetchApi } from '../lib/api';
import { format } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function Environment() {
  const [data, setData] = useState<any[]>([]);

  const loadData = () => fetchApi('/environment').then(setData);
  useEffect(() => { loadData(); }, []);

  const chartData = data.slice().reverse().map(d => ({
    ...d,
    time: format(new Date(d.create_time), 'MM-dd HH:mm')
  }));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">环境数据</h2>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800 mb-6">历史趋势</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="time" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis yAxisId="left" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis yAxisId="right" orientation="right" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="temperature" name="温度 (°C)" stroke="#f43f5e" strokeWidth={2} dot={false} />
              <Line yAxisId="right" type="monotone" dataKey="humidity" name="湿度 (%)" stroke="#3b82f6" strokeWidth={2} dot={false} />
              <Line yAxisId="right" type="monotone" dataKey="soil_moisture" name="土壤湿度 (%)" stroke="#10b981" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="px-6 py-4 font-medium">记录时间</th>
              <th className="px-6 py-4 font-medium">所属温室</th>
              <th className="px-6 py-4 font-medium">温度 (°C)</th>
              <th className="px-6 py-4 font-medium">湿度 (%)</th>
              <th className="px-6 py-4 font-medium">土壤湿度 (%)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {data.map(item => (
              <tr key={item.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 text-slate-600">{format(new Date(item.create_time), 'yyyy-MM-dd HH:mm:ss')}</td>
                <td className="px-6 py-4 font-medium text-slate-800">{item.greenhouse_name}</td>
                <td className="px-6 py-4 text-rose-600 font-medium">{item.temperature}</td>
                <td className="px-6 py-4 text-blue-600 font-medium">{item.humidity}</td>
                <td className="px-6 py-4 text-emerald-600 font-medium">{item.soil_moisture}</td>
              </tr>
            ))}
            {data.length === 0 && (
              <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-500">暂无数据</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
