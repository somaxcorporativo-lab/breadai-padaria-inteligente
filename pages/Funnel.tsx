
import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLeads } from '../contexts/LeadContext';
import { LeadStage, UILead, MessageChannel } from '../types';
import { 
  MessageSquare, Instagram, Phone, Bot, Sparkles, 
  ChevronRight, Clock, Search, MoreHorizontal, User,
  CheckCircle2, Coffee, Wheat, TrendingUp, DollarSign, GripVertical,
  Star
} from 'lucide-react';

export const Funnel: React.FC = () => {
  const { leads: initialLeads, loading } = useLeads();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  
  // Local state to simulate drag and drop movement
  const [leads, setLeads] = useState<UILead[]>([]);

  useEffect(() => {
    if (initialLeads.length > 0) {
      setLeads(initialLeads);
    }
  }, [initialLeads]);

  const columns = [
    { id: LeadStage.RECEBIDO, label: 'Novas Mensagens', color: 'bg-bakery-brown' },
    { id: LeadStage.EM_IA, label: 'Em Atendimento (IA)', color: 'bg-bakery-caramel' },
    { id: LeadStage.DEFINICAO, label: 'Pedido em Definição', color: 'bg-bakery-caramel' },
    { id: LeadStage.CONFIRMADO, label: 'Pedido Confirmado', color: 'bg-bakery-success' },
    { id: LeadStage.FINALIZADO, label: 'Finalizado', color: 'bg-bakery-espresso' },
  ];

  const filteredLeads = useMemo(() => {
    return leads.filter(l => 
      l.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.interestExam.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [leads, searchTerm]);

  const getLeadsByColumn = (stage: LeadStage) => {
    return filteredLeads.filter(l => l.stage === stage);
  };

  // Simulated drag start
  const handleDragStart = (e: React.DragEvent, leadId: string) => {
    e.dataTransfer.setData('leadId', leadId);
  };

  // Simulated drop
  const handleDrop = (e: React.DragEvent, targetStage: LeadStage) => {
    e.preventDefault();
    const leadId = e.dataTransfer.getData('leadId');
    setLeads(prev => prev.map(l => 
      l.id === leadId 
        ? { ...l, stage: targetStage, movedByAi: false, updatedAt: new Date() } 
        : l
    ));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  if (loading && leads.length === 0) return (
    <div className="flex items-center justify-center h-screen bg-bakery-cream">
        <div className="flex flex-col items-center">
            <Coffee className="w-12 h-12 text-bakery-caramel mb-4 animate-bounce" />
            <span className="text-sm font-bold tracking-widest text-bakery-brown uppercase font-sans">Preparando as colunas...</span>
        </div>
    </div>
  );

  return (
    <div className="h-screen flex flex-col bg-bakery-cream overflow-hidden">
      {/* Header Fixo */}
      <header className="p-8 lg:px-12 border-b border-bakery-caramel/10 bg-bakery-cream/80 backdrop-blur-md z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <nav className="flex items-center space-x-2 text-[10px] font-bold text-bakery-caramel uppercase tracking-[0.2em] mb-2">
              <span>BreadAI</span>
              <ChevronRight size={10} />
              <span className="text-bakery-brown">Fluxo de Pedidos</span>
            </nav>
            <h1 className="text-4xl font-serif font-bold text-bakery-espresso tracking-tight flex items-center">
              Gestão do Balcão Digital
            </h1>
            <p className="text-bakery-brown/60 mt-1 font-medium">Acompanhe seus vizinhos desde o primeiro "Oi" até a entrega final.</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="relative w-64">
              <Search className="absolute left-4 top-3 w-4 h-4 text-bakery-caramel/40" />
              <input 
                type="text" 
                placeholder="Filtrar por nome ou pedido..."
                className="w-full pl-12 pr-4 py-2.5 bg-bakery-beige border border-bakery-caramel/10 rounded-2xl outline-none text-sm text-bakery-espresso shadow-sm focus:border-bakery-caramel transition-all"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex bg-bakery-beige rounded-2xl p-1 border border-bakery-caramel/10 shadow-sm">
                <button className="px-5 py-2 bg-bakery-brown text-white text-[10px] font-bold uppercase rounded-xl shadow-md">Kanban</button>
                <button className="px-5 py-2 text-bakery-caramel text-[10px] font-bold uppercase rounded-xl">Lista</button>
            </div>
          </div>
        </div>
      </header>

      {/* Kanban Board */}
      <div className="flex-1 overflow-x-auto custom-scrollbar p-8 lg:p-12">
        <div className="flex space-x-6 min-w-max h-full pb-8">
          {columns.map(column => (
            <div 
              key={column.id} 
              className="w-80 flex flex-col h-full group"
              onDrop={(e) => handleDrop(e, column.id)}
              onDragOver={handleDragOver}
            >
              {/* Header da Coluna */}
              <div className="flex items-center justify-between mb-6 px-2">
                <div className="flex items-center space-x-3">
                  <div className={`w-2 h-2 rounded-full ${column.color}`}></div>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-bakery-espresso">{column.label}</h3>
                  <span className="bg-bakery-beige text-bakery-caramel text-[10px] font-bold px-2.5 py-1 rounded-full border border-bakery-caramel/10 shadow-sm">
                    {getLeadsByColumn(column.id).length}
                  </span>
                </div>
                <MoreHorizontal size={14} className="text-bakery-caramel/40 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" />
              </div>

              {/* Área de Cards */}
              <div className="flex-1 bg-bakery-beige/30 rounded-[2.5rem] p-4 border border-bakery-caramel/5 overflow-y-auto custom-scrollbar space-y-4">
                {getLeadsByColumn(column.id).map(lead => (
                  <KanbanCard 
                    key={lead.id} 
                    lead={lead} 
                    onClick={() => navigate('/inbox')}
                    onDragStart={(e) => handleDragStart(e, lead.id)}
                  />
                ))}
                
                {getLeadsByColumn(column.id).length === 0 && (
                  <div className="h-32 border-2 border-dashed border-bakery-caramel/10 rounded-[2rem] flex flex-col items-center justify-center bg-bakery-cream/20">
                    <Wheat size={24} className="text-bakery-caramel/10 mb-2" />
                    <span className="text-[10px] font-bold text-bakery-caramel/20 uppercase tracking-widest italic text-center px-4">Nada por aqui no momento</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Botão flutuante de Ajuda IA */}
      <div className="fixed bottom-10 right-10 z-50">
        <div className="bg-bakery-brown text-white p-4 rounded-full shadow-2xl flex items-center space-x-3 cursor-pointer hover:scale-105 transition-transform group">
            <Bot size={24} className="group-hover:rotate-12 transition-transform" />
            <span className="text-xs font-bold uppercase tracking-wider pr-2">Sugestão de IA</span>
        </div>
      </div>
    </div>
  );
};

const KanbanCard: React.FC<{ lead: UILead; onClick: () => void; onDragStart: (e: React.DragEvent) => void }> = ({ lead, onClick, onDragStart }) => {
  const getChannelIcon = (channel?: MessageChannel) => {
    switch (channel) {
      case 'WhatsApp': case 'Loja Centro': case 'Loja Bairro': return <Phone size={12} className="text-green-600" />;
      case 'Instagram': return <Instagram size={12} className="text-pink-600" />;
      default: return <MessageSquare size={12} className="text-bakery-caramel" />;
    }
  };

  const timeAgo = useMemo(() => {
    const minutes = Math.floor((new Date().getTime() - lead.updatedAt.getTime()) / (1000 * 60));
    if (minutes < 1) return `Agora`;
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h`;
    return `${Math.floor(hours / 24)}d`;
  }, [lead.updatedAt]);

  const isVip = lead.patientName === 'Mariana Silva'; // Simulating VIP status visually

  return (
    <div 
      onClick={onClick}
      draggable
      onDragStart={onDragStart}
      className={`bg-white p-5 rounded-[1.8rem] border transition-all duration-300 cursor-grab active:cursor-grabbing group relative ${
        isVip ? 'border-bakery-caramel/30 shadow-warm' : 'border-bakery-caramel/10 shadow-sm hover:shadow-artisanal'
      }`}
    >
      {isVip && (
        <div className="absolute -top-2 -right-1 bg-bakery-brown text-white p-1 rounded-full shadow-md">
          <Star size={10} className="fill-white" />
        </div>
      )}

      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 bg-bakery-beige rounded-xl shadow-inner">
            {getChannelIcon(lead.channel)}
          </div>
          <span className="text-[9px] font-bold text-bakery-caramel/50 uppercase tracking-tighter">
            {lead.channel || 'Balcão'}
          </span>
        </div>
        <div className="flex items-center space-x-1.5">
           <Clock size={10} className="text-bakery-caramel/20" />
           <span className="text-[9px] font-bold text-bakery-caramel/40 uppercase">{timeAgo}</span>
        </div>
      </div>

      <h4 className="text-sm font-bold text-bakery-espresso mb-1 group-hover:text-bakery-brown transition-colors flex items-center">
        {lead.patientName}
        {isVip && <span className="ml-2 text-[8px] font-bold text-bakery-caramel uppercase">VIP</span>}
      </h4>
      <p className="text-[11px] text-bakery-brown/60 italic mb-4 line-clamp-2 font-medium leading-relaxed">
        {lead.interestExam || 'Interessado em novidades'}
      </p>

      <div className="flex items-center justify-between mb-4">
        {lead.estimatedValue && lead.estimatedValue > 0 ? (
          <div className="flex items-center space-x-1 text-bakery-success bg-bakery-success/5 px-2 py-1 rounded-lg border border-bakery-success/10">
            <DollarSign size={10} />
            <span className="text-[10px] font-bold">R$ {lead.estimatedValue.toFixed(2)}</span>
          </div>
        ) : (
          <div className="flex items-center space-x-1 text-bakery-caramel/40 bg-bakery-cream px-2 py-1 rounded-lg border border-bakery-caramel/10">
            <TrendingUp size={10} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Potencial</span>
          </div>
        )}
        
        <div className="flex flex-wrap gap-1 justify-end">
          {lead.tags.slice(0, 1).map(tag => (
            <span key={tag.id} className={`px-2 py-0.5 rounded-md text-[8px] font-bold uppercase tracking-tighter ${tag.color}`}>
              {tag.label}
            </span>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-bakery-caramel/5 flex items-center justify-between">
        {lead.movedByAi ? (
          <div className="flex items-center text-[9px] font-bold text-bakery-caramel uppercase italic tracking-tighter bg-bakery-caramel/5 px-2 py-1 rounded-lg border border-bakery-caramel/10">
            <Bot size={12} className="mr-1.5" /> IA Organizando
          </div>
        ) : (
          <div className="flex items-center text-[9px] font-bold text-bakery-caramel/30 uppercase tracking-tighter">
             <User size={12} className="mr-1.5" /> Humano
          </div>
        )}
        <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
           <span className="text-[8px] font-bold text-bakery-brown uppercase">Conversar</span>
           <ChevronRight size={10} className="text-bakery-brown" />
        </div>
      </div>
    </div>
  );
};
