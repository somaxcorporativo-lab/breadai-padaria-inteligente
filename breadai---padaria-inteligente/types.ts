
export interface SupabaseLead {
  id: string;
  created_at: string;
  updated_at: string;
  
  nome_contato: string | null;
  nome_paciente: string | null; // Interpretado como "Nome do Cliente"
  numero: string | null;
  
  data_nascimento: string | null;
  sexo: string | null;
  
  exame_interesse: string | null; // Interpretado como "Produtos de Interesse"
  motivo_exame: string | null; // Interpretado como "Observações do Pedido"
  plano_ou_particular: string | null; // Interpretado como "Forma de Pagamento"
  
  agendamento: string | null; // Interpretado como "Horário de Retirada/Entrega"
  recusou_agendamento: string | null; // Motivo de desistência do pedido
  
  status_followup: string | null;
  mensagem_followup: string | null;
  prioridade_followup: string | null;
  justificativa_followup: string | null;
  data_followup: string | null;
  prompt_usuario?: string | null;
}

export enum LeadStage {
  RECEBIDO = 'Novas Mensagens',
  EM_IA = 'Em Atendimento (IA)',
  DEFINICAO = 'Pedido em Definição',
  CONFIRMADO = 'Pedido Confirmado',
  FINALIZADO = 'Finalizado',
  RECUSOU = 'Pedido Recusado'
}

export enum FollowUpPriority {
  ALTA = 'alta',
  MEDIA = 'media',
  BAIXA = 'baixa',
  INDEFINIDA = 'indefinida'
}

export enum FollowUpStatus {
  PENDENTE = 'pendente',
  EM_CONTATO = 'em_contato',
  AGUARDANDO = 'aguardando_resposta',
  FINALIZADO = 'finalizado',
  SCHEDULED = 'scheduled'
}

export interface LeadTag {
  id: string;
  label: string;
  color: string;
  isAiGenerated?: boolean;
}

export interface Reminder {
  id: string;
  text: string;
  date: Date;
  isAiSuggested?: boolean;
  completed: boolean;
}

export interface MessageTemplate {
  id: string;
  title: string;
  content: string;
  category: string;
  startsAi?: boolean;
}

export interface UILead {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  patientName: string; // "Cliente"
  contactName: string;
  phoneNumber: string;
  sex: string;
  interestExam: string; // "Produtos"
  examReason: string; // "Obs"
  paymentType: string;
  stage: LeadStage;
  isScheduled: boolean; // "Confirmado"
  scheduleDetails: string;
  isRefused: boolean;
  refusalReason: string;
  tags: LeadTag[];
  followUp: {
    status: FollowUpStatus;
    message: string;
    priority: FollowUpPriority;
    justification: string;
    nextDate: Date | null;
  };
  daysSinceCreation: number;
  estimatedValue?: number;
  channel?: MessageChannel;
  movedByAi?: boolean;
  
  // CRM & Re-engagement Features
  aiSummary?: string;
  lastOrderValue?: number;
  lastOrderDate?: Date;
  lastContactDate?: Date;
  loyaltyStatus?: 'Novo' | 'Recorrente' | 'VIP';
  reminders: Reminder[];
  
  // Re-engagement Specifics
  objectionIdentified?: string;
  interestLevel?: 'Baixo' | 'Médio' | 'Alto';
  suggestedOffer?: string;
  individualPrompt?: string;
  selectedStrategy?: string;
}

export interface N8NFollowUpResponse {
  acao_recommended: string;
  mensagem_sugerida: string;
  nivel_prioridade: 'Alto' | 'Médio' | 'Baixo';
  justificativa: string;
}

export interface Insight {
  id: string;
  title: string;
  type: 'alert' | 'opportunity' | 'neutral';
  details: {
    what: string;
    why: string;
    impact: string;
    recommendation: string;
  };
}

export interface ClinicaConfig {
  id?: string;
  profissional_step1_prompt: string | null;
  intervalo_step1: number | null;
  horario_step1: string | null;
  profissional_step2_prompt: string | null;
  intervalo_step2: number | null;
  horario_step2: string | null;
  profissional_step3_prompt: string | null;
  intervalo_step3: number | null;
  horario_step3: string | null;
  updated_at?: string;
}

export type MessageChannel = 'WhatsApp' | 'Instagram' | 'Facebook' | 'Gmail' | 'Loja Centro' | 'Loja Bairro' | 'Outros';

export enum ChatStatus {
  NOVO = 'Novo atendimento',
  EM_IA = 'Atendimento pela IA',
  CONFIRMADO = 'Pedido confirmado',
  FINALIZADO = 'Finalizado'
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai' | 'system';
  text: string;
  timestamp: Date;
}

export interface ChatConversation {
  id: string;
  userName: string;
  channel: MessageChannel;
  lastMessage: string;
  timestamp: Date;
  status: ChatStatus;
  messages: ChatMessage[];
  tags: LeadTag[];
  avatar?: string;
  
  // CRM Context
  aiSummary: string;
  lastOrderValue?: number;
  lastOrderDate?: Date;
  loyaltyStatus: 'Novo' | 'Recorrente' | 'VIP';
  reminders: Reminder[];
}
