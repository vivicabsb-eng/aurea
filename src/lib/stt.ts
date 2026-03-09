import fs from 'fs';
import path from 'path';

/**
 * Transcribes audio data (base64) using Groq Whisper API.
 * @param base64Audio Base64 encoded audio string (data:audio/ogg;base64,...)
 * @returns Transcribed text or null if failed.
 */
export async function transcribeAudio(base64Audio: string): Promise<string | null> {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
        console.error('[STT] GROQ_API_KEY not found in environment');
        return null;
    }

    try {
        // Remove data URL prefix if present
        const base64Data = base64Audio.replace(/^data:audio\/\w+;base64,/, '');
        const buffer = Buffer.from(base64Data, 'base64');

        // Create a temporary file for the transcription
        const tmpDir = path.join(process.cwd(), 'tmp');
        if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });

        const tempFilePath = path.join(tmpDir, `stt_${Date.now()}.ogg`);
        fs.writeFileSync(tempFilePath, buffer);

        // Prepare form data
        const formData = new FormData();
        const file = new Blob([buffer], { type: 'audio/ogg' });
        formData.append('file', file, 'audio.ogg');
        formData.append('model', 'whisper-large-v3-turbo');
        formData.append('language', 'pt');
        formData.append('response_format', 'text');

        const response = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
            },
            body: formData,
        });

        // Clean up temp file
        try {
            fs.unlinkSync(tempFilePath);
        } catch (err) {
            console.warn(`[STT] Failed to delete temp file ${tempFilePath}:`, err);
        }

        if (!response.ok) {
            const errorText = await response.text();
            console.error(`[STT] Groq API error (${response.status}):`, errorText);
            return null;
        }

        const text = await response.text();
        console.log(`[STT] Transcription complete: "${text.substring(0, 50)}${text.length > 50 ? '...' : ''}"`);
        return text.trim();

    } catch (error) {
        console.error('[STT] Unexpected error during transcription:', error);
        return null;
    }
}
