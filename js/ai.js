// Optional AI grading for written answers, using the learner's own Anthropic API key.
// The key is stored only in this browser (localStorage) and sent only to api.anthropic.com.
// Loaded on demand with import(), so the app works fully without it.
import Anthropic from 'https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk/+esm';

// Always send the key as an API key (x-api-key), never as a bearer token, and turn API errors into plain advice.
function client(key) { return new Anthropic({ apiKey: String(key).trim(), authToken: null, dangerouslyAllowBrowser: true }); }
export function friendly(err) {
  const st = err && err.status, msg = String((err && err.message) || err);
  if (st === 401 || /authentication|bearer|x-api-key/i.test(msg)) return new Error('Your Claude API key wasn\'t accepted. In Settings, remove it and paste a key from platform.claude.com › API keys. Those keys start with sk-ant-api.');
  if (st === 400 && /credit|balance|billing/i.test(msg)) return new Error('Your Claude account is out of credit. Add some at platform.claude.com › Billing.');
  if (st === 429) return new Error('Too many requests right now. Wait a minute and try again.');
  if (st === 529 || st === 503) return new Error('Claude is busy right now. Try again in a moment.');
  if (!st && /fetch|network/i.test(msg)) return new Error('No connection to Claude. Check your internet and try again.');
  return err instanceof Error ? err : new Error(msg);
}

async function call(key, body) { try { return await client(key).messages.create(body); } catch (e) { throw friendly(e); } }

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
  const system = 'You grade short Japanese translations written by an English-speaking learner. ' +
    'Accept any phrasing that is grammatical and conveys the meaning, including dropped subjects, casual or polite style, kana instead of kanji, and different word order. ' +
    'Mark it not natural only when a native speaker would clearly phrase it differently. Be encouraging and brief.';
  const user = `Lesson focus: ${lesson}\nGrammar the learner has studied so far: ${known}\nEnglish prompt: ${english}\nReference answer: ${model}\nLearner's answer: ${answer}`;
  const res = await call(key, {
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

const GEN_SCHEMA = {
  type: 'object',
  properties: {
    sentences: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          jp: { type: 'string', description: 'the Japanese sentence; every word written with kanji is marked as {kanji|reading}, e.g. {学生|がくせい}です。' },
          en: { type: 'string', description: 'a natural English translation' }
        },
        required: ['jp', 'en'],
        additionalProperties: false
      }
    }
  },
  required: ['sentences'],
  additionalProperties: false
};

// Example sentences for one grammar lesson, built from the learner's WaniKani vocabulary.
export async function generateSentences({ key, lesson, points, examples, grammarSoFar, notYet, kanji, vocab, count = 12 }) {
  const system = 'You write example sentences for a Japanese grammar lesson for one learner who studies kanji and vocabulary on WaniKani. ' +
    'Each sentence must clearly use the grammar point of the lesson and must use only grammar from the list of lessons the learner has studied. This is strict: never use a verb conjugation, form, particle pattern or ending that is not covered by those lessons, even a common one (for example no て-form, past tense, polite ます, potential, causative or passive unless a listed lesson teaches it). When in doubt, use a simpler sentence. ' +
    'Use kanji only from the learner\'s known kanji list. Prefer words from the learner\'s vocabulary list. Any other word must be written in kana, except that at most one word per sentence may use a kanji outside the list when nothing else is natural. ' +
    'Write natural, everyday Japanese that a native speaker would say. Vary the sentences: statements, questions, short dialogue lines, casual and polite where the lesson allows. Keep each sentence short (under about 25 characters) and make the English translation natural. ' +
    'Mark every word that contains kanji with ruby as {kanji|reading}, covering the whole word (okurigana outside the braces), e.g. {食|た}べる, {学生|がくせい}. Never write a kanji outside braces.';
  const user = `Lesson: ${lesson}\nKey points:\n- ${points.join('\n- ')}\n\nExample sentences from the lesson (for style and level only; write new ones):\n${examples.join('\n')}\n\nLessons studied so far, the ONLY grammar allowed: ${grammarSoFar}\n\nNot learned yet, never use: ${notYet}\n\nKnown kanji: ${kanji}\n\nKnown vocabulary (word: reading): ${vocab}\n\nWrite ${count} sentences.`;
  const res = await call(key, {
    model: 'claude-opus-5-5',
    max_tokens: 8000,
    output_config: { effort: 'medium', format: { type: 'json_schema', schema: GEN_SCHEMA } },
    system,
    messages: [{ role: 'user', content: user }]
  });
  if (res.stop_reason === 'refusal') throw new Error('Claude declined to write these sentences.');
  if (res.stop_reason === 'max_tokens') throw new Error('The answer was cut off. Try again.');
  const text = res.content.filter(b => b.type === 'text').map(b => b.text).join('');
  return JSON.parse(text).sentences;
}
