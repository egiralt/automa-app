
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { InputMetrics, SocialNetwork } from "../../types";

// Use the global API key from the main app environment if available
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const MODEL_NAME = 'gemini-2.5-flash';

const JSON_CONFIG = {
  temperature: 0.4, // Slightly higher for creative strategy
  responseMimeType: "application/json",
};

const DASHBOARD_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    impactAnalysis: { 
      type: Type.STRING, 
      description: "Análisis de vectores. Debe identificar qué palanca (Frecuencia vs Calidad) tiene mayor correlación con el éxito." 
    },
    riskAnalysis: { 
      type: Type.STRING, 
      description: "Evaluación de estabilidad. ¿El resultado depende de la suerte (viralidad) o es consistente?" 
    },
    entropyAnalysis: { 
      type: Type.STRING, 
      description: "Análisis de Fatiga vs Volumen. Explica el trade-off entre eficiencia marginal y ganancia total." 
    },
    heatmapAnalysis: { 
      type: Type.STRING, 
      description: "Análisis detallado de Eficiencia (Calidad/Cantidad). Debe prescribir la estrategia óptima de rango de publicación y nivel de calidad." 
    },
    tacticalActions: { 
      type: Type.STRING, 
      description: "3 acciones tácticas de Trafficker/Growth Hacker en Markdown. Debe incluir un punto específico sobre la eficiencia de calidad." 
    }
  },
  required: ["impactAnalysis", "riskAnalysis", "entropyAnalysis", "heatmapAnalysis", "tacticalActions"]
};

export interface DashboardInsights {
  impactAnalysis: string;
  riskAnalysis: string;
  entropyAnalysis: string;
  heatmapAnalysis: string;
  tacticalActions: string;
}

export interface DeepSimulationContext {
  risk: {
    minRevenue: number;
    maxRevenue: number;
    standardDeviation: number; 
    volatilityLabel: string;
  };
  entropy: {
    minEfficiency: number;
    fatigueStartPost: number; 
  };
  impact: {
    topPositive: string;
    topPositiveValue: number; 
    topNegative: string;
    topNegativeValue: number; 
  };
  heatmap: {
    optimalQualityObserved: number; 
    qualityCorrelatesWithRevenue: boolean;
  };
}

export interface AiResponse<T> {
    data: T;
    usage: {
        totalTokens: number;
        promptTokens: number;
        candidatesTokens: number;
    };
}

const getFallbackInsights = (metrics: InputMetrics, bestPostCount: number): DashboardInsights => {
  return {
    impactAnalysis: "Datos insuficientes para correlación vectorial completa.",
    riskAnalysis: "Volatilidad estable. Mantener monitoreo de desviación estándar.",
    entropyAnalysis: `La eficiencia marginal se sostiene hasta los ${bestPostCount} posts.`,
    heatmapAnalysis: `Estrategia Sugerida: Calidad media (${metrics.minQuality}-${metrics.maxQuality}) con frecuencia de ${bestPostCount}/sem.`,
    tacticalActions: `- Mantener frecuencia actual de ${bestPostCount}/sem.\n- Monitorear CTR por saturación.\n- Ajustar calidad si el rebote sube.`
  };
};

