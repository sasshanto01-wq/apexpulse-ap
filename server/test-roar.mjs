import { createRoarClient, DEFAULT_TEXT_MODEL } from './roarClient.mjs';

const client = createRoarClient();
const completion = await client.chat.completions.create({
  model: DEFAULT_TEXT_MODEL,
  messages: [
    {
      role: 'user',
      content: 'Say hello from Roar AI and briefly summarize what you can help with in ApexPulse AI.',
    },
  ],
  max_tokens: 120,
});

console.log('Model:', completion.model || DEFAULT_TEXT_MODEL);
console.log('Reply:', completion.choices?.[0]?.message?.content);
