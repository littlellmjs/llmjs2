const OLLAMA_API_URL = 'http://localhost:11434/api/chat';
const REQUEST_TIMEOUT = 180000; // 60 seconds

/**
 * Ollama completion provider
 * @param {string} model - Model name (e.g., "llama2")
 * @param {array} messages - Array of message objects with role and content
 * @param {string} [apiKey] - Optional API key
 * @param {array} [tools] - Optional array of tool definitions
 * @returns {Promise<string|object>} The completion result (string or object with tool calls)
 */
export async function ollamaCompletion(model, messages, apiKey, tools) {
  const key = apiKey || process.env.OLLAMA_API_KEY;

  if (!key) {
    throw new Error('Ollama API key is required. Provide it as parameter or set OLLAMA_API_KEY environment variable.');
  }

  const requestBody = {
    model: model,
    messages: messages,
    stream: false
  };

  

  if (tools && tools.length > 0) {
    requestBody.tools = tools;
  }




  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);




  try {
    const response = await fetch(OLLAMA_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${key}`
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal
    });



    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Ollama API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();

    if (!data.message) {
      throw new Error('Invalid response format from Ollama API');
    }

    // Return tool calls if present, otherwise return content
    if (data.message.tool_calls && data.message.tool_calls.length > 0) {
      return {
        content: data.message.content || '',
        tool_calls: data.message.tool_calls
      };
    }

    return data.message.content || '';
  } catch (error) {
    clearTimeout(timeoutId);

    if (error.name === 'AbortError') {
      throw new Error('Ollama request timed out after 60 seconds');
    }

    if (error.message.includes('Ollama API error')) {
      throw error;
    }

    throw new Error(`Ollama request failed: ${error.message}`);
  }
}
