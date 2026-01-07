
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { supabase, isConfigured } from '../services/supabaseClient';
import { mapLeadToUI } from '../utils/leadMapper';
import { UILead, SupabaseLead, LeadStage, FollowUpStatus, FollowUpPriority, LeadTag } from '../types';

interface LeadContextType {
  leads: UILead[];
  loading: boolean;
  error: string | null;
  refreshLeads: () => Promise<void>;
  isMockData: boolean;
}

const LeadContext = createContext<LeadContextType | undefined>(undefined);

// Sistema Central de Etiquetas da Padaria
export const BAKERY_TAGS: Record<string, LeadTag> = {
  NEW: { id: 'tag-1', label: 'Novo Cliente', color: 'bg-bakery-brown/10 text-bakery-brown border-bakery-brown/20' },
  RECURRENT: { id: 'tag-2', label: 'Recorrente', color: 'bg-bakery-success/10 text-bakery-success border-bakery-success/20' },
  VIP: { id: 'tag-3', label: 'Cliente VIP', color: 'bg-bakery-caramel text-white shadow-sm' },
  BIG_ORDER: { id: 'tag-4', label: 'Pedido Grande', color: 'bg-bakery-espresso text-bakery-cream' },
  KIT_PARTY: { id: 'tag-5', label: 'Kit Festa', color: 'bg-pink-100 text-pink-700 border-pink-200' },
  ORDER: { id: 'tag-6', label: 'Encomenda', color: 'bg-bakery-beige text-bakery-brown border-bakery-caramel/20' },
  PRICE_SENSITIVE: { id: 'tag-7', label: 'Sensível a Preço', color: 'bg-bakery-alert/10 text-bakery-alert border-bakery-alert/20' },
  PROMO: { id: 'tag-8', label: 'Promoção', color: 'bg-orange-100 text-orange-700 border-orange-200' },
  INFO: { id: 'tag-9', label: 'Só Informação', color: 'bg-slate-100 text-slate-600' },
  PICKUP: { id: 'tag-10', label: 'Retirada', color: 'bg-bakery-cream text-bakery-caramel border-bakery-caramel/30' },
  DELIVERY: { id: 'tag-11', label: 'Entrega', color: 'bg-bakery-caramel/10 text-bakery-caramel border-bakery-caramel/20' },
};

