import React, { useEffect, useState } from 'react';
import { fetchApi } from '../lib/api';
import { MessageSquare, Send } from 'lucide-react';
import { format } from 'date-fns';

export default function Forum() {
  const [posts, setPosts] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const loadData = () => fetchApi('/forum').then(setPosts);
  useEffect(() => { loadData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    
    await fetchApi('/forum', {
      method: 'POST',
      body: JSON.stringify({
        user_id: 1, // Mocking logged in user as admin (id: 1) for now
        title,
        content
      })
    });
    
    setTitle('');
    setContent('');
    loadData();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center space-x-3 mb-8">
        <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
          <MessageSquare className="w-6 h-6" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800">大棚交流论坛</h2>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-lg font-medium text-slate-800">发布新帖</h3>
        <div>
          <input 
            type="text" 
            placeholder="标题" 
            className="w-full border border-slate-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
        </div>
        <div>
          <textarea 
            placeholder="分享你的种植经验或提出问题..." 
            className="w-full border border-slate-300 rounded-md px-4 py-3 h-32 resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            value={content}
            onChange={e => setContent(e.target.value)}
          ></textarea>
        </div>
        <div className="flex justify-end">
          <button 
            type="submit" 
            disabled={!title.trim() || !content.trim()}
            className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg font-medium flex items-center transition-colors"
          >
            <Send className="w-4 h-4 mr-2" />
            发布
          </button>
        </div>
      </form>

      <div className="space-y-4">
        {posts.map(post => (
          <div key={post.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h4 className="text-xl font-semibold text-slate-800 mb-2">{post.title}</h4>
            <p className="text-slate-600 mb-4 whitespace-pre-wrap">{post.content}</p>
            <div className="flex items-center text-sm text-slate-500">
              <div className="w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center mr-2 text-slate-600 font-medium">
                {post.author.charAt(0)}
              </div>
              <span className="font-medium mr-4">{post.author}</span>
              <span>{format(new Date(post.create_time), 'yyyy-MM-dd HH:mm')}</span>
            </div>
          </div>
        ))}
        {posts.length === 0 && (
          <div className="text-center py-12 text-slate-500">
            暂无帖子，快来发布第一篇吧！
          </div>
        )}
      </div>
    </div>
  );
}
