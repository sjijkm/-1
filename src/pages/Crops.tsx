import React, { useEffect, useState } from 'react';
import { fetchApi } from '../lib/api';
import { Plus, Trash2 } from 'lucide-react';

export default function Crops() {
  const [crops, setCrops] = useState<any[]>([]);
  const [greenhouses, setGreenhouses] = useState<any[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({ name: '', greenhouse_id: '', plant_date: '', expected_harvest_date: '', description: '', status: '生长中' });

  const loadData = () => {
    fetchApi('/crops').then(setCrops);
    fetchApi('/greenhouses').then(setGreenhouses);
  };
  useEffect(() => { loadData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetchApi('/crops', {
      method: 'POST',
      body: JSON.stringify(formData)
    });
    setIsAdding(false);
    setFormData({ name: '', greenhouse_id: greenhouses[0]?.id || '', plant_date: '', expected_harvest_date: '', description: '', status: '生长中' });
    loadData();
  };

  const handleDelete = async (id: number) => {
    if (confirm('确定删除该作物记录吗？')) {
      await fetchApi(`/crops/${id}`, { method: 'DELETE' });
      loadData();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">作物管理</h2>
        <button 
          onClick={() => {
            setIsAdding(!isAdding);
            if (!formData.greenhouse_id && greenhouses.length > 0) {
              setFormData({...formData, greenhouse_id: greenhouses[0].id});
            }
          }}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium flex items-center transition-colors"
        >
          <Plus className="w-4 h-4 mr-2" />
          添加作物
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">作物名称</label>
            <input required type="text" className="w-full border border-slate-300 rounded-md px-3 py-2" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">所属温室</label>
            <select required className="w-full border border-slate-300 rounded-md px-3 py-2" value={formData.greenhouse_id} onChange={e => setFormData({...formData, greenhouse_id: e.target.value})}>
              <option value="">请选择温室</option>
              {greenhouses.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">种植时间</label>
            <input required type="date" className="w-full border border-slate-300 rounded-md px-3 py-2" value={formData.plant_date} onChange={e => setFormData({...formData, plant_date: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">预计收获时间</label>
            <input required type="date" className="w-full border border-slate-300 rounded-md px-3 py-2" value={formData.expected_harvest_date} onChange={e => setFormData({...formData, expected_harvest_date: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">状态</label>
            <select className="w-full border border-slate-300 rounded-md px-3 py-2" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
              <option>育苗期</option>
              <option>生长中</option>
              <option>开花期</option>
              <option>结果期</option>
              <option>已收获</option>
            </select>
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">描述</label>
            <textarea className="w-full border border-slate-300 rounded-md px-3 py-2" rows={2} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
          </div>
          <div className="col-span-2 flex justify-end space-x-3">
            <button type="button" onClick={() => setIsAdding(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-md">取消</button>
            <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700">保存</button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="px-6 py-4 font-medium">名称</th>
              <th className="px-6 py-4 font-medium">所属温室</th>
              <th className="px-6 py-4 font-medium">种植时间</th>
              <th className="px-6 py-4 font-medium">预计收获</th>
              <th className="px-6 py-4 font-medium">状态</th>
              <th className="px-6 py-4 font-medium text-right">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {crops.map(crop => (
              <tr key={crop.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 font-medium text-slate-800">{crop.name}</td>
                <td className="px-6 py-4 font-medium text-slate-800">{crop.greenhouse_name}</td>
                <td className="px-6 py-4 text-slate-600">{crop.plant_date}</td>
                <td className="px-6 py-4 text-slate-600">{crop.expected_harvest_date}</td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${crop.status === '已收获' ? 'bg-slate-100 text-slate-700' : 'bg-emerald-100 text-emerald-700'}`}>
                    {crop.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => handleDelete(crop.id)} className="text-rose-500 hover:text-rose-700 p-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {crops.length === 0 && (
              <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-500">暂无数据</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
