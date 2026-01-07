
import React from 'react';
import { 
  Phone, Users, Plus, ChevronRight, Settings, 
  CheckCircle2, AlertCircle, ShieldCheck, UserPlus, 
  LayoutGrid, Trash2, Smartphone, Signal
} from 'lucide-react';

export const UsersChannels: React.FC = () => {
  const channels = [
    { id: 'c1', name: 'WhatsApp Loja Centro', number: '(11) 98888-1234', status: 'Conectado', messagesToday: 142 },
    { id: 'c2', name: 'WhatsApp Loja Bairro', number: '(11) 97777-5678', status: 'Conectado', messagesToday: 89 },
    { id: 'c3', name: 'WhatsApp Encomendas', number: '(11) 94444-9000', status: 'Conectado', messagesToday: 56 },
  ];

  const team = [
    { id: 'u1', name: 'Mestre Padeiro', role: 'Administrador', status: 'Ativo' },
    { id: 'u2', name: 'Juliana Rocha', role: 'Vendas', status: 'Ativo' },
    { id: 'u3', name: 'Carlos Mendes', role: 'Atendimento', status: 'Ausente' },
  ];

  return (
    <div className="p-8 lg:p-12 space-y-12 animate-in fade-in duration-700 max-w-7xl mx-auto pb-24">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-bakery-caramel/10 pb-8">
        <div>
          <nav className="flex items-center space-x-2 text-[10px] font-bold text-bakery-caramel uppercase tracking-[0.2em] mb-2">
            <span>BreadAI</span>
            <ChevronRight size={10} />
            <span className="text-bakery-brown">Configurações de Rede</span>
          </nav>
          <h1 className="text-4xl font-serif font-bold text-bakery-espresso tracking-tight flex items-center">
            Usuários & Canais
          </h1>
          <p className="text-bakery-brown/60 mt-2 font-medium">Múltiplos números de WhatsApp e toda sua equipe em um só lugar.</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="px-4 py-2 rounded-full bg-bakery-success/10 border border-bakery-success/20 text-bakery-success text-[10px] font-bold uppercase tracking-wider flex items-center">
            <CheckCircle2 size={16} className="mr-2" />
            Infraestrutura BreadAI Ativa
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Seção de Canais */}
        <section className="space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-serif font-bold text-bakery-espresso flex items-center">
              <Smartphone className="mr-3 text-bakery-caramel" size={24} /> Conexões WhatsApp
            </h2>
            <button className="flex items-center space-x-2 px-4 py-2 bg-bakery-brown text-white rounded-xl text-xs font-bold hover:bg-bakery-espresso transition-all">
              <Plus size={16} />
              <span>Novo Canal</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {channels.map(channel => (
              <div key={channel.id} className="bg-bakery-beige/50 border border-bakery-caramel/10 rounded-[2rem] p-6 hover:shadow-warm transition-all group">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-green-600 shadow-sm border border-bakery-caramel/10">
                      <Phone size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold text-bakery-espresso">{channel.name}</h3>
                      <p className="text-xs text-bakery-brown/60 font-mono">{channel.number}</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-bakery-success/10 text-bakery-success text-[9px] font-bold uppercase tracking-widest rounded-full flex items-center">
                    <Signal size={12} className="mr-1.5" /> {channel.status}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-bakery-caramel/5">
                  <div className="flex items-center space-x-2">
                    <LayoutGrid size={14} className="text-bakery-caramel" />
                    <span className="text-[10px] font-bold text-bakery-caramel uppercase tracking-widest">{channel.messagesToday} atendimentos hoje</span>
                  </div>
                  <button className="p-2 text-bakery-caramel/40 hover:text-bakery-alert transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="p-6 bg-bakery-brown/5 rounded-[2rem] border border-dashed border-bakery-caramel/20 text-center">
            <p className="text-xs text-bakery-caramel font-medium leading-relaxed italic">
              "Todas as mensagens recebidas nestes números caem na mesma Caixa de Entrada e são organizadas pelo PãoZin automaticamente."
            </p>
          </div>
        </section>

        {/* Seção de Equipe */}
        <section className="space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-serif font-bold text-bakery-espresso flex items-center">
              <Users className="mr-3 text-bakery-caramel" size={24} /> Equipe da Padaria
            </h2>
            <button className="flex items-center space-x-2 px-4 py-2 bg-bakery-brown text-white rounded-xl text-xs font-bold hover:bg-bakery-espresso transition-all">
              <UserPlus size={16} />
              <span>Convidar</span>
            </button>
          </div>

          <div className="bg-bakery-beige/50 border border-bakery-caramel/10 rounded-[2.5rem] overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-bakery-caramel/5 text-bakery-caramel font-bold uppercase tracking-[0.2em] text-[10px] border-b border-bakery-caramel/10">
                <tr>
                  <th className="px-8 py-5">Usuário</th>
                  <th className="px-8 py-5">Cargo</th>
                  <th className="px-8 py-5">Status</th>
                  <th className="px-8 py-5 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bakery-caramel/5">
                {team.map(member => (
                  <tr key={member.id} className="hover:bg-bakery-cream/50 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-xl bg-bakery-brown/10 flex items-center justify-center font-bold text-bakery-brown text-xs border border-bakery-caramel/10">
                          {member.name.charAt(0)}
                        </div>
                        <span className="font-bold text-bakery-espresso">{member.name}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-[10px] font-bold text-bakery-caramel uppercase tracking-widest">{member.role}</span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center space-x-2">
                        <div className={`w-1.5 h-1.5 rounded-full ${member.status === 'Ativo' ? 'bg-bakery-success' : 'bg-bakery-caramel/40'}`}></div>
                        <span className="text-xs font-medium text-bakery-brown/60">{member.status}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <button className="p-2 text-bakery-caramel/40 hover:text-bakery-brown transition-colors">
                        <Settings size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-bakery-espresso p-8 rounded-[2.5rem] border border-bakery-espresso shadow-artisanal text-bakery-cream relative overflow-hidden">
            <div className="relative z-10">
              <ShieldCheck className="mb-4 text-bakery-caramel" size={32} />
              <h4 className="font-serif font-bold text-xl mb-2">Central de Inteligência Unificada</h4>
              <p className="text-sm text-bakery-cream/70 leading-relaxed italic">
                "Todos os seus balconistas e atendentes operam a mesma IA. A inteligência é compartilhada para que o PãoZin aprenda o tom de voz da sua padaria com toda a equipe."
              </p>
            </div>
            {/* Ambient pattern */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-bakery-caramel/10 blur-3xl rounded-full"></div>
          </div>
        </section>
      </div>
    </div>
  );
};
