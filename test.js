import { completion } from './index.js';

// Test 1: Verify completion function is exported
console.log('Test 1: Checking if completion function is exported...');
if (typeof completion === 'function') {
  console.log('✓ completion function is properly exported');
} else {
  console.error('✗ completion is not a function');
  process.exit(1);
}

// Test 2: Verify error handling for empty prompt (simple API)
console.log('\nTest 2: Testing error handling for empty prompt (simple API)...');
try {
  await completion('');
  console.error('✗ Should have thrown an error for empty prompt');
  process.exit(1);
} catch (error) {
  if (error.message.includes('Prompt parameter cannot be empty')) {
    console.log('✓ Properly throws error for empty prompt');
  } else {
    console.error('✗ Wrong error message:', error.message);
    process.exit(1);
  }
}

// Test 3: Verify error handling for missing API keys (simple API)
console.log('\nTest 3: Testing error handling for missing API keys (simple API)...');
try {
  delete process.env.OLLAMA_API_KEY;
  delete process.env.OPEN_ROUTER_API_KEY;
  await completion('test prompt');
  console.error('✗ Should have thrown an error for missing API keys');
  process.exit(1);
} catch (error) {
  if (error.message.includes('No API key found')) {
    console.log('✓ Properly throws error for missing API keys');
  } else {
    console.error('✗ Wrong error message:', error.message);
    process.exit(1);
  }
}

// Test 4: Verify error handling for empty model (simple API with model)
console.log('\nTest 4: Testing error handling for empty model (simple API with model)...');
try {
  delete process.env.OLLAMA_API_KEY;
  delete process.env.OPEN_ROUTER_API_KEY;
  await completion('', 'test prompt');
  console.error('✗ Should have thrown an error for empty model');
  process.exit(1);
} catch (error) {
  if (error.message.includes('Model must be in format')) {
    console.log('✓ Properly throws error for empty model');
  } else {
    console.error('✗ Wrong error message:', error.message);
    process.exit(1);
  }
}

// Test 5: Verify error handling for missing model (function API)
console.log('\nTest 5: Testing error handling for missing model (function API)...');
try {
  await completion();
  console.error('✗ Should have thrown an error for missing model');
  process.exit(1);
} catch (error) {
  if (error.message.includes('Model parameter is required')) {
    console.log('✓ Properly throws error for missing model');
  } else {
    console.error('✗ Wrong error message:', error.message);
    process.exit(1);
  }
}

// Test 6: Verify error handling for missing prompt (function API)
console.log('\nTest 6: Testing error handling for missing prompt (function API)...');
try {
  await completion('ollama/minimax-m2.5:cloud');
  console.error('✗ Should have thrown an error for missing prompt');
  process.exit(1);
} catch (error) {
  if (error.message.includes('Prompt parameter is required')) {
    console.log('✓ Properly throws error for missing prompt');
  } else {
    console.error('✗ Wrong error message:', error.message);
    process.exit(1);
  }
}

// Test 7: Verify error handling for invalid model format (function API)
console.log('\nTest 7: Testing error handling for invalid model format (function API)...');
try {
  await completion('invalidmodel', 'test prompt');
  console.error('✗ Should have thrown an error for invalid model format');
  process.exit(1);
} catch (error) {
  if (error.message.includes('Model must be in format')) {
    console.log('✓ Properly throws error for invalid model format');
  } else {
    console.error('✗ Wrong error message:', error.message);
    process.exit(1);
  }
}

// Test 8: Verify error handling for unsupported provider (function API)
console.log('\nTest 8: Testing error handling for unsupported provider (function API)...');
try {
  await completion('unsupported/model', 'test prompt');
  console.error('✗ Should have thrown an error for unsupported provider');
  process.exit(1);
} catch (error) {
  if (error.message.includes('Unsupported provider')) {
    console.log('✓ Properly throws error for unsupported provider');
  } else {
    console.error('✗ Wrong error message:', error.message);
    process.exit(1);
  }
}

// Test 9: Verify error handling for missing API key (Ollama, function API)
console.log('\nTest 9: Testing error handling for missing API key (Ollama, function API)...');
try {
  delete process.env.OLLAMA_API_KEY;
  delete process.env.OPEN_ROUTER_API_KEY;
  await completion('ollama/minimax-m2.5:cloud', 'test prompt');
  console.error('✗ Should have thrown an error for missing API key');
  process.exit(1);
} catch (error) {
  if (error.message.includes('API key is required')) {
    console.log('✓ Properly throws error for missing API key');
  } else {
    console.error('✗ Wrong error message:', error.message);
    process.exit(1);
  }
}

// Test 10: Verify error handling for missing API key (OpenRouter, function API)
console.log('\nTest 10: Testing error handling for missing API key (OpenRouter, function API)...');
try {
  delete process.env.OLLAMA_API_KEY;
  delete process.env.OPEN_ROUTER_API_KEY;
  await completion('openrouter/openrouter/free', 'test prompt');
  console.error('✗ Should have thrown an error for missing API key');
  process.exit(1);
} catch (error) {
  if (error.message.includes('API key is required')) {
    console.log('✓ Properly throws error for missing API key');
  } else {
    console.error('✗ Wrong error message:', error.message);
    process.exit(1);
  }
}

