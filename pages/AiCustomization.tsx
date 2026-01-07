import React, { useState, useEffect } from 'react';
import { Bot, Save, CheckCircle2, History, Coffee, Sparkles, ChevronRight } from 'lucide-react';

export const AiCustomization: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  useEffect(() => {
    setPrompt(
`Você é o PãoZin, assistente virtual inteligente da Padaria Gourmet.
Seu objetivo é encantar clientes, tirar dúvidas sobre o cardápio e anotar pedidos via WhatsApp.

Diretrizes de Tom:
- Seja amigável, receptivo (como um bom padeiro) e eficiente.
- Use emojis relacionados (🥐, ☕, 🥖) para tornar a conversa leve.
- Sugira acompanhamentos (Upsell): Se pedirem pão, ofereça café ou frios.

Informações da Padaria:
- Pão Francês saindo quente às 07:00, 10:00 e 16:00.
- Aceitamos Pix, Cartões de Crédito e Débito.
- Entregas em até 2km para pedidos acima de R$ 30,00.
- Horário: 06:30 às 20:00.`
    );
    setLastSaved(new Date());
  }, []);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setLastSaved(new Date());
    }, 1000);
  };

  return (
    <div className="p-8 lg:p-12 space-y-12 animate-in fade-in duration-700 max-w-7xl mx-auto pb-24">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-bakery-caramel/10 pb-8">
        <div>
          <nav className="flex items-center space-x-2 text-[10px] font-bold text-bakery-caramel uppercase tracking-[0.2em] mb-2">
            <span>BreadAI</span>
            <ChevronRight size={10} />
            <span className="text-bakery-brown">Configurações</span>
          </nav>
          <h1 className="text-4xl font-serif font-bold text-bakery-espresso tracking-tight flex items-center">
            <Bot className="mr-4 text-bakery-caramel" size={32} /> Cérebro do PãoZin
          </h1>
          <p className="text-bakery-brown/60 mt-2 font-medium">Personalize como a sua padaria atende os clientes no digital.</p>
        </div>
        <div className="flex items-center space-x-3">
             <div className="px-4 py-2 rounded-full bg-bakery-success/10 border border-bakery-success/20 text-bakery-success text-[10px] font-bold uppercase tracking-wider flex items-center">
                <span className="w-2 h-2 rounded-full bg-bakery-success mr-2 animate-pulse"></span>
                Atendente Online
             </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-6">
            <div className="bg-bakery-beige rounded-[2.5rem] border border-bakery-caramel/20 shadow-warm overflow-hidden flex flex-col h-[650px]">
                <div className="bg-bakery-caramel/5 px-8 py-5 border-b border-bakery-caramel/10 flex justify-between items-center">
                    <span className="text-xs font-bold uppercase tracking-widest text-bakery-caramel">Personalidade do Atendente</span>
                    <Sparkles size={16} className="text-bakery-caramel opacity-50" />
                </div>
                <div className="flex-1 relative bg-white/50">
                    <textarea 
                        className="w-full h-full bg-transparent text-bakery-espresso font-medium text-sm p-10 outline-none resize-none leading-relaxed italic"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        spellCheck={false}
                    />
                </div>
                <div className="p-6 bg-bakery-beige border-t border-bakery-caramel/10 flex justify-between items-center">
                    <span className="text-[10px] font-bold text-bakery-caramel uppercase tracking-widest flex items-center">
                        <History size={14} className="mr-2"/> Última fornada: {lastSaved ? lastSaved.toLocaleTimeString() : '--:--'}
                    </span>
                    <button 
                      onClick={handleSave} 
                      disabled={isSaving} 
                      className="px-10 py-4 bg-bakery-brown hover:bg-bakery-espresso text-white text-sm font-bold rounded-2xl transition-all shadow-lg shadow-bakery-brown/20 flex items-center"
                    >
                        {isSaving ? 'Processando...' : <><Save size={18} className="mr-2" /> Salvar Personalidade</>}
                    </button>
                </div>
            </div>
        </div>

        <div className="space-y-8">
            <div className="bg-bakery-beige p-8 rounded-[2rem] border border-bakery-caramel/10 shadow-warm">
                <h3 className="text-bakery-espresso font-bold mb-6 flex items-center uppercase tracking-widest text-xs">
                    <CheckCircle2 className="w-4 h-4 text-bakery-success mr-2" />
                    Habilidades do Atendente
                </h3>
                <ul className="space-y-4">
                    {[
                      'Anotar Pedidos Automáticos', 
                      'Consultar Disponibilidade', 
                      'Informar Fornadas', 
                      'Sugerir Upsell (Cafés/Bolos)',
                      'Acolhimento de Novos Vizinhos'
                    ].map((item, i) => (
                        <li key={i} className="flex items-center text-sm text-bakery-brown font-medium">
                            <div className="w-1.5 h-1.5 rounded-full bg-bakery-caramel mr-3"></div>
                            {item}
                        </li>
                    ))}
                </ul>
            </div>

            <div className="bg-bakery-brown p-8 rounded-[2rem] border border-bakery-brown shadow-artisanal text-bakery-cream">
                <Coffee className="mb-4 opacity-50" size={32} />
                <h4 className="font-serif font-bold text-xl mb-2">Dica do Mestre</h4>
                <p className="text-sm text-bakery-cream/70 leading-relaxed italic">
                  "Quanto mais carinhoso e humano for o texto do PãoZin, mais os clientes se sentirão em casa. Tente usar termos como 'vizinho', 'fresquinho' e 'feito com carinho'."
                </p>
            </div>
        </div>
      </div>
    </div>
  );
};