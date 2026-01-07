
import React, { useState, useMemo } from 'react';
import { useLeads, BAKERY_TAGS } from '../contexts/LeadContext';
import { LeadStage, UILead, LeadTag } from '../types';
import { 
  ChevronRight, Search, Wheat, Tag as TagIcon, ArrowRight, Coffee, Filter,
  Sparkles, Send, Users, CheckCircle2, X, Plus, Info, MessageSquare
} from 'lucide-react';

export const LeadList: React.FC = () => {
  const { leads, loading } = useLeads();
  const [search, setSearch] = useState('');
  const [filterExam, setFilterExam] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('todos');

  const availableExams = useMemo(() => Array.from(new Set(leads.map(l => l.interestExam).filter(Boolean))), [leads]);
  const tagOptions = Object.values(BAKERY_TAGS);

  const filteredLeads = useMemo(() => {
    return leads.filter(lead => {
      const matchSearch = (lead.patientName + lead.phoneNumber).toLowerCase().includes(search.toLowerCase());
      const matchExam = filterExam ? lead.interestExam === filterExam : true;
      const matchStatus = filterStatus !== 'todos' ? lead.stage === filterStatus : true;
      const matchTags = selectedTags.length > 0 
        ? selectedTags.every(tagId => lead.tags.some(t => t.id === tagId))
        : true;
      return matchSearch && matchExam && matchStatus && matchTags;
    });
  }, [leads, search, filterExam, filterStatus, selectedTags]);

  const toggleTag = (tagId: string) => {
    setSelectedTags(prev => 
      prev.includes(tagId) ? prev.filter(id => id !== tagId) : [...prev, tagId]
    );
  };

  const getStatusChip = (stage: LeadStage) => {
    switch (stage) {
      case LeadStage.CONFIRMADO: return 'bg-bakery-success/10 text-bakery-success border-bakery-success/20';
      case LeadStage.RECUSOU: return 'bg-bakery-alert/10 text-bakery-alert border-bakery-alert/20';
      case LeadStage.DEFINICAO: return 'bg-bakery-caramel/10 text-bakery-caramel border-bakery-caramel/20';
      default: return 'bg-bakery-cream text-bakery-brown border-bakery-brown/10';
    }
  };

  if (loading) return (
    <div className="p-8 flex items-center justify-center h-screen bg-bakery-cream">
      <div className="flex flex-col items-center">
        <Coffee className="w-12 h-12 text-bakery-caramel mb-4 animate-bounce" />
        <span className="text-sm font-bold tracking-widest text-bakery-brown uppercase">Consultando balcão...</span>
      </div>
    </div>
  );

  return (
    <div className="p-8 lg:p-12 space-y-8 animate-in fade-in duration-500 max-w-7xl mx-auto pb-24">
       <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
            <nav className="flex items-center space-x-2 text-[10px] font-bold text-bakery-caramel uppercase tracking-[0.2em] mb-2">
              <span>BreadAI</span>
              <ChevronRight size={10} />
              <span className="text-bakery-brown">Gestão de Vizinhos</span>
            </nav>
            <h1 className="text-4xl font-serif font-bold text-bakery-espresso tracking-tight">Base de Clientes</h1>
            <p className="text-bakery-brown/60 mt-1">Sua comunidade organizada automaticamente por etiquetas inteligentes.</p>
        </div>
        <div className="flex space-x-4 items-center">
            <div className="flex bg-bakery-beige rounded-2xl px-5 py-2.5 border border-bakery-caramel/20 shadow-sm items-center">
               <Users className="w-4 h-4 text-bakery-caramel mr-2" />
               <span className="text-xs font-bold text-bakery-brown uppercase tracking-wider">Total: {filteredLeads.length}</span>
            </div>
            <div className="flex bg-bakery-brown rounded-2xl px-5 py-2.5 border border-bakery-brown shadow-sm items-center text-white">
               <TagIcon className="w-4 h-4 mr-2" />
               <span className="text-xs font-bold uppercase tracking-wider">IA Ativa</span>
            </div>
        </div>
      </header>

      {/* Advanced Filter Bar */}
      <div className="bg-bakery-beige p-6 rounded-[2.5rem] shadow-warm border border-bakery-caramel/10 space-y-6">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="relative flex-1 min-w-[300px]">
              <Search className="absolute left-5 top-4 w-4 h-4 text-bakery-caramel/40" />
              <input 
                  type="text" 
                  placeholder="Nome, telefone ou produto..." 
                  className="w-full pl-14 pr-5 py-3.5 bg-bakery-cream border border-bakery-caramel/10 rounded-2xl outline-none text-sm text-bakery-espresso transition-all placeholder:text-bakery-caramel/50 shadow-inner focus:bg-white"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
              />
          </div>
          <select 
              className="px-6 py-3.5 bg-bakery-cream border border-bakery-caramel/10 rounded-2xl outline-none text-sm font-bold text-bakery-espresso cursor-pointer hover:bg-white transition-colors min-w-[180px]"
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
          >
              <option value="todos">Status</option>
              {Object.values(LeadStage).map(st => <option key={st} value={st}>{st}</option>)}
          </select>
          <select 
              className="px-6 py-3.5 bg-bakery-cream border border-bakery-caramel/10 rounded-2xl outline-none text-sm font-bold text-bakery-espresso cursor-pointer hover:bg-white transition-colors min-w-[180px]"
              value={filterExam}
              onChange={e => setFilterExam(e.target.value)}
          >
              <option value="">Produtos</option>
              {availableExams.map(ex => <option key={ex} value={ex}>{ex}</option>)}
          </select>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-bakery-caramel/5">
          <div className="flex items-center mr-4">
            <Filter size={14} className="text-bakery-caramel mr-2" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-bakery-caramel">Etiquetas:</span>
          </div>
          {tagOptions.map(tag => (
            <button
              key={tag.id}
              onClick={() => toggleTag(tag.id)}
              className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-tighter border transition-all ${
                selectedTags.includes(tag.id)
                  ? 'bg-bakery-brown text-white border-bakery-brown shadow-md scale-105'
                  : 'bg-white text-bakery-caramel border-bakery-caramel/10 hover:border-bakery-caramel/30'
              }`}
            >
              {tag.label}
            </button>
          ))}
          {selectedTags.length > 0 && (
            <button onClick={() => setSelectedTags([])} className="text-[10px] font-bold uppercase text-bakery-alert ml-2">Limpar</button>
          )}
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-bakery-beige rounded-[2.5rem] shadow-artisanal border border-bakery-caramel/10 overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead>
                    <tr className="border-b border-bakery-caramel/10 bg-bakery-caramel/5">
                        <th className="px-10 py-6 text-[10px] font-bold uppercase tracking-[0.2em] text-bakery-caramel">Vizinho</th>
                        <th className="px-10 py-6 text-[10px] font-bold uppercase tracking-[0.2em] text-bakery-caramel">Perfil IA / Etiquetas</th>
                        <th className="px-10 py-6 text-[10px] font-bold uppercase tracking-[0.2em] text-bakery-caramel">Favorito</th>
                        <th className="px-10 py-6 text-[10px] font-bold uppercase tracking-[0.2em] text-bakery-caramel">Situação</th>
                        <th className="px-10 py-6 text-[10px] font-bold uppercase tracking-[0.2em] text-bakery-caramel text-right">Ação</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-bakery-caramel/5">
                    {filteredLeads.map(lead => (
                        <tr key={lead.id} className="hover:bg-bakery-cream transition-colors group">
                            <td className="px-10 py-7">
                              <div className="flex items-center space-x-4">
                                <div className="w-10 h-10 rounded-2xl bg-bakery-brown/10 flex items-center justify-center font-bold text-bakery-brown group-hover:bg-bakery-caramel group-hover:text-white transition-all shadow-sm">
                                  {lead.patientName.charAt(0)}
                                </div>
                                <div>
                                    <span className="font-bold text-bakery-espresso block group-hover:text-bakery-brown transition-colors">{lead.patientName}</span>
                                    <span className="text-[10px] text-bakery-brown/50 font-mono">{lead.phoneNumber}</span>
                                </div>
                              </div>
                            </td>
                            <td className="px-10 py-7">
                                <div className="flex flex-wrap gap-2">
                                    {lead.tags.map(tag => (
                                        <span key={tag.id} className={`px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase tracking-tighter flex items-center ${tag.color}`}>
                                          {tag.isAiGenerated && <Sparkles size={10} className="mr-1" />}
                                          {tag.label}
                                        </span>
                                    ))}
                                </div>
                            </td>
                            <td className="px-10 py-7 text-bakery-brown/70 font-bold italic">{lead.interestExam || 'Consulta Balcão'}</td>
                            <td className="px-10 py-7">
                                <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest border ${getStatusChip(lead.stage)}`}>
                                    {lead.stage}
                                </span>
                            </td>
                            <td className="px-10 py-7 text-right">
                              <button className="p-2.5 rounded-xl bg-bakery-cream text-bakery-caramel shadow-sm group-hover:bg-bakery-caramel group-hover:text-white transition-all">
                                <ArrowRight size={16} />
                              </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};