// Test 11: Verify error handling for missing model (object API)
console.log('\nTest 11: Testing error handling for missing model (object API)...');
try {
  await completion({
    messages: [{ role: 'user', content: 'test' }]
  });
  console.error('✗ Should have thrown an error for missing model');
  process.exit(1);
} catch (error) {
  if (error.message.includes('Model parameter is required')) {
    console.log('✓ Properly throws error for missing model');
  } else {
    console.error('✗ Wrong error message:', error.message);
    process.exit(1);
  }
}

// Test 12: Verify error handling for missing messages (object API)
console.log('\nTest 12: Testing error handling for missing messages (object API)...');
try {
  await completion({
    model: 'ollama/minimax-m2.5:cloud'
  });
  console.error('✗ Should have thrown an error for missing messages');
  process.exit(1);
} catch (error) {
  if (error.message.includes('Messages parameter is required')) {
    console.log('✓ Properly throws error for missing messages');
  } else {
    console.error('✗ Wrong error message:', error.message);
    process.exit(1);
  }
}

// Test 13: Verify error handling for invalid message format (object API)
console.log('\nTest 13: Testing error handling for invalid message format (object API)...');
try {
  await completion({
    model: 'ollama/minimax-m2.5:cloud',
    messages: [{ content: 'test' }]
  });
  console.error('✗ Should have thrown an error for invalid message format');
  process.exit(1);
} catch (error) {
  if (error.message.includes('Each message must have')) {
    console.log('✓ Properly throws error for invalid message format');
  } else {
    console.error('✗ Wrong error message:', error.message);
    process.exit(1);
  }
}

// Test 14: Verify error handling for invalid message role (object API)
console.log('\nTest 14: Testing error handling for invalid message role (object API)...');
try {
  await completion({
    model: 'ollama/minimax-m2.5:cloud',
    messages: [{ role: 'invalid', content: 'test' }]
  });
  console.error('✗ Should have thrown an error for invalid message role');
  process.exit(1);
} catch (error) {
  if (error.message.includes('Message role must be')) {
    console.log('✓ Properly throws error for invalid message role');
  } else {
    console.error('✗ Wrong error message:', error.message);
    process.exit(1);
  }
}

// Test 15: Verify error handling for invalid tools format (object API)
console.log('\nTest 15: Testing error handling for invalid tools format (object API)...');
try {
  await completion({
    model: 'ollama/minimax-m2.5:cloud',
    messages: [{ role: 'user', content: 'test' }],
    tools: 'invalid'
  });
  console.error('✗ Should have thrown an error for invalid tools format');
  process.exit(1);
} catch (error) {
  if (error.message.includes('Tools parameter must be an array')) {
    console.log('✓ Properly throws error for invalid tools format');
  } else {
    console.error('✗ Wrong error message:', error.message);
    process.exit(1);
  }
}

// Test 16: Verify error handling for invalid tool format (object API)
console.log('\nTest 16: Testing error handling for invalid tool format (object API)...');
try {
  await completion({
    model: 'ollama/minimax-m2.5:cloud',
    messages: [{ role: 'user', content: 'test' }],
    tools: [{ invalid: 'tool' }]
  });
  console.error('✗ Should have thrown an error for invalid tool format');
  process.exit(1);
} catch (error) {
  if (error.message.includes('Each tool must have type "function"')) {
    console.log('✓ Properly throws error for invalid tool format');
  } else {
    console.error('✗ Wrong error message:', error.message);
    process.exit(1);
  }
}

// Test 17: Verify error handling for missing tool function name (object API)
console.log('\nTest 17: Testing error handling for missing tool function name (object API)...');
try {
  await completion({
    model: 'ollama/minimax-m2.5:cloud',
    messages: [{ role: 'user', content: 'test' }],
    tools: [{ type: 'function', function: {} }]
  });
  console.error('✗ Should have thrown an error for missing tool function name');
  process.exit(1);
} catch (error) {
  if (error.message.includes('Each tool must have a function with a name')) {
    console.log('✓ Properly throws error for missing tool function name');
  } else {
    console.error('✗ Wrong error message:', error.message);
    process.exit(1);
  }
}

console.log('\n✓ All tests passed!');
console.log('\nLibrary structure is valid and ready for use.');
console.log('\nSupported APIs:');
console.log('  - Simple API: completion(prompt) or completion(model, prompt)');
console.log('  - Function API: completion(model, prompt, apiKey)');
console.log('  - Object API: completion({ model, messages, apiKey, tools })');
console.log('\nSupported models:');
console.log('  - Ollama: ollama/minimax-m2.5:cloud');
console.log('  - OpenRouter: openrouter/openrouter/free');
console.log('\nSimple API features:');
console.log('  - Auto-detects provider based on available API keys');
console.log('  - Uses OLLAMA_DEFAULT_MODEL or defaults to minimax-m2.5:cloud');
console.log('  - Uses OPEN_ROUTER_DEFAULT_MODEL or defaults to openrouter/free');
console.log('  - Randomly chooses provider if both API keys are set');
console.log('  - Supports optional model parameter: completion(model, prompt)');
