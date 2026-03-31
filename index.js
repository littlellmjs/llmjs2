import { ollamaCompletion } from './providers/ollama.js';
import { openrouterCompletion } from './providers/openrouter.js';

/**
 * Main completion function that routes to the appropriate provider
 * Supports three calling conventions:
 * 1. completion(prompt) or completion(model, prompt) - Simple API with auto-detection
 * 2. completion(model, prompt, apiKey) - Function-based API
 * 3. completion({ model, messages, apiKey, tools }) - Object-based API
 * 
 * @param {string|object} modelOrOptions - Model identifier, prompt, or options object
 * @param {string} [prompt] - The prompt to send (for function-based API)
 * @param {string} [apiKey] - Optional API key (falls back to environment variables)
 * @returns {Promise<string|object>} The completion result (string or object with tool calls)
 */
export async function completion(modelOrOptions, prompt, apiKey) {
  let model, messages, key, tools;

  // Handle simple API: completion(prompt) or completion(model, prompt)
  if (typeof modelOrOptions === 'string' && (prompt === undefined || typeof prompt === 'string')) {
    let simplePrompt, simpleModel;
    
    // If only one argument, determine if it's a prompt or a model
    if (prompt === undefined) {
      const trimmedModel = modelOrOptions.trim();
      // Check if it looks like a model (contains /)
      if (trimmedModel.includes('/')) {
        // Function API: completion(model) - missing prompt
        throw new Error('Prompt parameter is required');
      } else {
        // Simple API: completion(prompt)
        simplePrompt = trimmedModel;
        simpleModel = null;
      }
    }
    // If two arguments, first is model, second is prompt
    else {
      simpleModel = modelOrOptions.trim();
      simplePrompt = prompt.trim();
    }

    if (!simplePrompt) {
      throw new Error('Prompt parameter cannot be empty');
    }

    // Validate model if provided
    if (simpleModel !== null && simpleModel !== undefined) {
      const slashIndex = simpleModel.indexOf('/');
      if (slashIndex === -1) {
        throw new Error('Model must be in format "provider/model_name" (e.g., "ollama/llama2")');
      }

      const modelProvider = simpleModel.substring(0, slashIndex).trim();
      const modelName = simpleModel.substring(slashIndex + 1).trim();

      if (!modelProvider || !modelName) {
        throw new Error('Model must be in format "provider/model_name" (e.g., "ollama/llama2")');
      }

      if (modelProvider !== 'ollama' && modelProvider !== 'openrouter') {
        throw new Error(`Unsupported provider: ${modelProvider}. Supported providers: ollama, openrouter`);
      }
    }

    messages = [
      {
        role: 'user',
        content: simplePrompt
      }
    ];

    // Determine which provider to use
    let provider;
    if (simpleModel) {
      // If model is provided, use the provider from the model
      const slashIndex = simpleModel.indexOf('/');
      if (slashIndex === -1) {
        throw new Error('Model must be in format "provider/model_name" (e.g., "ollama/llama2")');
      }

      const modelProvider = simpleModel.substring(0, slashIndex).trim();
      const modelName = simpleModel.substring(slashIndex + 1).trim();

      if (!modelProvider || !modelName) {
        throw new Error('Model must be in format "provider/model_name" (e.g., "ollama/llama2")');
      }

      provider = modelProvider.toLowerCase();
      model = modelName;
      
      // Use the API key from the model's provider (may be undefined)
      if (provider === 'ollama') {
        key = process.env.OLLAMA_API_KEY;
      } else if (provider === 'openrouter') {
        key = process.env.OPEN_ROUTER_API_KEY;
      }
    } else {
      // No model provided - use default based on available keys
      const hasOllamaKey = !!process.env.OLLAMA_API_KEY;
      const hasOpenRouterKey = !!process.env.OPEN_ROUTER_API_KEY;

      if (!hasOllamaKey && !hasOpenRouterKey) {
        throw new Error('No API key found. Set OLLAMA_API_KEY or OPEN_ROUTER_API_KEY environment variable.');
      }

      if (hasOllamaKey && hasOpenRouterKey) {
        // Randomly choose between Ollama and OpenRouter
        provider = Math.random() < 0.5 ? 'ollama' : 'openrouter';
      } else if (hasOllamaKey) {
        provider = 'ollama';
      } else {
        provider = 'openrouter';
      }

      // Use default model for the provider
      if (provider === 'ollama') {
        model = process.env.OLLAMA_DEFAULT_MODEL || 'minimax-m2.5:cloud';
        key = process.env.OLLAMA_API_KEY;
      } else {
        model = process.env.OPEN_ROUTER_DEFAULT_MODEL || 'openrouter/free';
        key = process.env.OPEN_ROUTER_API_KEY;
      }
    }

    // Call the appropriate provider
    if (provider === 'ollama') {
      return ollamaCompletion(model, messages, key);
    } else {
      return openrouterCompletion(model, messages, key);
    }
  }

  // Handle object-based API
  if (typeof modelOrOptions === 'object' && modelOrOptions !== null) {
    const options = modelOrOptions;
    model = options.model;
    messages = options.messages;
    key = options.apiKey;
    tools = options.tools;

    if (!model || typeof model !== 'string') {
      throw new Error('Model parameter is required and must be a string');
    }

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      throw new Error('Messages parameter is required and must be a non-empty array');
    }

    // Validate messages format
    for (const msg of messages) {
      if (!msg.role || !msg.content) {
        throw new Error('Each message must have "role" and "content" properties');
      }
      if (!['system', 'user', 'assistant'].includes(msg.role)) {
        throw new Error('Message role must be "system", "user", or "assistant"');
      }
    }

    // Validate tools format if provided
    if (tools !== undefined) {
      if (!Array.isArray(tools)) {
        throw new Error('Tools parameter must be an array');
      }
      for (const tool of tools) {
        if (!tool.type || tool.type !== 'function') {
          throw new Error('Each tool must have type "function"');
        }
        if (!tool.function || !tool.function.name) {
          throw new Error('Each tool must have a function with a name');
        }
      }
    }
  } 
  // Handle function-based API
  else {
    model = modelOrOptions;

    if (!model || typeof model !== 'string') {
      throw new Error('Model parameter is required and must be a string');
    }

    if (!prompt || typeof prompt !== 'string') {
      throw new Error('Prompt parameter is required and must be a string');
    }

    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt) {
      throw new Error('Prompt parameter cannot be empty');
    }

    messages = [
      {
        role: 'user',
        content: trimmedPrompt
      }
    ];

    key = apiKey;
  }

  const trimmedModel = model.trim();
  if (!trimmedModel) {
    throw new Error('Model parameter cannot be empty');
  }

  const slashIndex = trimmedModel.indexOf('/');
  if (slashIndex === -1) {
    throw new Error('Model must be in format "provider/model_name" (e.g., "ollama/llama2")');
  }

  const provider = trimmedModel.substring(0, slashIndex).trim();
  const modelName = trimmedModel.substring(slashIndex + 1).trim();

  if (!provider || !modelName) {
    throw new Error('Model must be in format "provider/model_name" (e.g., "ollama/llama2")');
  }

  const normalizedProvider = provider.toLowerCase();

  switch (normalizedProvider) {
    case 'ollama':
      return ollamaCompletion(modelName, messages, key, tools);
    case 'openrouter':
      return openrouterCompletion(modelName, messages, key, tools);
    default:
      throw new Error(`Unsupported provider: ${provider}. Supported providers: ollama, openrouter`);
  }
}
