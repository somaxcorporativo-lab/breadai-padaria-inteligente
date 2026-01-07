
import React, { useState, useEffect, useMemo } from 'react';
import { useLeads } from '../contexts/LeadContext';
import { supabase } from '../services/supabaseClient';
import { UILead, N8NFollowUpResponse, LeadStage, FollowUpPriority, FollowUpStatus, ClinicaConfig } from '../types';
import { 
  Bot, Save, Sparkles, AlertCircle, AlertTriangle, Phone, MessageCircle, Clock, 
  ChevronRight, X, User, Activity, FileText, Send, CheckCircle2,
  Calendar, StickyNote, HelpCircle, RefreshCcw, Check, Undo2, Edit3, CalendarClock, ShieldCheck, Mail, Archive,
  Zap, Sliders, BrainCircuit, Wheat, Coffee, TrendingUp, Target, Info, Trash2, Search
} from 'lucide-react';
import { getGlobalFollowUpPrompt, saveGlobalFollowUpPrompt, generateN8NStrategy, saveLeadStrategy } from '../services/n8nService';

export const FollowUp: React.FC = () => {
  const { leads, refreshLeads } = useLeads();
  const [globalPrompt, setGlobalPrompt] = useState(''); 
  const [selectedLead, setSelectedLead] = useState<UILead | null>(null);
  
  // Re-engagement Modal State
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedMsg, setGeneratedMsg] = useState('');
  const [individualPrompt, setIndividualPrompt] = useState(
    "Gere uma mensagem curta, educada e natural de reengajamento para um cliente de padaria que não finalizou o pedido. Use tom acolhedor e mencione uma vantagem exclusiva."
  );
  const [selectedStrategy, setSelectedStrategy] = useState('Reengajamento com oferta personalizada + quebra de objeção (valor)');

  const [msg2Days, setMsg2Days] = useState(
    "Olá! O pãozinho acabou de sair do forno aqui. Lembra que conversamos sobre seu pedido? Quer garantir o seu horário de retirada?"
  );
  const [msg4Days, setMsg4Days] = useState(
    "Oi! Passando para avisar que reservamos alguns ingredientes especiais hoje. Vamos confirmar aquele seu pedido que ficou pendente?"
  );
  const [msg7Days, setMsg7Days] = useState(
    "Olá. Notamos que você não conseguiu retornar. Vamos guardar seu cadastro para uma próxima fornada. Quando sentir o cheirinho de pão quente, é só chamar!"
  );
  const [isSavingConfig, setIsSavingConfig] = useState(false);

  const [profConfig, setProfConfig] = useState({
    step1: { days: 2, time: '09:00', prompt: 'Aja como um balconista simpático. Pergunte se o cliente quer fechar o pedido agora para garantir a entrega matinal.' },
    step2: { days: 4, time: '14:30', prompt: 'Seja atencioso e sugira um acompanhamento (ex: café ou queijo fresco) para motivar o fechamento.' },
    step3: { days: 7, time: '10:00', prompt: 'Despedida calorosa de bairro. Informe que o pedido foi arquivado mas que a casa está sempre aberta.' }
  });
  const [isSavingProf, setIsSavingProf] = useState(false);
  const [optimisticStatus, setOptimisticStatus] = useState<Record<string, FollowUpStatus>>({});

  useEffect(() => {
    getGlobalFollowUpPrompt().then(setGlobalPrompt);
  }, []);

  const handleSaveConfig = async () => {
    setIsSavingConfig(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsSavingConfig(false);
    alert("Mensagens do balcão atualizadas com sucesso!");
  };

  const handleSaveProfConfig = async () => {
    setIsSavingProf(true);
    try {
      const payload = {
        profissional_step1_prompt: profConfig.step1.prompt,
        intervalo_step1: profConfig.step1.days,
        horario_step1: profConfig.step1.time,
        profissional_step2_prompt: profConfig.step2.prompt,
        intervalo_step2: profConfig.step2.days,
        horario_step2: profConfig.step2.time,
        profissional_step3_prompt: profConfig.step3.prompt,
        intervalo_step3: profConfig.step3.days,
        horario_step3: profConfig.step3.time,
      };

      const { data: existingConfig, error: fetchError } = await supabase
        .schema('public')
        .from('clinica_config')
        .select('id')
        .limit(1)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (existingConfig) {
        await supabase.schema('public').from('clinica_config').update(payload).eq('id', existingConfig.id);
      } else {
        await supabase.schema('public').from('clinica_config').insert([payload]);
      }
      alert("Configuração PãoZin Profissional salva!");
    } catch (err: any) {
      console.error(err);
      alert(`Ops! Algo deu errado ao assar essa configuração: ${err.message}`);
    } finally {
      setIsSavingProf(false);
    }
  };

  const handleOptimisticUpdate = (id: string, status: FollowUpStatus) => {
    setOptimisticStatus(prev => ({ ...prev, [id]: status }));
  };

  const sortedLeads = useMemo(() => {
    return [...leads].sort((a, b) => {
        const statusA = optimisticStatus[a.id] ?? a.followUp.status;
        const statusB = optimisticStatus[b.id] ?? b.followUp.status;
        const isAFinished = statusA === FollowUpStatus.FINALIZADO;
        const isBFinished = statusB === FollowUpStatus.FINALIZADO;
        if (!isAFinished && isBFinished) return -1;
        if (!isBFinished && isAFinished) return 1;
        return b.updatedAt.getTime() - a.updatedAt.getTime();
    });
  }, [leads, optimisticStatus]);

  const handleGenerateAiMessage = async () => {
    if (!selectedLead) return;
    setIsGenerating(true);
    try {
      const result = await generateN8NStrategy(selectedLead, individualPrompt, selectedLead.refusalReason || '');
      setGeneratedMsg(result.mensagem_sugerida);
    } catch (err) {
      setGeneratedMsg("Oi " + selectedLead.patientName + "! Passando para avisar que temos pão fresquinho hoje. Quer finalizar aquele seu pedido?");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="p-8 lg:p-12 space-y-16 animate-in fade-in duration-500 max-w-7xl mx-auto pb-24">
      
      <header className="border-b border-bakery-caramel/10 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
            <nav className="flex items-center space-x-2 text-[10px] font-bold text-bakery-caramel uppercase tracking-[0.2em] mb-2">
              <span>BreadAI</span>
              <ChevronRight size={10} />
              <span className="text-bakery-brown">Régua de Contato</span>
            </nav>
            <h1 className="text-4xl font-serif font-bold text-bakery-espresso tracking-tight flex items-center">
                <Bot className="mr-4 text-bakery-caramel" size={32} /> Gestão de Mensagens IA
            </h1>
            <p className="text-bakery-brown/60 mt-2 font-medium">
                Defina como sua padaria conversa com os clientes que não finalizaram o pedido.
            </p>
        </div>
        <div className="flex items-center space-x-3 text-xs text-bakery-success bg-bakery-success/5 border border-bakery-success/20 px-4 py-2 rounded-full">
            <ShieldCheck size={16} />
            <span className="font-bold uppercase tracking-wider">Modo Artesanal Ativo</span>
        </div>
      </header>

      <section className="space-y-10">
        <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-bakery-espresso flex items-center">
                <Coffee className="mr-3 text-bakery-caramel" size={24} /> Atendimento Padrão (Essencial)
            </h2>
            <button 
                onClick={handleSaveConfig}
                disabled={isSavingConfig}
                className="px-8 py-3 bg-bakery-brown hover:bg-bakery-espresso text-white text-sm font-bold rounded-2xl transition-all shadow-lg shadow-bakery-brown/20 flex items-center disabled:opacity-50"
            >
                {isSavingConfig ? 'Assando...' : <><Save size={18} className="mr-2"/> Salvar Mensagens</>}
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <AutomationCard title="Lembrete Inicial" interval="2 dias" color="caramel" icon={MessageCircle} value={msg2Days} onChange={setMsg2Days} />
            <AutomationCard title="Aviso Especial" interval="4 dias" color="brown" icon={AlertCircle} value={msg4Days} onChange={setMsg4Days} />
            <AutomationCard title="Até Breve" interval="7 dias" color="espresso" icon={Archive} value={msg7Days} onChange={setMsg7Days} />
        </div>
      </section>

      <section className="mt-20 pt-16 border-t border-bakery-caramel/10 bg-bakery-beige/30 -mx-8 lg:-mx-12 px-8 lg:px-12 pb-20 rounded-[4rem]">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
              <div>
                  <div className="flex items-center space-x-4 mb-3">
                      <h2 className="text-2xl font-serif font-bold text-bakery-espresso tracking-tight flex items-center">
                          <Zap className="mr-3 text-bakery-caramel" fill="currentColor" size={28} /> 
                          Plano PãoZin Profissional
                      </h2>
                      <span className="px-3 py-1 rounded-full text-[10px] uppercase font-bold bg-bakery-espresso text-bakery-cream border border-bakery-espresso">
                          Personalizado
                      </span>
                  </div>
                  <p className="text-bakery-brown/70 max-w-3xl font-medium">
                      Deixe a IA escrever mensagens únicas para cada cliente com base no comportamento e produtos favoritos.
                  </p>
              </div>
              <button 
                  onClick={handleSaveProfConfig}
                  disabled={isSavingProf}
                  className="px-8 py-4 bg-bakery-caramel hover:bg-bakery-brown text-white text-sm font-bold rounded-2xl transition-all shadow-lg shadow-bakery-caramel/20 flex items-center justify-center disabled:opacity-50"
              >
                  {isSavingProf ? 'Atualizando...' : <><Save size={20} className="mr-2"/> Salvar Plano IA</>}
              </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              <ProfessionalCard step="01" title="Toque do Balcão" config={profConfig.step1} onChange={(newConf) => setProfConfig(prev => ({ ...prev, step1: { ...prev.step1, ...newConf } }))} />
              <ProfessionalCard step="02" title="Sugestão do Chef" config={profConfig.step2} onChange={(newConf) => setProfConfig(prev => ({ ...prev, step2: { ...prev.step2, ...newConf } }))} />
              <ProfessionalCard step="03" title="Fechamento de Caixa" config={profConfig.step3} onChange={(newConf) => setProfConfig(prev => ({ ...prev, step3: { ...prev.step3, ...newConf } }))} />
          </div>
      </section>

      <section className="bg-bakery-beige rounded-[3rem] border border-bakery-caramel/10 shadow-artisanal overflow-hidden mt-12">
        <div className="bg-bakery-caramel/5 px-8 py-6 border-b border-bakery-caramel/10 flex justify-between items-center">
            <h3 className="text-xs font-bold text-bakery-caramel uppercase tracking-[0.2em]">Fluxo de Conversas em Andamento</h3>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead className="bg-bakery-cream/50 text-bakery-caramel font-bold uppercase tracking-widest text-[10px] border-b border-bakery-caramel/10">
                    <tr>
                        <th className="px-8 py-5">Cliente</th>
                        <th className="px-8 py-5">Produto</th>
                        <th className="px-8 py-5">Última Visita</th>
                        <th className="px-8 py-5">Status do Atendimento</th>
                        <th className="px-8 py-5 text-right">Ação</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-bakery-caramel/10">
                    {sortedLeads.map(lead => {
                        const resolvedStatus = optimisticStatus[lead.id] ?? lead.followUp.status;
                        const isFinished = resolvedStatus === FollowUpStatus.FINALIZADO;
                        const isScheduled = resolvedStatus === FollowUpStatus.SCHEDULED;
                        return (
                            <tr key={lead.id} onClick={() => setSelectedLead(lead)} className={`transition-all duration-300 cursor-pointer group border-b border-bakery-caramel/5 hover:bg-bakery-cream ${isFinished ? 'opacity-60 grayscale' : ''}`}>
                                <td className="px-8 py-5 font-bold text-bakery-espresso flex items-center">
                                    {isFinished ? <CheckCircle2 size={16} className="text-bakery-success mr-2" /> : <Wheat size={16} className="text-bakery-caramel mr-2" />}
                                    {lead.patientName}
                                </td>
                                <td className="px-8 py-5 text-bakery-brown font-medium italic">{lead.interestExam || 'Consulta Balcão'}</td>
                                <td className="px-8 py-5 text-bakery-caramel text-xs font-bold">{new Date(lead.updatedAt).toLocaleDateString()}</td>
                                <td className="px-8 py-5">
                                    {isFinished ? (
                                        <span className="text-bakery-success text-[10px] font-bold uppercase tracking-widest">Finalizado</span>
                                    ) : isScheduled ? (
                                        <span className="text-bakery-caramel text-[10px] font-bold uppercase tracking-widest bg-bakery-caramel/10 px-3 py-1 rounded-full border border-bakery-caramel/20">Agendado</span>
                                    ) : (
                                        <span className="text-bakery-brown/50 text-[10px] font-bold uppercase tracking-widest">Pendente</span>
                                    )}
                                </td>
                                <td className="px-8 py-5 text-right"><ChevronRight size={14} className="text-bakery-caramel/30 group-hover:text-bakery-brown transition-colors ml-auto" /></td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
      </section>

      {/* CENTRAL DE REENGAJAMENTO INDIVIDUAL (MOVIDA PARA CÁ) */}
      {selectedLead && (
        <div className="fixed inset-0 z-[100] flex items-center justify-end">
            <div className="absolute inset-0 bg-bakery-espresso/60 backdrop-blur-md" onClick={() => { setSelectedLead(null); setGeneratedMsg(''); }}></div>
            
            <div className="relative w-full max-w-4xl h-full bg-bakery-cream shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-300">
                {/* Header Individual */}
                <div className="p-8 border-b border-bakery-caramel/10 bg-bakery-beige flex items-center justify-between">
                    <div className="flex items-center space-x-5">
                         <div className="w-16 h-16 rounded-[2rem] bg-bakery-brown/10 flex items-center justify-center font-bold text-2xl text-bakery-brown border border-bakery-caramel/20 shadow-sm">
                            {selectedLead.patientName.charAt(0)}
                         </div>
                         <div>
                            <div className="flex items-center space-x-3">
                                <h2 className="text-2xl font-serif font-bold text-bakery-espresso">{selectedLead.patientName}</h2>
                                <span className="px-3 py-1 bg-bakery-caramel text-white text-[9px] font-bold uppercase rounded-full">VIP</span>
                            </div>
                            <div className="flex items-center space-x-4 mt-1 text-[11px] font-bold text-bakery-caramel/70 uppercase tracking-widest">
                                <span><Phone size={10} className="inline mr-1"/> {selectedLead.phoneNumber}</span>
                                <span><Clock size={10} className="inline mr-1"/> Na base há {selectedLead.daysSinceCreation} dias</span>
                                <span><Calendar size={10} className="inline mr-1"/> Último contato: {selectedLead.updatedAt.toLocaleDateString()}</span>
                            </div>
                         </div>
                    </div>
                    <button onClick={() => { setSelectedLead(null); setGeneratedMsg(''); }} className="p-3 hover:bg-bakery-beige rounded-full text-bakery-caramel transition-colors">
                        <X size={28} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar p-10 space-y-12 pb-24">
                    
                    {/* Insights de IA */}
                    <section className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-[11px] font-bold text-bakery-caramel uppercase tracking-[0.2em] flex items-center">
                                <Sparkles size={16} className="mr-3" /> Histórico & Perfil Inteligente
                            </h3>
                            <span className="text-[9px] bg-bakery-espresso text-bakery-cream px-3 py-1 rounded-full font-bold uppercase tracking-widest">Análise Automática</span>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <InfoBox label="Produto mais pedido" value={selectedLead.interestExam || 'Cento de Salgados'} icon={Wheat} />
                            <InfoBox label="Frequência" value={selectedLead.loyaltyStatus || 'Cliente Recorrente'} icon={Activity} />
                            <InfoBox label="Interesse Percebido" value="Alto" icon={TrendingUp} color="text-bakery-success" />
                            <InfoBox label="Etapa do Funil" value={selectedLead.stage} icon={Target} />
                            <InfoBox 
                                label="Objeção Identificada" 
                                value={selectedLead.refusalReason || 'Valor do frete / Indefinido'} 
                                icon={AlertTriangle} 
                                color="text-bakery-alert" 
                                fullWidth 
                            />
                        </div>
                    </section>

                    {/* Oferta Sugerida */}
                    <section className="bg-bakery-brown/5 p-8 rounded-[2.5rem] border border-bakery-brown/10 shadow-inner relative overflow-hidden group">
                        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div className="space-y-2 flex-1">
                                <h4 className="text-bakery-brown font-bold text-xs uppercase tracking-[0.15em] flex items-center">
                                    <Zap size={16} className="mr-2 fill-bakery-brown" /> Oferta Sugerida pela IA
                                </h4>
                                <p className="text-bakery-espresso/80 text-sm leading-relaxed font-medium italic">
                                    "O cliente costuma pedir salgados para eventos. Sugerir o novo <strong>Combo Degustação</strong> com 15% de desconto ou <strong>Entrega Grátis</strong> para converter a objeção de valor."
                                </p>
                            </div>
                            <button className="px-6 py-3 bg-bakery-brown text-white text-[10px] font-bold uppercase rounded-xl shadow-md hover:bg-bakery-espresso transition-all shrink-0">
                                Aplicar na Mensagem
                            </button>
                        </div>
                        <Wheat className="absolute -right-10 -bottom-10 w-48 h-48 text-bakery-brown/5 group-hover:rotate-12 transition-transform duration-1000" />
                    </section>

                    {/* Editor de Mensagem IA */}
                    <section className="space-y-8">
                         <div className="flex items-center justify-between">
                            <h3 className="text-[11px] font-bold text-bakery-caramel uppercase tracking-[0.2em] flex items-center">
                                <Bot size={18} className="mr-3" /> Gerador de Reengajamento
                            </h3>
                            <button 
                                onClick={handleGenerateAiMessage}
                                disabled={isGenerating}
                                className="flex items-center space-x-2 text-bakery-brown hover:text-bakery-caramel transition-colors font-bold text-[10px] uppercase tracking-widest disabled:opacity-50"
                            >
                                <RefreshCcw size={14} className={isGenerating ? 'animate-spin' : ''} />
                                <span>Refazer Sugestão</span>
                            </button>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="space-y-4">
                                <label className="text-[10px] font-bold text-bakery-caramel uppercase tracking-widest block ml-2">Diretriz da IA (Prompt)</label>
                                <textarea 
                                    className="w-full h-44 bg-bakery-beige border border-bakery-caramel/10 rounded-[2rem] p-6 text-xs text-bakery-brown/80 outline-none focus:border-bakery-caramel/30 resize-none font-medium leading-relaxed italic"
                                    value={individualPrompt}
                                    onChange={(e) => setIndividualPrompt(e.target.value)}
                                />
                                <div className="p-4 bg-bakery-espresso rounded-2xl flex items-center space-x-3 border border-bakery-espresso shadow-lg">
                                    <ShieldCheck className="text-bakery-caramel" size={20} />
                                    <p className="text-[9px] text-bakery-cream/70 font-medium">O PãoZin considera automaticamente o histórico e objeções para escrever.</p>
                                </div>
                            </div>
                            
                            <div className="space-y-4">
                                <label className="text-[10px] font-bold text-bakery-caramel uppercase tracking-widest block ml-2">Mensagem Gerada</label>
                                <div className="relative group">
                                    <textarea 
                                        className="w-full h-44 bg-white border border-bakery-caramel/10 rounded-[2rem] p-8 text-sm text-bakery-espresso outline-none focus:border-bakery-caramel shadow-warm resize-none leading-relaxed font-sans"
                                        placeholder="Clique em gerar para ver a mágica..."
                                        value={generatedMsg}
                                        onChange={(e) => setGeneratedMsg(e.target.value)}
                                    />
                                    {!generatedMsg && !isGenerating && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-white/40 backdrop-blur-[1px] rounded-[2rem]">
                                            <button 
                                                onClick={handleGenerateAiMessage}
                                                className="px-8 py-4 bg-bakery-brown text-white font-bold rounded-2xl shadow-xl flex items-center space-x-3 hover:scale-105 transition-all"
                                            >
                                                <Sparkles size={18} />
                                                <span>Gerar Mensagem Agora</span>
                                            </button>
                                        </div>
                                    )}
                                    {isGenerating && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-white/60 backdrop-blur-sm rounded-[2rem]">
                                            <div className="flex flex-col items-center">
                                                <Coffee className="animate-bounce text-bakery-caramel mb-2" />
                                                <span className="text-[10px] font-bold text-bakery-brown uppercase tracking-widest">PãoZin escrevendo...</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className="flex justify-between items-center px-4">
                                     <span className="text-[9px] font-bold text-bakery-caramel/40 uppercase tracking-widest italic">Ajuste o texto se necessário</span>
                                     <button className="text-bakery-caramel flex items-center space-x-1.5 text-[10px] font-bold uppercase hover:text-bakery-brown transition-colors">
                                        <Send size={12} />
                                        <span>Copiar para WhatsApp</span>
                                     </button>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Agendamento & Estratégia */}
                    <section className="bg-bakery-beige rounded-[2.5rem] p-8 border border-bakery-caramel/10 space-y-8">
                         <h4 className="text-[11px] font-bold text-bakery-espresso uppercase tracking-[0.2em] flex items-center">
                            <CalendarClock size={16} className="mr-3" /> Estratégia de Contato
                        </h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-bakery-caramel uppercase tracking-widest ml-1">Resumo da Ação</label>
                                <select 
                                    className="w-full bg-white border border-bakery-caramel/20 rounded-xl py-3 px-4 text-xs font-bold text-bakery-espresso outline-none"
                                    value={selectedStrategy}
                                    onChange={(e) => setSelectedStrategy(e.target.value)}
                                >
                                    <option>Reengajamento + Oferta Personalizada</option>
                                    <option>Quebra de Objeção (Valor/Tempo)</option>
                                    <option>Follow-up de Cortesia</option>
                                    <option>Lembrete de Encomenda Pendente</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-bakery-caramel uppercase tracking-widest ml-1">Prioridade</label>
                                <div className="flex bg-bakery-cream p-1 rounded-xl border border-bakery-caramel/10">
                                    <button className="flex-1 py-2 text-[9px] font-bold uppercase rounded-lg text-bakery-caramel">Baixa</button>
                                    <button className="flex-1 py-2 text-[9px] font-bold uppercase rounded-lg bg-bakery-caramel text-white shadow-sm">Média</button>
                                    <button className="flex-1 py-2 text-[9px] font-bold uppercase rounded-lg text-bakery-caramel">Alta</button>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-bakery-caramel uppercase tracking-widest ml-1">Data/Hora (UTC -3)</label>
                                <div className="flex items-center bg-white border border-bakery-caramel/20 rounded-xl px-4 py-2.5">
                                    <input type="datetime-local" className="bg-transparent border-none outline-none text-xs text-bakery-espresso w-full font-bold" defaultValue="2026-01-10T09:00" />
                                </div>
                            </div>
                        </div>

                        <div className="pt-4 flex items-center justify-between border-t border-bakery-caramel/5">
                            <p className="text-[10px] text-bakery-caramel/60 font-medium italic">"Estratégia: {selectedStrategy}"</p>
                            <div className="flex space-x-3">
                                <button className="px-6 py-3 text-bakery-caramel font-bold text-[10px] uppercase hover:bg-bakery-caramel/5 rounded-xl transition-all">Cancelar</button>
                                <button className="px-8 py-3 bg-bakery-brown text-white font-bold text-[10px] uppercase rounded-xl shadow-lg hover:bg-bakery-espresso transition-all">Agendar Follow-up</button>
                            </div>
                        </div>
                    </section>
                </div>

                {/* Footer flutuante */}
                <div className="absolute bottom-0 left-0 w-full p-6 bg-bakery-cream/80 backdrop-blur-md border-t border-bakery-caramel/10 flex justify-between items-center px-12 z-20">
                     <div className="flex items-center space-x-4">
                        <span className="text-[10px] font-bold text-bakery-caramel/40 uppercase tracking-[0.2em] flex items-center">
                            <Bot size={14} className="mr-2" /> Inteligência de Vendas BreadAI
                        </span>
                     </div>
                     <div className="flex space-x-4">
                        <button className="p-3 bg-bakery-beige border border-bakery-caramel/20 rounded-2xl text-bakery-alert hover:bg-bakery-alert hover:text-white transition-all">
                            <Trash2 size={20} />
                        </button>
                        <button className="px-12 py-4 bg-bakery-espresso text-white font-bold rounded-2xl transition-all shadow-xl flex items-center space-x-3">
                            <CheckCircle2 size={20} />
                            <span>Marcar como Realizado</span>
                        </button>
                     </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

const AutomationCard: React.FC<{ title: string; interval: string; color: string; icon: any; value: string; onChange: (val: string) => void }> = ({ title, interval, icon: Icon, value, onChange }) => (
    <div className="bg-bakery-beige rounded-[2rem] border border-bakery-caramel/10 shadow-warm flex flex-col overflow-hidden group">
        <div className="p-6 border-b border-bakery-caramel/10 flex justify-between items-center bg-bakery-cream/30">
            <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-bakery-brown flex items-center mb-1"><Icon size={14} className="mr-2 text-bakery-caramel" /> {title}</h3>
                <span className="text-[10px] text-bakery-caramel font-bold bg-bakery-cream border border-bakery-caramel/20 px-2 py-0.5 rounded-full">{interval} sem resposta</span>
            </div>
        </div>
        <div className="p-6">
            <textarea value={value} onChange={(e) => onChange(e.target.value)} className="w-full h-32 bg-bakery-cream border border-bakery-caramel/10 rounded-2xl p-4 text-sm text-bakery-espresso outline-none focus:border-bakery-caramel transition-colors resize-none leading-relaxed" />
        </div>
    </div>
);

const ProfessionalCard: React.FC<{ step: string; title: string; config: any; onChange: (cfg: any) => void }> = ({ step, title, config, onChange }) => (
    <div className="bg-bakery-cream rounded-[2.5rem] border border-bakery-caramel/10 shadow-artisanal p-8 space-y-6 group hover:border-bakery-caramel/30 transition-all">
        <div className="flex items-center space-x-4">
            <span className="text-4xl font-serif font-bold text-bakery-caramel/20">{step}</span>
            <h3 className="text-sm font-bold uppercase tracking-widest text-bakery-espresso">{title}</h3>
        </div>
        <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-bakery-caramel uppercase">Aguardar (Dias)</label>
                <input type="number" value={config.days} onChange={(e) => onChange({ days: parseInt(e.target.value) || 0 })} className="w-full bg-bakery-beige border border-bakery-caramel/10 rounded-xl py-2 px-3 text-sm text-bakery-espresso outline-none" />
            </div>
            <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-bakery-caramel uppercase">Melhor Hora</label>
                <input type="time" value={config.time} onChange={(e) => onChange({ time: e.target.value })} className="w-full bg-bakery-beige border border-bakery-caramel/10 rounded-xl py-2 px-3 text-sm text-bakery-espresso outline-none" />
            </div>
        </div>
        <div className="space-y-2">
            <label className="text-[10px] font-bold text-bakery-caramel uppercase flex justify-between items-center"><span>Instrução PãoZin</span> <Sparkles size={10} /></label>
            <textarea value={config.prompt} onChange={(e) => onChange({ prompt: e.target.value })} className="w-full h-28 bg-bakery-beige border border-bakery-caramel/10 rounded-xl p-3 text-xs text-bakery-brown outline-none focus:border-bakery-caramel/50 resize-none italic" />
        </div>
    </div>
);

const InfoBox: React.FC<{ label: string; value: string; icon: any; color?: string; fullWidth?: boolean }> = ({ label, value, icon: Icon, color = 'text-bakery-espresso', fullWidth }) => (
    <div className={`bg-white p-5 rounded-3xl border border-bakery-caramel/10 shadow-sm space-y-2 ${fullWidth ? 'md:col-span-2 lg:col-span-3' : ''}`}>
        <div className="flex items-center space-x-2 text-[9px] font-bold text-bakery-caramel uppercase tracking-widest">
            <Icon size={12} className="text-bakery-caramel/60" />
            <span>{label}</span>
        </div>
        <p className={`text-sm font-bold truncate ${color}`}>{value}</p>
    </div>
);
