
import { SupabaseLead, UILead, LeadStage, FollowUpPriority, FollowUpStatus } from '../types';

/**
 * Mapeador Central de Dados (Obrigatório)
 * Converte dados brutos do Supabase para o formato UI da aplicação.
 * Todas as regras de negócio sobre 'Status' e 'Etapa do Funil' residem aqui.
 */
export const mapLeadToUI = (data: SupabaseLead): UILead => {
  
  // 1. Data Normalization
  const createdAt = new Date(data.created_at);
  const updatedAt = new Date(data.updated_at);
  const now = new Date();
  const daysSinceCreation = Math.floor((now.getTime() - createdAt.getTime()) / (1000 * 3600 * 24));

  // 2. Determine Lead Stage (Funnel Logic)
  // Ordem de precedência: Confirmado -> Recusado -> Em Definição -> Recebido
  let stage = LeadStage.RECEBIDO;
  const hasSchedule = !!data.agendamento && data.agendamento.trim() !== '';
  const hasRefusal = !!data.recusou_agendamento && data.recusou_agendamento.trim() !== '';
  const hasInterest = !!data.exame_interesse;

  // Fix: Map to correct LeadStage enum keys
  if (hasSchedule) {
    stage = LeadStage.CONFIRMADO;
  } else if (hasRefusal) {
    stage = LeadStage.RECUSOU;
  } else if (hasInterest && !hasSchedule && !hasRefusal) {
    stage = LeadStage.DEFINICAO;
  } else {
    stage = LeadStage.RECEBIDO; // Fallback / "Novo"
  }

  // 3. Normalize Follow-up
  let priority = FollowUpPriority.INDEFINIDA;
  if (data.prioridade_followup === 'alta') priority = FollowUpPriority.ALTA;
  if (data.prioridade_followup === 'media') priority = FollowUpPriority.MEDIA;
  if (data.prioridade_followup === 'baixa') priority = FollowUpPriority.BAIXA;

  let followUpStatus = FollowUpStatus.PENDENTE;
  if (data.status_followup === 'em_contato') followUpStatus = FollowUpStatus.EM_CONTATO;
  if (data.status_followup === 'aguardando_resposta') followUpStatus = FollowUpStatus.AGUARDANDO;
  if (data.status_followup === 'finalizado') followUpStatus = FollowUpStatus.FINALIZADO;
  if (data.status_followup === 'scheduled') followUpStatus = FollowUpStatus.SCHEDULED;

  return {
    id: data.id,
    createdAt,
    updatedAt,
    
    patientName: data.nome_paciente || 'Paciente Não Identificado',
    contactName: data.nome_contato || '',
    phoneNumber: data.numero ? String(data.numero) : '', // Ensure string type to prevent .includes crash
    
    sex: data.sexo || 'Não Informado',
    interestExam: data.exame_interesse || '',
    examReason: data.motivo_exame || '',
    paymentType: data.plano_ou_particular || 'Não Informado',
    
    stage,
    
    isScheduled: hasSchedule,
    scheduleDetails: data.agendamento || '',
    
    isRefused: hasRefusal,
    refusalReason: data.recusou_agendamento || '',
    
    tags: [], // Tags starting empty for real DB leads in this demo version
    
    followUp: {
      status: followUpStatus,
      message: data.mensagem_followup || '',
      priority,
      justification: data.justificativa_followup || '',
      nextDate: data.data_followup ? new Date(data.data_followup) : null
    },

    daysSinceCreation,
    // Fix: Added missing required reminders property to satisfy UILead interface
    reminders: []
  };
};