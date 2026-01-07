
import React, { useState, useMemo } from 'react';
import { ChatConversation, ChatStatus, ChatMessage, LeadTag, Reminder, MessageTemplate } from '../types';
import { BAKERY_TAGS, useLeads } from '../contexts/LeadContext';
import { 
  MessageSquare, Instagram, Phone, MoreVertical, Send, 
  User, Bot, CheckCircle2, ChevronRight, Search, Clock, 
  Trash2, UserPlus, Info, Coffee, Wheat, Sparkles, Tag as TagIcon,
  ShoppingBag, Calendar, AlertCircle, Plus, Star, BookOpen,
  X, Filter, Zap, LayoutGrid, Facebook, Mail
} from 'lucide-react';

const MOCK_CONVERSATIONS: ChatConversation[] = [
  {
    id: 'chat-wa-1',
    userName: 'Brenda Oliveira',
    channel: 'WhatsApp',
    lastMessage: 'Vou querer 100 salgados assados!',
    timestamp: new Date(Date.now() - 1000 * 60 * 15),
    status: ChatStatus.CONFIRMADO,
    avatar: 'B',
    tags: [
      { ...BAKERY_TAGS.NEW, isAiGenerated: false },
      { ...BAKERY_TAGS.ORDER, isAiGenerated: true },
      { ...BAKERY_TAGS.PRICE_SENSITIVE, isAiGenerated: true }
    ],
    aiSummary: 'Interessada em centos de salgados para evento. Demonstrou resistência ao valor da entrega.',
    lastOrderValue: 150.00,
    loyaltyStatus: 'Novo',
    reminders: [
      { id: 'r1', text: 'Confirmar sabores dos salgados', date: new Date(Date.now() + 1000 * 60 * 60 * 2), completed: false, isAiSuggested: true }
    ],
    messages: [
      { id: '1', sender: 'user', text: 'Olá, gostaria de saber o valor do cento de salgados assados.', timestamp: new Date(Date.now() - 1000 * 60 * 60) },
      { id: '2', sender: 'ai', text: 'Olá Brenda! 😊 Nosso cento de assados está R$ 85,00. Temos coxinha, quibe, empada e enroladinho. Para qual data você precisa?', timestamp: new Date(Date.now() - 1000 * 60 * 55) },
      { id: '3', sender: 'user', text: 'Seria para sábado. Mas achei o frete um pouco caro pro meu bairro.', timestamp: new Date(Date.now() - 1000 * 60 * 15) },
      { id: '4', sender: 'system', text: 'IA aplicou etiqueta [Sensível a Preço] e sugeriu oferta de Frete Grátis.', timestamp: new Date(Date.now() - 1000 * 60 * 14) }
    ]
  },
  {
    id: 'chat-ig-1',
    userName: 'Carla Dias',
    channel: 'Instagram',
    lastMessage: 'Consegue fazer esse modelo de bolo?',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
    status: ChatStatus.EM_IA,
    avatar: 'C',
    tags: [
      BAKERY_TAGS.VIP,
      BAKERY_TAGS.KIT_PARTY
    ],
    aiSummary: 'Influenciadora fit interessada em bolo de aniversário "aesthetic".',
    loyaltyStatus: 'VIP',
    reminders: [],
    messages: [
      { id: '1', sender: 'user', text: 'Oi! Vi um bolo no Pinterest maravilhoso, vocês fazem nesse estilo minimalista?', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3) },
      { id: '2', sender: 'ai', text: 'Oi Carla! 🎂✨ Fazemos sim! Nossos bolos artesanais seguem essa linha clean. Pode me mandar a referência por aqui?', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2) }
    ]
  },
  {
    id: 'chat-gm-1',
    userName: 'Ricardo (Logística Express)',
    channel: 'Gmail',
    lastMessage: 'Aguardamos a proposta formal por e-mail.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24),
    status: ChatStatus.EM_IA,
    avatar: 'R',
    tags: [
      BAKERY_TAGS.BIG_ORDER,
      BAKERY_TAGS.RECURRENT
    ],
    aiSummary: 'Cliente corporativo buscando contrato mensal de lanches para 50 pessoas.',
    loyaltyStatus: 'Recorrente',
    reminders: [
      { id: 'r2', text: 'Enviar PDF da proposta corporativa', date: new Date(Date.now() + 1000 * 60 * 60 * 5), completed: false, isAiSuggested: false }
    ],
    messages: [
      { id: '1', sender: 'user', text: 'Bom dia. Gostaríamos de orçar um coffee break fixo para todas as quartas-feiras. O que vocês oferecem de pães artesanais?', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 30) },
      { id: '2', sender: 'ai', text: 'Olá Ricardo! ☕🥪 É um prazer atender a Logística Express. Temos um menu executivo exclusivo. Vou te enviar agora mesmo as opções de pães de longa fermentação.', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24) }
    ]
  },
  {
    id: 'chat-fb-1',
    userName: 'João da Silva',
    channel: 'Facebook',
    lastMessage: 'Ainda tem pão de queijo?',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5),
    status: ChatStatus.NOVO,
    avatar: 'J',
    tags: [
      BAKERY_TAGS.NEW,
      BAKERY_TAGS.PICKUP
    ],
    aiSummary: 'Cliente novo vindo de anúncio no Facebook.',
    loyaltyStatus: 'Novo',
    reminders: [],
    messages: [
      { id: '1', sender: 'user', text: 'Vi no Facebook que saiu pão de queijo recheado agora. Ainda tem na loja do Centro?', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5) }
    ]
  }
];

