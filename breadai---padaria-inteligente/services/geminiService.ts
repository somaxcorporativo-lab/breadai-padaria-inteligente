
import { GoogleGenAI } from "@google/genai";
import { UILead, LeadStage, Insight } from "../types";

// Always use process.env.API_KEY directly for initialization as per guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateLeadInsights = async (leads: UILead[]): Promise<Insight[]> => {
  if (!process.env.API_KEY) return [];

  const summary = {
    totalInteractions: leads.length,
    completedOrders: leads.filter(l => l.isScheduled).length,
    topProducts: leads.map(l => l.interestExam).slice(0, 5)
  };

  const prompt = `
    Atue como um Consultor Comercial Especialista em Padarias e Food Service.
    Analise os dados de atendimentos realizados pela IA abaixo e gere 3 insights estratégicos.
    
    DADOS:
    ${JSON.stringify(summary)}

    RETORNO: JSON array com títulos curtos, causa raiz e recomendação de vendas/operação.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });
    // response.text is a property, not a method
    return JSON.parse(response.text || "[]");
  } catch (error) {
    return [];
  }
};

/**
 * Generates an analysis of the sales funnel including drop-off reasons.
 * Fixed error: missing exported member 'generateFunnelAnalysis'.
 */
export const generateFunnelAnalysis = async (
  funnelData: { total: number; qualified: number; negotiation: number; scheduled: number },
  refusalReasons: { name: string; value: number; percentage: string }[]
): Promise<string> => {
  if (!process.env.API_KEY) return "Análise indisponível. Configure a chave de API.";

  const prompt = `
    Como um Consultor Estratégico de Vendas para Padarias, analise os seguintes dados do funil:
    
    MÉTRICAS:
    - Leads Totais: ${funnelData.total}
    - Qualificados (demonstrou interesse): ${funnelData.qualified}
    - Em Negociação: ${funnelData.negotiation}
    - Convertidos (Pedido Fechado): ${funnelData.scheduled}
    
    MOTIVOS DE DESISTÊNCIA:
    ${JSON.stringify(refusalReasons)}

    Analise onde está o maior gargalo e dê uma recomendação curta e direta de como melhorar a conversão.
    Retorne apenas o texto da análise em tom profissional.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt
    });
    return response.text || "Não foi possível gerar a análise no momento.";
  } catch (error) {
    return "Erro ao processar análise inteligente.";
  }
};

export const generateFollowUpSuggestion = async (lead: UILead): Promise<string> => {
  if (!process.env.API_KEY) return "Configure a API Key.";
  const prompt = `Gere uma mensagem curta e deliciosa para um cliente que perguntou sobre ${lead.interestExam} mas não finalizou o pedido.`;
  try {
    // Correctly using ai.models.generateContent with model and prompt
    const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: prompt });
    return response.text || "Olá! O cheirinho de pão quente está incrível aqui. Quer finalizar seu pedido?";
  } catch (error) { return "Erro ao gerar."; }
};
