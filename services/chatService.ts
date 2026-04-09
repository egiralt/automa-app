import { AUTOMA_CONFIG } from '../config';

interface ChatRequest {
    sessionId: string;
    action: 'sendMessage';
    chatInput: string;
    company_id: string;
    user_id: string;
}

// Updated response structure based on user feedback
interface ChatResponse {
    output: string; // The markdown response from the bot
}

export const sendMessageToBot = async (
    sessionId: string,
    message: string,
    companyId: string,
    userId: string
): Promise<string> => {
    const requestBody: ChatRequest = {
        sessionId,
        action: 'sendMessage',
        chatInput: message,
        company_id: companyId,
        user_id: userId,
    };

    try {
        const response = await fetch(AUTOMA_CONFIG.chatEndpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `El agente de chat ha fallado (HTTP ${response.status})`);
        }

        const data: ChatResponse = await response.json();
        return data.output; // Correctly return the 'output' field

    } catch (error) {
        console.error("Error communicating with chat service:", error);
        if (error instanceof TypeError) { 
             return "No se pudo conectar con el agente de chat. Por favor, revisa tu conexión de red.";
        }
        return (error as Error).message || "Ha ocurrido un error inesperado al contactar al agente.";
    }
};