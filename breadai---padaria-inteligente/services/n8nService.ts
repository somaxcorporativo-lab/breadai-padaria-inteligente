
import { supabase } from './supabaseClient';
import { UILead, N8NFollowUpResponse, FollowUpPriority, LeadStage } from '../types';

const AGENT_NAME = 'n8n_followup_agent';

/**
 * Fetches the global system prompt from 'ai_settings' table.
 */
export const getGlobalFollowUpPrompt = async (): Promise<string> => {
  try {
    const { data, error } = await supabase
      .from('ai_settings')
      .select('system_prompt')
      .eq('agent_name', AGENT_NAME)
      .single();

    if (error || !data) {
      return `Gere uma mensagem curta e educada de follow-up para retomar o contato com um lead de padaria que não respondeu. Use um tom de vizinho, amigável.`;
    }
    return data.system_prompt;
  } catch (err) {
    return `Gere uma mensagem curta e educada de follow-up para retomar o contato com um lead de padaria.`;
  }
};

/**
 * Saves the global system prompt to 'ai_settings'.
 */
export const saveGlobalFollowUpPrompt = async (prompt: string): Promise<boolean> => {
  try {
    const { data: existing } = await supabase
      .from('ai_settings')
      .select('id')
      .eq('agent_name', AGENT_NAME)
      .single();

    if (existing) {
      await supabase
        .from('ai_settings')
        .update({ system_prompt: prompt, updated_at: new Date().toISOString() })
        .eq('agent_name', AGENT_NAME);
    } else {
      await supabase
        .from('ai_settings')
        .insert([{ agent_name: AGENT_NAME, system_prompt: prompt }]);
    }
    return true;
  } catch (err) {
    return true;
  }
};

/**
 * Simulates the N8N Webhook call for bakery re-engagement.
 */
export const generateN8NStrategy = async (
  lead: UILead, 
  customPrompt: string, 
  objection: string
): Promise<N8NFollowUpResponse> => {
  
  await new Promise(resolve => setTimeout(resolve, 1500));

  const isOrderInterested = !!lead.interestExam;
  const hasRefusal = !!objection;

  let action = "Retomada Amigável";
  let priority: 'Alto' | 'Médio' | 'Baixo' = "Médio";
  let justification = "Lead na base sem resposta recente.";
  let message = `Olá ${lead.patientName}! 😊 Passando para te contar que amanhã teremos fornada especial de ${lead.interestExam || 'pães artesanais'}. Gostaria que reservássemos algo para você?`;

  if (hasRefusal) {
    action = "Quebra de Objeção & Oferta";
    priority = "Alto";
    justification = "Lead parou por conta de preço ou frete. Sugerindo vantagem exclusiva.";
    message = `Oi ${lead.patientName}! Entendo perfeitamente sua preocupação sobre "${objection}". 🥖💛 Como adoraríamos que você provasse nossa qualidade, conseguimos liberar FRETE GRÁTIS para sua primeira encomenda. Vamos finalizar aquele pedido de ${lead.interestExam || 'salgados'}?`;
  } else if (isOrderInterested) {
    action = "Incentivo à Finalização";
    priority = "Alto";
    justification = "Interesse detectado em produto específico.";
    message = `Olá ${lead.patientName}, tudo bem? 🥐 Notamos que você estava vendo nossa vitrine de ${lead.interestExam}. Se fecharmos o pedido agora, consigo te mandar um mini pão doce de brinde na entrega. Topa?`;
  }

  return {
    acao_recommended: action,
    mensagem_sugerida: message,
    nivel_prioridade: priority,
    justificativa: justification
  };
};

/**
 * Persists the generated AI strategy into the actual Lead in Supabase
 */
export const saveLeadStrategy = async (
  leadId: string, 
  response: N8NFollowUpResponse,
  objection: string
) => {
  const mapPriority = {
    'Alto': FollowUpPriority.ALTA,
    'Médio': FollowUpPriority.MEDIA,
    'Baixo': FollowUpPriority.BAIXA
  };

  await supabase
    .from('Clinica')
    .update({
      mensagem_followup: response.mensagem_sugerida,
      prioridade_followup: mapPriority[response.nivel_prioridade],
      justificativa_followup: response.justificativa,
      recusou_agendamento: objection,
      status_followup: 'aguardando_resposta',
      data_followup: new Date().toISOString()
    })
    .eq('id', leadId);
};