export const getFullDashboardInsights = async (
  network: SocialNetwork,
  metrics: InputMetrics,
  bestPostCount: number,
  maxRevenue: number,
  context: DeepSimulationContext
): Promise<AiResponse<DashboardInsights>> => {
  try {
    const prompt = `
      ROL: Paid Media Buyer & Estratega de Contenidos Senior (Trafficker Digital).
      CONTEXTO: Estás analizando una simulación de Montecarlo para optimizar una estrategia en ${network}.
      
      TU MISIÓN: Interpretar los gráficos para el Director de Marketing. Sé analítico, directo y estratégico.

      --- DATOS DE ENTRADA ---
      1. VECTORES (Correlación):
         - Factor dominante (+): ${context.impact.topPositive} (Fuerza: ${context.impact.topPositiveValue.toFixed(2)})
         - Factor negativo (-): ${context.impact.topNegative}
         
      2. RIESGO (Histograma):
         - Volatilidad: ${context.risk.volatilityLabel} (Sigma: ${Math.round(context.risk.standardDeviation)})
         
      3. EFICIENCIA DE CONTENIDO (Heatmap Calidad/Cantidad):
         - Rango Calidad Configurado: ${metrics.minQuality} - ${metrics.maxQuality} (sobre 10)
         - Calidad Óptima Observada en Top Resultados: ${context.heatmap.optimalQualityObserved.toFixed(1)}/10
         - Frecuencia Óptima Global: ${bestPostCount}/semana
         - ¿Mayor calidad siempre da más dinero?: ${context.heatmap.qualityCorrelatesWithRevenue ? "SÍ (Lineal)" : "NO (Rendimientos decrecientes)"}
         
      4. FATIGA Y VOLUMEN (Curva Marginal):
         - La eficiencia por post cae significativamente tras el post #${context.entropy.fatigueStartPost}.
         
      --- INSTRUCCIONES DE SALIDA POR VENTANA ---
      
      A) impactAnalysis (Max 30 palabras):
      ¿Qué palanca movemos? Si es Frecuencia, sugiere escalar volumen. Si es Calidad, sugiere mejora creativa.
      
      B) riskAnalysis (Max 30 palabras):
      Evalúa la seguridad de la inversión. Si es volátil, advierte sobre depender de la viralidad.
      
      C) heatmapAnalysis (Estilo Prescriptivo - 40 a 50 palabras):
      Analiza la matriz para maximizar eficiencia.
      Estructura obligatoria:
      "El gráfico muestra que la estrategia óptima es: Mantener la calidad [Muy Alta/Moderada] (Q≥${Math.floor(context.heatmap.optimalQualityObserved)}). Publicar en un rango [Bajo/Moderado/Alto] (aprox ${Math.max(1, bestPostCount - 5)}-${bestPostCount + 5} posts). Evitar [la sobreproducción/la baja calidad]..."
      
      D) entropyAnalysis (Max 30 palabras):
      Reconcilia la caída de eficiencia con el volumen óptimo.
      Ejemplo: "Aunque la eficiencia individual cae tras el post ${context.entropy.fatigueStartPost}, el volumen compensa hasta los ${bestPostCount} posts."
      
      E) tacticalActions (Markdown - 3 Bullets estrictos):
      1. **Vector de Crecimiento**: Acción basada en el factor dominante (${context.impact.topPositive}).
      2. **Protocolo de Eficiencia (Calidad/Cant)**: Explica el trade-off del Heatmap. Ej: "Existe un punto óptimo. La calidad domina: bajar de Q≈${Math.floor(context.heatmap.optimalQualityObserved)} desploma la eficiencia incluso con alto volumen. El sistema penaliza los extremos."
      3. **Mitigación**: Acción basada en la volatilidad (${context.risk.volatilityLabel}).

      IDIOMA: Español de Negocios (Profesional, denso en información).
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        ...JSON_CONFIG,
        responseSchema: DASHBOARD_SCHEMA
      }
    });

    let jsonText = response.text?.trim();
    
    // Usage Metadata
    const usage = {
        totalTokens: response.usageMetadata?.totalTokenCount || 0,
        promptTokens: response.usageMetadata?.promptTokenCount || 0,
        candidatesTokens: response.usageMetadata?.candidatesTokenCount || 0,
    };

    // Check for empty response to prevent crash
    if (!jsonText) {
        console.warn("Gemini API returned empty text, using fallback insights.");
        return { data: getFallbackInsights(metrics, bestPostCount), usage };
    }

    // Clean up potential markdown formatting just in case
    if (jsonText.startsWith("```")) {
        jsonText = jsonText.replace(/^```(json)?/, "").replace(/```$/, "").trim();
    }

    return { data: JSON.parse(jsonText) as DashboardInsights, usage };

  } catch (error) {
    console.error("Error Gemini Dashboard:", error);
    return { 
        data: getFallbackInsights(metrics, bestPostCount), 
        usage: { totalTokens: 0, promptTokens: 0, candidatesTokens: 0 } 
    };
  }
};

export const getStrategyAnalysis = async (
  metrics: InputMetrics,
  bestPostCount: number,
  maxRevenue: number,
  network: SocialNetwork
): Promise<AiResponse<string>> => {
  try {
    const prompt = `
      Eres un Consultor de Estrategia Digital (ex-McKinsey).
      Red ${network}.
      
      Resumen Ejecutivo:
      Se recomienda una frecuencia de ${bestPostCount} posts/semana, proyectando un Revenue de $${Math.round(maxRevenue)}.
      
      Analiza la viabilidad operativa de producir ${bestPostCount} piezas semanales manteniendo una calidad oscilante entre ${metrics.minQuality} y ${metrics.maxQuality}/10.
      Menciona riesgos de "Creative Burnout" si la frecuencia es alta (>15).
      
      Respuesta en Español, formato Markdown limpio, 2 párrafos concisos.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        temperature: 0.7,
      }
    });

    const usage = {
        totalTokens: response.usageMetadata?.totalTokenCount || 0,
        promptTokens: response.usageMetadata?.promptTokenCount || 0,
        candidatesTokens: response.usageMetadata?.candidatesTokenCount || 0,
    };

    return { data: response.text?.trim() || "Análisis no disponible. (API Error)", usage };
  } catch (error) {
    return { 
        data: "Error en análisis detallado. Servicio no disponible temporalmente.", 
        usage: { totalTokens: 0, promptTokens: 0, candidatesTokens: 0 } 
    };
  }
};
