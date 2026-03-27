import React, { useEffect, useState } from 'react';
import { fetchApi } from '../lib/api';
import { Plus, Trash2, Edit } from 'lucide-react';

export default function Greenhouses() {
  const [greenhouses, setGreenhouses] = useState<any[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({ name: '', area: '', location: '', description: '', status: '正常' });

  const loadData = () => fetchApi('/greenhouses').then(setGreenhouses);
  useEffect(() => { loadData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetchApi('/greenhouses', {
      method: 'POST',
      body: JSON.stringify(formData)
    });
    setIsAdding(false);
    setFormData({ name: '', area: '', location: '', description: '', status: '正常' });
    loadData();
  };

  const handleDelete = async (id: number) => {
    if (confirm('确定删除该温室吗？')) {
      await fetchApi(`/greenhouses/${id}`, { method: 'DELETE' });
      loadData();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">温室管理</h2>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium flex items-center transition-colors"
        >
          <Plus className="w-4 h-4 mr-2" />
          添加温室
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">温室名称</label>
            <input required type="text" className="w-full border border-slate-300 rounded-md px-3 py-2" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">面积 (㎡)</label>
            <input required type="number" className="w-full border border-slate-300 rounded-md px-3 py-2" value={formData.area} onChange={e => setFormData({...formData, area: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">位置</label>
            <input type="text" className="w-full border border-slate-300 rounded-md px-3 py-2" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">状态</label>
            <select className="w-full border border-slate-300 rounded-md px-3 py-2" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
              <option>正常</option>
              <option>维护中</option>
              <option>停用</option>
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
              <th className="px-6 py-4 font-medium">面积</th>
              <th className="px-6 py-4 font-medium">位置</th>
              <th className="px-6 py-4 font-medium">状态</th>
              <th className="px-6 py-4 font-medium">描述</th>
              <th className="px-6 py-4 font-medium text-right">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {greenhouses.map(gh => (
              <tr key={gh.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 font-medium text-slate-800">{gh.name}</td>
                <td className="px-6 py-4 text-slate-600">{gh.area} ㎡</td>
                <td className="px-6 py-4 text-slate-600">{gh.location}</td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${gh.status === '正常' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                    {gh.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-slate-600">{gh.description}</td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => handleDelete(gh.id)} className="text-rose-500 hover:text-rose-700 p-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {greenhouses.length === 0 && (
              <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-500">暂无数据</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
