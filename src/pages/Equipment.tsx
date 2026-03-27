import React, { useEffect, useState } from 'react';
import { fetchApi } from '../lib/api';
import { Plus, Trash2 } from 'lucide-react';

export default function Equipment() {
  const [equipment, setEquipment] = useState<any[]>([]);
  const [greenhouses, setGreenhouses] = useState<any[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({ name: '', type: '传感器', greenhouse_id: '', location: '', status: '正常', description: '' });

  const loadData = () => {
    fetchApi('/equipment').then(setEquipment);
    fetchApi('/greenhouses').then(setGreenhouses);
  };
  useEffect(() => { loadData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetchApi('/equipment', {
      method: 'POST',
      body: JSON.stringify(formData)
    });
    setIsAdding(false);
    setFormData({ name: '', type: '传感器', greenhouse_id: greenhouses[0]?.id || '', location: '', status: '正常', description: '' });
    loadData();
  };

  const handleDelete = async (id: number) => {
    if (confirm('确定删除该设备吗？')) {
      await fetchApi(`/equipment/${id}`, { method: 'DELETE' });
      loadData();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">设备管理</h2>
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
          添加设备
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">设备名称</label>
            <input required type="text" className="w-full border border-slate-300 rounded-md px-3 py-2" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">设备类型</label>
            <select className="w-full border border-slate-300 rounded-md px-3 py-2" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
              <option>传感器</option>
              <option>执行器</option>
              <option>控制器</option>
              <option>其他</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">所属温室</label>
            <select required className="w-full border border-slate-300 rounded-md px-3 py-2" value={formData.greenhouse_id} onChange={e => setFormData({...formData, greenhouse_id: e.target.value})}>
              <option value="">请选择温室</option>
              {greenhouses.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">安装位置</label>
            <input type="text" className="w-full border border-slate-300 rounded-md px-3 py-2" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">状态</label>
            <select className="w-full border border-slate-300 rounded-md px-3 py-2" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
              <option>正常</option>
              <option>故障</option>
              <option>离线</option>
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
              <th className="px-6 py-4 font-medium">类型</th>
              <th className="px-6 py-4 font-medium">所属温室</th>
              <th className="px-6 py-4 font-medium">位置</th>
              <th className="px-6 py-4 font-medium">状态</th>
              <th className="px-6 py-4 font-medium text-right">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {equipment.map(eq => (
              <tr key={eq.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 font-medium text-slate-800">{eq.name}</td>
                <td className="px-6 py-4 text-slate-600">{eq.type}</td>
                <td className="px-6 py-4 font-medium text-slate-800">{eq.greenhouse_name}</td>
                <td className="px-6 py-4 text-slate-600">{eq.location}</td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${eq.status === '正常' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                    {eq.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => handleDelete(eq.id)} className="text-rose-500 hover:text-rose-700 p-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {equipment.length === 0 && (
              <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-500">暂无数据</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
