import { AUTOMA_CONFIG } from '../config';

// Mock function to simulate network delay
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Regenerates post text based on a specific instruction.
 * @param postId - The ID of the post to modify.
 * @param originalText - The current text of the post.
 * @param instruction - The modification instruction.
 * @returns A promise that resolves with the new, regenerated text.
 */
export const regeneratePostText = async (
    postId: string,
    originalText: string,
    instruction: 'more_formal' | 'with_emojis' | 'shorter'
): Promise<string> => {
    console.log(`[FAKE API] Regenerating text for post ${postId} with instruction: ${instruction} at ${AUTOMA_CONFIG.baseUrl}`);
    await sleep(1500); // Simulate API call
    switch (instruction) {
        case 'more_formal':
            return `En un tono más formal y corporativo, he aquí una versión refinada del texto original que podría resonar mejor con una audiencia profesional: "${originalText}"`;
        case 'with_emojis':
            return `¡Aquí tienes una versión con más chispa y emojis para redes sociales! ✨🎉 "${originalText}" 😉`;
        case 'shorter':
            return `Versión corta, directa y al grano, ideal para plataformas como X: "${originalText.substring(0, Math.floor(originalText.length * 0.6))}..."`;
        default:
            return originalText;
    }
};

/**
 * Requests a new media variant (image or video) for a post.
 * @param postId - The ID of the post.
 * @param mediaType - The type of media to request ('image' or 'video').
 * @returns A promise that resolves with a URL to the new media variant.
 */
export const requestMediaVariant = async (
    postId: string,
    mediaType: 'image' | 'video'
): Promise<string> => {
    console.log(`[FAKE API] Requesting new ${mediaType} variant for post ${postId} at ${AUTOMA_CONFIG.baseUrl}`);
    await sleep(2500); // Simulate media generation
    if (mediaType === 'image') {
        const seed = Math.floor(Math.random() * 1000);
        return `https://picsum.photos/seed/${postId}-${seed}/1080/1080`;
    } else {
        // A different placeholder video URL
        return 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4';
    }
};

/**
 * Translates post text to a target language using the actual Automa service.
 * @param originalText - The text to be translated.
 * @param targetLanguage - The target language code (e.g., 'en-US', 'es-AR', 'fr').
 * @returns A promise that resolves with the translated text.
 */
export const translatePostText = async (
    originalText: string,
    targetLanguage: string
): Promise<string> => {
    console.log(`[REAL API] Translating text to ${targetLanguage} via ${AUTOMA_CONFIG.baseUrl}/webhook/tools/translate`);

    const response = await fetch(`${AUTOMA_CONFIG.baseUrl}/webhook/tools/translate`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            language_to: targetLanguage,
            content: originalText,
        }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("Translation service error:", errorData);
        throw new Error(errorData.message || `El servicio de traducción falló con estado ${response.status}`);
    }

    const data = await response.json();
    if (!data.translation) {
        throw new Error("La respuesta del servicio de traducción no contenía un campo 'translation'.");
    }
    
    return data.translation;
};