// Dados fictícios realistas para demonstração multicanal
const MOCK_LEADS: UILead[] = [
  {
    id: 'mock-wa-1',
    createdAt: new Date(Date.now() - 1000 * 60 * 15),
    updatedAt: new Date(Date.now() - 1000 * 60 * 15),
    patientName: 'Brenda Oliveira',
    contactName: 'Brenda',
    phoneNumber: '(61) 99816-8052',
    sex: 'Feminino',
    interestExam: 'Cento de Salgados Assados',
    examReason: 'Aniversário no sábado',
    paymentType: 'A definir',
    stage: LeadStage.RECEBIDO,
    isScheduled: false,
    scheduleDetails: '',
    isRefused: false,
    refusalReason: 'Valor do frete achou caro',
    estimatedValue: 150.00,
    channel: 'WhatsApp',
    tags: [
      BAKERY_TAGS.NEW, 
      { ...BAKERY_TAGS.ORDER, isAiGenerated: true },
      { ...BAKERY_TAGS.PRICE_SENSITIVE, isAiGenerated: true }
    ],
    followUp: { status: FollowUpStatus.PENDENTE, message: '', priority: FollowUpPriority.ALTA, justification: '', nextDate: null },
    daysSinceCreation: 0,
    reminders: [],
    aiSummary: "Interessada em salgados para evento. Resistência ao valor do frete.",
    loyaltyStatus: 'Novo',
  },
  {
    id: 'mock-ig-1',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 1),
    patientName: 'Carla "Influencer" Dias',
    contactName: 'Carla',
    phoneNumber: '@carladias_fit',
    sex: 'Feminino',
    interestExam: 'Bolo de Aniversário Estético',
    examReason: 'Parceria ou Encomenda VIP',
    paymentType: 'Permuta/Pix',
    stage: LeadStage.EM_IA,
    isScheduled: false,
    scheduleDetails: '',
    isRefused: false,
    refusalReason: '',
    estimatedValue: 250.00,
    channel: 'Instagram',
    tags: [
      BAKERY_TAGS.VIP,
      BAKERY_TAGS.KIT_PARTY,
      { ...BAKERY_TAGS.PICKUP, isAiGenerated: true }
    ],
    followUp: { status: FollowUpStatus.EM_CONTATO, message: '', priority: FollowUpPriority.MEDIA, justification: '', nextDate: null },
    daysSinceCreation: 0,
    reminders: [],
    aiSummary: "Influenciadora local interessada em bolo para fotos. Alto potencial de visibilidade.",
    loyaltyStatus: 'VIP',
  },
  {
    id: 'mock-gm-1',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 4),
    patientName: 'Logística Express LTDA',
    contactName: 'Ricardo (Gerente)',
    phoneNumber: 'financeiro@logistica.com.br',
    sex: 'Masculino',
    interestExam: 'Coffee Break Semanal (50 pessoas)',
    examReason: 'Treinamento de Equipe',
    paymentType: 'Faturamento',
    stage: LeadStage.DEFINICAO,
    isScheduled: false,
    scheduleDetails: '',
    isRefused: false,
    refusalReason: '',
    estimatedValue: 1800.00,
    channel: 'Gmail',
    tags: [
      BAKERY_TAGS.BIG_ORDER,
      BAKERY_TAGS.RECURRENT,
      { ...BAKERY_TAGS.DELIVERY, isAiGenerated: true }
    ],
    followUp: { status: FollowUpStatus.AGUARDANDO, message: '', priority: FollowUpPriority.ALTA, justification: '', nextDate: null },
    daysSinceCreation: 1,
    reminders: [],
    aiSummary: "Empresa buscando contrato de coffee break fixo. Potencial recorrente alto.",
    loyaltyStatus: 'Recorrente',
  },
  {
    id: 'mock-fb-1',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 5),
    patientName: 'João da Silva',
    contactName: 'João',
    phoneNumber: 'Facebook Messenger',
    sex: 'Masculino',
    interestExam: 'Pão de Queijo Recheado',
    examReason: 'Viu anúncio de café da manhã',
    paymentType: 'Dinheiro',
    stage: LeadStage.RECEBIDO,
    isScheduled: false,
    scheduleDetails: '',
    isRefused: false,
    refusalReason: '',
    estimatedValue: 45.00,
    channel: 'Facebook',
    tags: [
      BAKERY_TAGS.NEW,
      BAKERY_TAGS.INFO
    ],
    followUp: { status: FollowUpStatus.PENDENTE, message: '', priority: FollowUpPriority.BAIXA, justification: '', nextDate: null },
    daysSinceCreation: 0,
    reminders: [],
    aiSummary: "Dúvida simples sobre disponibilidade de pão de queijo quentinho.",
    loyaltyStatus: 'Novo',
  }
];

export const LeadProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [leads, setLeads] = useState<UILead[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isMockData, setIsMockData] = useState<boolean>(false);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      if (!isConfigured) {
        setLeads(MOCK_LEADS);
        setIsMockData(true);
        setLoading(false);
        return;
      }

      const { data, error: sbError } = await supabase
        .from('Clinica')
        .select('*')
        .order('created_at', { ascending: false });

      if (sbError) throw new Error(sbError.message);

      if (!data || data.length === 0) {
        setLeads(MOCK_LEADS);
        setIsMockData(true);
      } else {
        const mappedLeads = (data as SupabaseLead[]).map(mapLeadToUI);
        setLeads([...mappedLeads, ...MOCK_LEADS]);
        setIsMockData(false);
      }
      setError(null);
    } catch (err: any) {
      setLeads(MOCK_LEADS);
      setIsMockData(true);
      setError('Exibindo dados de demonstração (Offline).');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
    if (isConfigured && !isMockData) {
      const subscription = supabase
        .channel('public:Clinica')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'Clinica' }, () => fetchLeads())
        .subscribe();
      return () => { supabase.removeChannel(subscription); };
    }
  }, [isMockData]);

  return (
    <LeadContext.Provider value={{ leads, loading, error, refreshLeads: fetchLeads, isMockData }}>
      {children}
    </LeadContext.Provider>
  );
};

export const useLeads = () => {
  const context = useContext(LeadContext);
  if (context === undefined) throw new Error('useLeads must be used within a LeadProvider');
  return context;
};
