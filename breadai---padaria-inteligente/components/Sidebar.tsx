
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Filter, Users, PhoneCall, Coffee, Bot, Inbox, Settings2 } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Painel do Balcão', icon: LayoutDashboard },
    { path: '/inbox', label: 'Caixa de Entrada', icon: Inbox },
    { path: '/funnel', label: 'Funil de Vendas', icon: Filter },
    { path: '/leads', label: 'Nossos Clientes', icon: Users },
    { path: '/follow-up', label: 'Reengajamento', icon: PhoneCall },
    { path: '/ai-customization', label: 'Atendente PãoZin', icon: Bot },
    { path: '/channels', label: 'Usuários & Canais', icon: Settings2 },
  ];

  return (
    <div className="w-64 bg-bakery-brown border-r border-bakery-brown/20 h-screen fixed left-0 top-0 flex flex-col z-50 shadow-2xl transition-all duration-300">
      <div className="p-8 flex items-center space-x-3">
        <div className="bg-bakery-caramel p-2.5 rounded-2xl shadow-lg shadow-black/20">
          <Coffee className="w-6 h-6 text-bakery-cream" />
        </div>
        <div>
           <span className="text-xl font-serif font-bold text-bakery-cream tracking-tight">BreadAI</span>
           <span className="block text-[10px] uppercase font-bold tracking-widest text-bakery-cream/60">Artesanal & Inteligente</span>
        </div>
      </div>
      
      <nav className="flex-1 px-4 py-4 space-y-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`group flex items-center space-x-3 px-4 py-3.5 rounded-2xl transition-all duration-200 ${
                isActive 
                  ? 'bg-bakery-cream text-bakery-brown font-bold shadow-lg' 
                  : 'text-bakery-cream/70 hover:bg-bakery-caramel/20 hover:text-bakery-cream'
              }`}
            >
              <item.icon className={`w-5 h-5 ${isActive ? 'text-bakery-brown' : 'text-bakery-cream/50 group-hover:text-bakery-cream/80'}`} />
              <span className="text-sm">{item.label}</span>
            </Link>
          );
        })}
      </nav>
      
      <div className="p-6 border-t border-white/10 space-y-4">
        <div className="flex items-center space-x-3 p-3 rounded-2xl bg-black/10 border border-white/5">
          <div className="w-10 h-10 rounded-xl bg-bakery-caramel flex items-center justify-center text-bakery-cream font-serif font-bold text-lg shadow-inner">
            P
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-bakery-cream truncate">Mestre Padeiro</p>
            <p className="text-[10px] text-bakery-cream/60 truncate uppercase tracking-tighter">Administrador</p>
          </div>
        </div>
      </div>
    </div>
  );
};
