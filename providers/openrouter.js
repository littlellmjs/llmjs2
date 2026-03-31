const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const REQUEST_TIMEOUT = 180000; // 60 seconds

/**
 * OpenRouter completion provider
 * @param {string} model - Model name (e.g., "meta-llama/llama-2-70b-chat")
 * @param {array} messages - Array of message objects with role and content
 * @param {string} [apiKey] - Optional API key
 * @param {array} [tools] - Optional array of tool definitions
 * @returns {Promise<string|object>} The completion result (string or object with tool calls)
 */
export async function openrouterCompletion(model, messages, apiKey, tools) {
  const key = apiKey || process.env.OPEN_ROUTER_API_KEY;

  if (!key) {
    throw new Error('OpenRouter API key is required. Provide it as parameter or set OPEN_ROUTER_API_KEY environment variable.');
  }

  const requestBody = {
    model: model,
    messages: messages
  };

  if (tools && tools.length > 0) {
    requestBody.tools = tools;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    const response = await fetch(OPENROUTER_API_URL, {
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
      throw new Error(`OpenRouter API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error('Invalid response format from OpenRouter API');
    }

    const message = data.choices[0].message;

    // Return tool calls if present, otherwise return content
    if (message.tool_calls && message.tool_calls.length > 0) {
      return {
        content: message.content || '',
        tool_calls: message.tool_calls
      };
    }

    return message.content || '';
  } catch (error) {
    clearTimeout(timeoutId);

    if (error.name === 'AbortError') {
      throw new Error('OpenRouter request timed out after 60 seconds');
    }

    if (error.message.includes('OpenRouter API error')) {
      throw error;
    }

    throw new Error(`OpenRouter request failed: ${error.message}`);
  }
}