export const Inbox: React.FC = () => {
  const [selectedChat, setSelectedChat] = useState<ChatConversation | null>(MOCK_CONVERSATIONS[0]);
  const [searchTerm, setSearchTerm] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);
  const [isTagPopoverOpen, setIsTagPopoverOpen] = useState(false);

  const filteredConversations = MOCK_CONVERSATIONS.filter(c => 
    c.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.tags.some(t => t.label.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'WhatsApp': return <Phone size={12} className="text-green-600" />;
      case 'Instagram': return <Instagram size={12} className="text-pink-600" />;
      case 'Facebook': return <Facebook size={12} className="text-blue-600" />;
      case 'Gmail': return <Mail size={12} className="text-red-500" />;
      default: return <MessageSquare size={12} className="text-bakery-caramel" />;
    }
  };

  return (
    <div className="flex h-screen bg-bakery-cream overflow-hidden relative">
      {/* Coluna Esquerda: Conversas */}
      <div className="w-96 flex flex-col border-r border-bakery-caramel/10 bg-bakery-beige/20">
        <div className="p-8 border-b border-bakery-caramel/10 bg-bakery-cream/50 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-serif font-bold text-bakery-espresso tracking-tight">Atendimentos</h1>
            <div className="p-2 bg-bakery-beige rounded-xl border border-bakery-caramel/20">
              <LayoutGrid size={18} className="text-bakery-caramel" />
            </div>
          </div>
          <div className="relative">
            <Search className="absolute left-4 top-3.5 w-4 h-4 text-bakery-caramel/40" />
            <input 
              type="text" 
              placeholder="Buscar vizinho ou etiqueta..."
              className="w-full pl-12 pr-4 py-3 bg-white border border-bakery-caramel/10 rounded-2xl outline-none text-sm text-bakery-espresso shadow-sm focus:border-bakery-caramel transition-all"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar pb-20">
          {filteredConversations.map(chat => (
            <div 
              key={chat.id}
              onClick={() => setSelectedChat(chat)}
              className={`p-6 border-b border-bakery-caramel/5 cursor-pointer transition-all flex items-start space-x-4 ${
                selectedChat?.id === chat.id ? 'bg-bakery-cream shadow-inner' : 'hover:bg-bakery-cream/50'
              }`}
            >
              <div className="relative">
                <div className="w-12 h-12 rounded-2xl bg-bakery-brown/10 flex items-center justify-center font-bold text-bakery-brown shadow-sm border border-bakery-caramel/10">
                  {chat.avatar || chat.userName.charAt(0)}
                </div>
                <div className="absolute -bottom-1 -right-1 p-1 bg-white rounded-lg shadow-sm border border-bakery-caramel/5">
                  {getChannelIcon(chat.channel)}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center mb-1">
                  <h3 className="text-sm font-bold text-bakery-espresso truncate">{chat.userName}</h3>
                  <span className="text-[10px] font-bold text-bakery-caramel/50 uppercase">{chat.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <p className="text-xs text-bakery-brown/60 truncate mb-3">{chat.lastMessage}</p>
                <div className="flex flex-wrap gap-1.5">
                  {chat.tags.slice(0, 2).map(tag => (
                    <span key={tag.id} className={`px-2 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-tighter ${tag.color}`}>
                      {tag.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Centro: Chat */}
      <div className="flex-1 flex flex-col bg-bakery-cream border-r border-bakery-caramel/10 relative">
        {selectedChat ? (
          <>
            <div className="px-8 py-4 border-b border-bakery-caramel/10 flex items-center justify-between bg-bakery-cream/80 backdrop-blur-sm z-10">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 rounded-xl bg-bakery-brown/10 flex items-center justify-center font-bold text-bakery-brown border border-bakery-caramel/10 shadow-sm">
                  {selectedChat.avatar || selectedChat.userName.charAt(0)}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-bakery-espresso">{selectedChat.userName}</h2>
                  <div className="flex items-center space-x-2 text-[10px] font-bold text-bakery-caramel/60 uppercase tracking-widest">
                    <span>{getChannelIcon(selectedChat.channel)} {selectedChat.channel}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                {/* BOTÃO DE ETIQUETAS CENTRALIZADO */}
                <div className="relative">
                  <button 
                    onClick={() => setIsTagPopoverOpen(!isTagPopoverOpen)}
                    className="flex items-center space-x-2 px-4 py-2 bg-bakery-beige border border-bakery-caramel/20 text-bakery-brown rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-white transition-all shadow-sm"
                  >
                    <TagIcon size={14} className="text-bakery-caramel" />
                    <span>Etiquetas</span>
                  </button>
                  
                  {isTagPopoverOpen && (
                    <div className="absolute top-full mt-2 right-0 w-64 bg-white rounded-2xl shadow-2xl border border-bakery-caramel/10 p-4 z-50 animate-in fade-in zoom-in-95">
                      <h4 className="text-[10px] font-bold uppercase tracking-widest text-bakery-caramel mb-3">Definir Perfil do Cliente</h4>
                      <div className="flex flex-wrap gap-2">
                        {Object.values(BAKERY_TAGS).map(tag => (
                          <button 
                            key={tag.id}
                            className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase border transition-all ${
                              selectedChat.tags.some(t => t.id === tag.id) 
                              ? 'bg-bakery-brown text-white border-bakery-brown' 
                              : 'bg-bakery-cream text-bakery-caramel border-bakery-caramel/10 hover:border-bakery-caramel/30'
                            }`}
                          >
                            {tag.label}
                          </button>
                        ))}
                      </div>
                      <button className="w-full mt-4 py-2 bg-bakery-beige text-bakery-brown text-[10px] font-bold uppercase rounded-xl border border-bakery-caramel/20">
                        + Nova Etiqueta
                      </button>
                    </div>
                  )}
                </div>

                <button className="flex items-center space-x-2 px-5 py-2.5 bg-bakery-brown text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-bakery-espresso transition-all shadow-md">
                  <UserPlus size={14} />
                  <span>Assumir</span>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-grain custom-scrollbar">
              {selectedChat.messages.map(msg => {
                if (msg.sender === 'system') {
                  return (
                    <div key={msg.id} className="flex justify-center">
                      <div className="flex items-center space-x-2 px-4 py-1.5 bg-bakery-success/5 border border-bakery-success/10 rounded-full text-bakery-success text-[9px] font-bold uppercase tracking-widest">
                        <Sparkles size={12} />
                        <span>{msg.text}</span>
                      </div>
                    </div>
                  );
                }
                const isAI = msg.sender === 'ai';
                return (
                  <div key={msg.id} className={`flex ${isAI ? 'justify-start' : 'justify-end'}`}>
                    <div className={`max-w-[80%] flex flex-col ${isAI ? 'items-start' : 'items-end'}`}>
                      <div className={`px-5 py-3 rounded-2xl shadow-sm border ${
                        isAI 
                        ? 'bg-bakery-beige border-bakery-caramel/10 rounded-tl-none text-bakery-espresso' 
                        : 'bg-bakery-brown border-bakery-brown rounded-tr-none text-white'
                      }`}>
                        <p className="text-sm leading-relaxed">{msg.text}</p>
                      </div>
                      <span className="text-[9px] mt-1 font-bold text-bakery-caramel/40 uppercase">
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-6 bg-bakery-cream border-t border-bakery-caramel/10">
              <div className="flex items-center bg-bakery-beige border border-bakery-caramel/10 rounded-2xl p-2 focus-within:border-bakery-caramel/30 transition-all">
                <button 
                  onClick={() => setIsTemplatesOpen(!isTemplatesOpen)}
                  className={`p-3 rounded-xl transition-all ${isTemplatesOpen ? 'bg-bakery-brown text-white' : 'hover:bg-bakery-cream text-bakery-caramel'}`}
                >
                  <BookOpen size={20} />
                </button>
                <input 
                  type="text" 
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Escreva ou use um modelo..."
                  className="flex-1 bg-transparent border-none outline-none text-sm text-bakery-espresso px-4 py-2"
                />
                <button className="bg-bakery-brown text-white p-3 rounded-xl shadow-md disabled:opacity-50" disabled={!messageInput}>
                  <Send size={18} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center bg-grain">
             <Coffee className="w-12 h-12 text-bakery-caramel/30 mb-4" />
             <h2 className="text-xl font-serif font-bold text-bakery-espresso">Selecione uma Conversa</h2>
          </div>
        )}
      </div>

      {/* Direita: Perfil & Etiquetas */}
      <div className="w-80 flex flex-col bg-bakery-beige/50 overflow-y-auto custom-scrollbar">
        {selectedChat ? (
          <div className="p-6 space-y-8">
            <div className="text-center space-y-3">
              <div className="w-20 h-20 rounded-[2.5rem] bg-bakery-brown/10 mx-auto flex items-center justify-center font-bold text-2xl text-bakery-brown border border-bakery-caramel/20 shadow-warm">
                {selectedChat.avatar || selectedChat.userName.charAt(0)}
              </div>
              <h3 className="text-xl font-serif font-bold text-bakery-espresso">{selectedChat.userName}</h3>
            </div>

            {/* Tags Management Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-bold text-bakery-caramel uppercase tracking-widest flex items-center">
                  <TagIcon size={12} className="mr-2" /> Etiquetas Ativas
                </h4>
                <button className="p-1 bg-bakery-caramel rounded-lg text-white">
                  <Plus size={14} />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedChat.tags.map(tag => (
                  <div key={tag.id} className={`px-3 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-tighter flex items-center border ${tag.color}`}>
                    {tag.isAiGenerated && <Sparkles size={10} className="mr-1.5" />}
                    {tag.label}
                    <button className="ml-2 opacity-50 hover:opacity-100">×</button>
                  </div>
                ))}
              </div>
              <div className="p-4 bg-bakery-espresso text-bakery-cream rounded-2xl border border-bakery-espresso flex items-center space-x-3 shadow-lg">
                <Bot size={16} className="text-bakery-caramel" />
                <p className="text-[8px] font-bold uppercase tracking-widest leading-tight italic">O PãoZin classificou como [{selectedChat.tags[0]?.label}] automaticamente.</p>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-bakery-caramel/10 shadow-sm space-y-3">
              <h4 className="text-[10px] font-bold text-bakery-caramel uppercase tracking-widest flex items-center">
                <Sparkles size={12} className="mr-2" /> Resumo do PãoZin
              </h4>
              <p className="text-xs text-bakery-brown leading-relaxed italic">"{selectedChat.aiSummary}"</p>
            </div>

            <div className="space-y-4">
              <h4 className="text-[10px] font-bold text-bakery-espresso uppercase tracking-widest flex items-center">
                <AlertCircle size={12} className="mr-2 text-bakery-alert" /> Lembretes de Venda
              </h4>
              <div className="space-y-3">
                {selectedChat.reminders.length > 0 ? selectedChat.reminders.map(r => (
                  <div key={r.id} className="p-4 rounded-2xl bg-white border border-bakery-caramel/10 shadow-sm flex items-start space-x-3">
                    <input type="checkbox" className="mt-1 rounded border-bakery-caramel text-bakery-brown" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-bakery-espresso">{r.text}</p>
                    </div>
                  </div>
                )) : (
                   <p className="text-[10px] text-center py-4 text-bakery-caramel/40 italic">Sem lembretes ativos.</p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center opacity-30">
            <p className="text-xs font-bold uppercase tracking-widest">Selecione um vizinho para ver o perfil</p>
          </div>
        )}
      </div>
    </div>
  );
};
