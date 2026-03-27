/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Home, ThermometerSun, Wrench, Sprout, Users, MessageSquare } from 'lucide-react';
import { cn } from './lib/utils';
import Dashboard from './pages/Dashboard';
import Greenhouses from './pages/Greenhouses';
import Environment from './pages/Environment';
import Equipment from './pages/Equipment';
import Crops from './pages/Crops';
import UsersPage from './pages/Users';
import Forum from './pages/Forum';

function Sidebar() {
  const location = useLocation();
  
  const navItems = [
    { name: '控制台', path: '/', icon: LayoutDashboard },
    { name: '温室管理', path: '/greenhouses', icon: Home },
    { name: '环境数据', path: '/environment', icon: ThermometerSun },
    { name: '设备管理', path: '/equipment', icon: Wrench },
    { name: '作物管理', path: '/crops', icon: Sprout },
    { name: '用户管理', path: '/users', icon: Users },
    { name: '大棚论坛', path: '/forum', icon: MessageSquare },
  ];

  return (
    <div className="w-64 bg-slate-900 text-slate-300 flex flex-col h-full border-r border-slate-800">
      <div className="h-16 flex items-center px-6 border-b border-slate-800">
        <Sprout className="w-6 h-6 text-emerald-500 mr-3" />
        <h1 className="text-lg font-bold text-white tracking-tight">农业大棚智能管理</h1>
      </div>
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center px-3 py-2.5 text-sm font-medium rounded-md transition-colors",
                isActive 
                  ? "bg-emerald-500/10 text-emerald-400" 
                  : "hover:bg-slate-800 hover:text-white"
              )}
            >
              <Icon className={cn("w-5 h-5 mr-3", isActive ? "text-emerald-400" : "text-slate-400")} />
              {item.name}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-slate-800 text-xs text-slate-500">
        &copy; 2026 农业大棚智能管理系统
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
        <Sidebar />
        <main className="flex-1 flex flex-col h-full overflow-hidden">
          <div className="h-16 bg-white border-b border-slate-200 flex items-center px-8 shadow-sm z-10">
            <h2 className="text-xl font-semibold text-slate-800">管理系统</h2>
            <div className="ml-auto flex items-center space-x-4">
              <div className="w-8 h-8 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center font-bold text-sm">
                A
              </div>
              <span className="text-sm font-medium text-slate-600">Admin</span>
            </div>
          </div>
          <div className="flex-1 overflow-auto p-8">
            <div className="max-w-6xl mx-auto">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/greenhouses" element={<Greenhouses />} />
                <Route path="/environment" element={<Environment />} />
                <Route path="/equipment" element={<Equipment />} />
                <Route path="/crops" element={<Crops />} />
                <Route path="/users" element={<UsersPage />} />
                <Route path="/forum" element={<Forum />} />
              </Routes>
            </div>
          </div>
        </main>
      </div>
    </Router>
  );
}
