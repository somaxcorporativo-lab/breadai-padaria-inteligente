
import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLeads } from '../contexts/LeadContext';
import { LeadStage, Insight } from '../types';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  Area, AreaChart, Cell
} from 'recharts';
import { 
  Users, ShoppingBag, Utensils, Sparkles, TrendingUp, Info, 
  Target, Flame, Coffee, Clock, ChevronRight, AlertCircle, Wheat
} from 'lucide-react';
import { generateLeadInsights } from '../services/geminiService';

const getTooltipStyle = () => ({ 
  backgroundColor: '#F3E9DC', 
  border: '1px solid #C58A5C', 
  borderRadius: '12px', 
  color: '#3E2723',
  fontSize: '12px',
  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' 
});

export const Dashboard: React.FC = () => {
  const { leads, loading, isMockData, error } = useLeads();
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const navigate = useNavigate();

  const totalClients = leads.length;
  // Updated confirmed order check for new stages
  const confirmedOrders = leads.filter(l => l.stage === LeadStage.CONFIRMADO || l.stage === LeadStage.FINALIZADO).length;
  const orderRate = totalClients > 0 ? ((confirmedOrders / totalClients) * 100).toFixed(1) : '0';
  
  const abandonedCarts = leads.filter(l => {
    const hoursSinceUpdate = (new Date().getTime() - l.updatedAt.getTime()) / (1000 * 60 * 60);
    // Definition stage leads older than 24h
    return l.stage === LeadStage.DEFINICAO && hoursSinceUpdate > 24;
  }).length;

  const productStats = useMemo(() => {
    const counts: Record<string, number> = {};
    leads.forEach(l => {
      const product = l.interestExam || 'Pão Francês';
      counts[product] = (counts[product] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, value]) => ({ name, value }));
  }, [leads]);

  const topProductName = productStats.length > 0 ? productStats[0].name : '-';

  const weeklyData = useMemo(() => {
    const weeks: Record<string, { count: number; date: Date }> = {};
    const now = new Date();
    for (let i = 7; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 7 * 24 * 60 * 60 * 1000);
        d.setHours(0,0,0,0);
        const key = d.toISOString().split('T')[0];
        weeks[key] = { count: 0, date: d };
    }
    leads.forEach(l => {
        const d = new Date(l.createdAt);
        d.setHours(0,0,0,0);
        const key = d.toISOString().split('T')[0];
        if (weeks[key]) weeks[key].count++;
    });
    return Object.values(weeks).sort((a, b) => a.date.getTime() - b.date.getTime()).map(w => ({
        name: w.date.toLocaleDateString('pt-BR', { weekday: 'short' }),
        orders: w.count
    }));
  }, [leads]);

  useEffect(() => {
      if (leads.length > 0) {
          setLoadingInsights(true);
          generateLeadInsights(leads).then(setInsights).finally(() => setLoadingInsights(false));
      }
  }, [leads]);

  if (loading) return (
    <div className="flex items-center justify-center h-screen bg-bakery-cream">
        <div className="flex flex-col items-center">
            <Coffee className="w-12 h-12 text-bakery-caramel mb-4 animate-bounce" />
            <span className="text-sm font-bold tracking-widest text-bakery-brown uppercase">Assando o painel...</span>
        </div>
    </div>
  );

  return (
    <div className="p-8 lg:p-12 space-y-12 animate-in fade-in duration-700 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <nav className="flex items-center space-x-2 text-[10px] font-bold text-bakery-caramel uppercase tracking-[0.2em] mb-2">
            <span>BreadAI</span>
            <ChevronRight size={10} />
            <span className="text-bakery-brown">Balcão Geral</span>
          </nav>
          <div className="flex items-center space-x-3">
            <h1 className="text-4xl font-serif font-bold text-bakery-espresso tracking-tight">O que temos hoje?</h1>
            {isMockData && (
              <span className="bg-bakery-caramel/10 text-bakery-caramel border border-bakery-caramel/20 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                Simulação de Loja
              </span>
            )}
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row items-end md:items-center gap-3">
          {error && (
            <div className="flex items-center space-x-2 bg-bakery-alert/10 p-2 px-3 rounded-full border border-bakery-alert/20 text-bakery-alert text-[10px] font-bold uppercase tracking-wide">
              <AlertCircle size={14} />
              <span>Conexão Offline</span>
            </div>
          )}
          <div className="flex items-center space-x-2 bg-bakery-beige p-2 px-4 rounded-full border border-bakery-caramel/20 shadow-sm">
            <Clock size={16} className="text-bakery-caramel" />
            <span className="text-[11px] font-bold text-bakery-brown uppercase tracking-wider">
              {isMockData ? 'Visão Demonstrativa' : 'Atualizado Agora'}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          <KPICard label="Atendimentos IA" value={totalClients.toString()} icon={Users} trend="+12%" />
          <KPICard label="Pedidos Confirmados" value={confirmedOrders.toString()} icon={ShoppingBag} color="success" />
          <KPICard label="Taxa de Conversão" value={`${orderRate}%`} icon={Target} color="brand" />
          <KPICard label="Mais Pedido" value={topProductName} icon={Utensils} truncate />
          <KPICard label="Faltou Finalizar" value={abandonedCarts.toString()} icon={Flame} color="alert" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="bg-bakery-beige border border-bakery-caramel/20 rounded-[2rem] p-8 shadow-warm flex flex-col">
            <h3 className="text-[11px] font-bold text-bakery-caramel uppercase tracking-[0.2em] mb-8">Preferências de Compra</h3>
            <div className="flex-1 w-full min-h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={productStats} layout="vertical" margin={{ left: -10 }}>
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" width={110} stroke="#8B5A2B" fontSize={10} tickLine={false} axisLine={false} fontWeight="bold" />
                        <Tooltip contentStyle={getTooltipStyle()} cursor={{fill: '#FFF6EA'}} />
                        <Bar dataKey="value" name="Pedidos" radius={[0, 8, 8, 0]} barSize={24}>
                          {productStats.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index === 0 ? '#C58A5C' : '#8B5A2B'} />
                          ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        <div className="bg-bakery-beige border border-bakery-caramel/20 rounded-[2rem] p-8 shadow-warm lg:col-span-2 flex flex-col">
            <div className="flex justify-between items-center mb-8">
                <h3 className="text-[11px] font-bold text-bakery-caramel uppercase tracking-[0.2em]">Fluxo Diário de Pedidos</h3>
                <div className="flex space-x-4 text-[10px] font-bold uppercase tracking-widest text-bakery-brown">
                    <span className="flex items-center"><span className="w-2 h-2 rounded-full bg-bakery-caramel mr-2"></span> Atendimento IA Ativo</span>
                </div>
            </div>
            <div className="flex-1 w-full min-h-[250px]">
                 <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={weeklyData}>
                        <defs>
                            <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#C58A5C" stopOpacity={0.4}/>
                                <stop offset="95%" stopColor="#C58A5C" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EADDD7" />
                        <XAxis dataKey="name" stroke="#8B5A2B" fontSize={11} tickLine={false} axisLine={false} dy={10} fontWeight="bold" />
                        <YAxis stroke="#8B5A2B" fontSize={11} tickLine={false} axisLine={false} fontWeight="bold" />
                        <Tooltip contentStyle={getTooltipStyle()} />
                        <Area type="monotone" dataKey="orders" stroke="#8B5A2B" strokeWidth={4} fillOpacity={1} fill="url(#colorOrders)" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-20">
        <div className="bg-bakery-beige border border-bakery-caramel/20 rounded-[2rem] p-8 shadow-warm">
            <h3 className="text-[11px] font-bold text-bakery-caramel uppercase tracking-[0.2em] mb-8">Atendimentos Recentes</h3>
            <div className="space-y-6">
                {leads.slice(0, 5).map((lead) => (
                    <div key={lead.id} className="flex items-center justify-between group cursor-pointer" onClick={() => navigate('/leads')}>
                        <div className="flex items-center space-x-4">
                           <div className="w-10 h-10 rounded-2xl bg-bakery-cream border border-bakery-caramel/20 flex items-center justify-center font-bold text-bakery-brown group-hover:bg-bakery-brown group-hover:text-white transition-all shadow-sm">
                              {lead.patientName.charAt(0)}
                           </div>
                           <div>
                              <p className="text-sm font-bold text-bakery-espresso group-hover:text-bakery-caramel transition-colors">{lead.patientName}</p>
                              <p className="text-[10px] font-bold text-bakery-caramel uppercase">{lead.interestExam || 'Geral'}</p>
                           </div>
                        </div>
                        <ChevronRight size={14} className="text-bakery-caramel/40 group-hover:translate-x-1 transition-transform" />
                    </div>
                ))}
            </div>
        </div>

        <div className="lg:col-span-2 relative">
            <div className="bg-bakery-brown rounded-[2rem] overflow-hidden shadow-artisanal h-full flex flex-col border border-bakery-brown">
                <div className="px-8 py-6 border-b border-white/10 bg-black/5 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                         <div className="p-2 bg-bakery-caramel rounded-xl shadow-lg">
                            <Sparkles className="text-white w-4 h-4" />
                         </div>
                         <h3 className="text-sm font-bold text-white uppercase tracking-[0.2em]">PãoZin Intelligence</h3>
                    </div>
                    {loadingInsights && <Clock size={16} className="text-bakery-cream/40 animate-spin" />}
                </div>
                <div className="divide-y divide-white/5 flex-1">
                    {insights.length > 0 ? insights.map((insight) => (
                        <InsightItem key={insight.id} insight={insight} />
                    )) : (
                      <div className="p-8 text-center text-bakery-cream/50 italic text-sm">
                        Analisando os pedidos da fornada para gerar recomendações...
                      </div>
                    )}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

const KPICard: React.FC<{ label: string, value: string, icon: any, color?: 'brand' | 'success' | 'alert', trend?: string, truncate?: boolean }> = 
({ label, value, icon: Icon, color, trend, truncate }) => {
  const colors = {
    brand: 'text-bakery-brown',
    success: 'text-bakery-success',
    alert: 'text-bakery-alert',
    default: 'text-bakery-caramel'
  };

  return (
    <div className="bg-bakery-beige p-6 rounded-[2rem] border border-bakery-caramel/10 shadow-warm hover:shadow-artisanal transition-all duration-300 group">
        <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-2xl bg-bakery-cream shadow-sm`}>
              <Icon size={20} className={color ? colors[color] : colors.default} />
            </div>
            {trend && <span className="text-[10px] font-bold text-bakery-success bg-bakery-success/10 px-2.5 py-1 rounded-full">{trend}</span>}
        </div>
        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-bakery-caramel">{label}</span>
          <p className={`text-2xl font-serif font-bold tracking-tight text-bakery-espresso ${truncate ? 'truncate' : ''}`} title={value}>{value}</p>
        </div>
    </div>
  );
}

const InsightItem: React.FC<{ insight: Insight }> = ({ insight }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div className={`transition-all duration-300 ${isOpen ? 'bg-white/5' : ''}`}>
            <button onClick={() => setIsOpen(!isOpen)} className="w-full text-left px-8 py-5 flex items-center justify-between group">
                <div className="flex items-center space-x-4">
                    <Wheat className="w-4 h-4 text-bakery-caramel" />
                    <span className="font-bold text-sm text-bakery-cream group-hover:text-bakery-caramel transition-colors">{insight.title}</span>
                </div>
                <ChevronRight size={14} className={`text-bakery-cream/30 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
            </button>
            {isOpen && (
                <div className="px-8 pb-8 pt-2 animate-in slide-in-from-top-2 fade-in duration-300">
                    <div className="pl-8 border-l-2 border-bakery-caramel/30 py-2">
                        <p className="text-xs text-bakery-cream/80 leading-relaxed mb-4">{insight.details.what}</p>
                        <div className="bg-bakery-cream/10 p-4 rounded-2xl border border-white/10">
                            <h4 className="text-[10px] uppercase font-bold text-bakery-caramel mb-2">Sugestão do PãoZin</h4>
                            <p className="text-sm text-white font-medium italic">"{insight.details.recommendation}"</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
