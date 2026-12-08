// Optional AI grading for written answers, using the learner's own Anthropic API key.
// The key is stored only in this browser (localStorage) and sent only to api.anthropic.com.
// Loaded on demand with import(), so the app works fully without it.
import Anthropic from 'https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk/+esm';

const SCHEMA = {
  type: 'object',
  properties: {
    acceptable: { type: 'boolean', description: 'true if the answer is grammatical Japanese that correctly conveys the English prompt' },
    natural: { type: 'boolean', description: 'true if a native speaker would naturally say it this way in this context' },
    better: { type: 'string', description: 'the most natural Japanese for the prompt, close to the learner\'s answer; empty if their answer is already natural' },
    note: { type: 'string', description: 'one or two short sentences in English explaining any error or unnaturalness; empty if none' }
  },
  required: ['acceptable', 'natural', 'better', 'note'],
  additionalProperties: false
};

export async function grade({ key, english, model, answer, lesson, known }) {
  const client = new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true });
  const system = 'You grade short Japanese translations written by an English-speaking learner. ' +
    'Accept any phrasing that is grammatical and conveys the meaning, including dropped subjects, casual or polite style, kana instead of kanji, and different word order. ' +
    'Mark it not natural only when a native speaker would clearly phrase it differently. Be encouraging and brief.';
  const user = `Lesson focus: ${lesson}\nGrammar the learner has studied so far: ${known}\nEnglish prompt: ${english}\nReference answer: ${model}\nLearner's answer: ${answer}`;
  const res = await client.messages.create({
    model: 'claude-opus-5-5',
    max_tokens: 2000,
    output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
    system,
    messages: [{ role: 'user', content: user }]
  });
  if (res.stop_reason === 'refusal') throw new Error('The grader declined this answer.');
  const text = res.content.filter(b => b.type === 'text').map(b => b.text).join('');
  return JSON.parse(text);
}
