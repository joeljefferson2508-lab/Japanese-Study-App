// Optional AI grading for written answers, using the learner's own Anthropic API key.
// The key is stored only in this browser (localStorage) and sent only to api.anthropic.com.
// Loaded on demand with import(), so the app works fully without it.
// js/vendor/anthropic.js is @anthropic-ai/sdk 1.25.0 bundled with esbuild (--bundle --minify --format=esm)
import Anthropic from './vendor/anthropic.js';

// Always send the key as an API key (x-api-key), never as a bearer token, and turn API errors into plain advice.
// Identity-backed keys that cover several workspaces also need the workspace ID (saved in Settings).
function client(key) { let ws = ''; try { ws = JSON.parse(localStorage.getItem('ai.ws') || '""') || ''; } catch {} return new Anthropic({ apiKey: String(key).trim(), authToken: null, dangerouslyAllowBrowser: true, ...(ws ? { defaultHeaders: { 'anthropic-workspace-id': ws } } : {}) }); }
export function friendly(err) {
  const st = err && err.status, msg = String((err && err.message) || err);
  if (st === 401 || /authentication|bearer|x-api-key/i.test(msg)) return new Error('Your Claude API key wasn\'t accepted. It may have expired (personal keys last 30 days). In Settings, remove it and paste a new key from platform.claude.com/settings/keys.');
  if (st === 400 && /workspace/i.test(msg)) return new Error('Claude needs your workspace ID for this key. In Settings, remove the key and save it again; it will ask for the ID.');
  if (st === 400 && /credit|balance|billing/i.test(msg)) return new Error('Your Claude account is out of credit. Add some at platform.claude.com › Billing.');
  if (st === 429) return new Error('Too many requests right now. Wait a minute and try again.');
  if (st === 529 || st === 503) return new Error('Claude is busy right now. Try again in a moment.');
  if (!st && /fetch|network/i.test(msg)) return new Error('No connection to Claude. Check your internet and try again.');
  return err instanceof Error ? err : new Error(msg);
}

async function call(key, body) { try { return await client(key).messages.create(body); } catch (e) { throw friendly(e); } }

// Habit tags: kinds of mistakes the app tracks so repeated ones get a targeted drill.
export const TAGS = ['wa_ga', 'ni_de', 'wo_ga', 'ni_e', 'ni_wo', 'to_ya', 'mo_wa', 'particle_other', 'politeness_mix', 'verb_form', 'adjective_form', 'tense', 'word_order', 'word_choice', 'other'];
const TAG_HELP = 'Issue tags: wa_ga = は where が is better or the reverse; ni_de = に/で confusion; wo_ga = を/が confusion (including objects of 好き, 分かる, できる, ほしい); ni_e = に/へ; ni_wo = に/を (e.g. motion through a place); to_ya = と/や; mo_wa = も/は; particle_other = any other particle mistake; politeness_mix = mixing polite and plain style; verb_form = wrong conjugation; adjective_form = wrong adjective form; tense; word_order; word_choice = wrong or unnatural word; other.';
const SCHEMA = {
  type: 'object',
  properties: {
    acceptable: { type: 'boolean', description: 'true if the answer is grammatical Japanese that correctly conveys the English prompt' },
    natural: { type: 'boolean', description: 'true if a native speaker would naturally say it this way in this context' },
    better: { type: 'string', description: 'the most natural Japanese for the prompt, close to the learner\'s answer; empty if their answer is already natural' },
    note: { type: 'string', description: 'one or two short sentences in English explaining any error or unnaturalness; empty if none' },
    issues: { type: 'array', description: 'specific mistakes or unnatural choices in the learner\'s answer; empty if none', items: { type: 'object', properties: { tag: { type: 'string', enum: TAGS }, note: { type: 'string', description: 'short English explanation of this one issue' } }, required: ['tag', 'note'], additionalProperties: false } }
  },
  required: ['acceptable', 'natural', 'better', 'note', 'issues'],
  additionalProperties: false
};

export async function grade({ key, english, model, answer, lesson, known }) {
  const system = 'You grade short Japanese translations written by an English-speaking learner. ' +
    'Accept any phrasing that is grammatical and conveys the meaning, including dropped subjects, casual or polite style, kana instead of kanji, and different word order. ' +
    'Mark it not natural only when a native speaker would clearly phrase it differently. Be encouraging and brief. ' +
    'List each concrete mistake or unnatural choice in issues with one tag. ' + TAG_HELP;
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

// Second opinion on an English meaning the learner typed for a Japanese word or sentence.
const MEAN_SCHEMA = {
  type: 'object',
  properties: {
    acceptable: { type: 'boolean', description: 'true if the learner\'s English conveys the meaning of the Japanese' },
    note: { type: 'string', description: 'one short sentence in English: what was missed or changed, or a nicer wording; empty if nothing to add' }
  },
  required: ['acceptable', 'note'],
  additionalProperties: false
};
export async function gradeMeaning({ key, japanese, reference, answer, word }) {
  const system = 'You check whether an English-speaking learner understood a Japanese ' + (word ? 'word' : 'sentence') + '. They typed what they think it means in English. ' +
    'Accept any wording, paraphrase, spelling slip or casual English that shows they understood it, including added or dropped pronouns where the Japanese leaves the subject out. ' +
    'Turn it down only when the meaning is wrong or a key part is missing or changed: a negative, the tense, who does what to whom, a key word. Be brief and kind.';
  const user = `Japanese: ${japanese}\nReference meaning: ${reference}\nLearner's answer: ${answer}`;
  const res = await call(key, {
    model: 'claude-opus-5-5',
    max_tokens: 1000,
    output_config: { effort: 'low', format: { type: 'json_schema', schema: MEAN_SCHEMA } },
    system,
    messages: [{ role: 'user', content: user }]
  });
  if (res.stop_reason === 'refusal') throw new Error('The grader declined this answer.');
  return JSON.parse(res.content.filter(b => b.type === 'text').map(b => b.text).join(''));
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

const CHAT_SCHEMA = {
  type: 'object',
  properties: {
    correction: {
      type: 'object',
      properties: {
        ok: { type: 'boolean', description: 'true if the learner\'s last message was correct, natural Japanese (or there was no learner message yet)' },
        better: { type: 'string', description: 'a corrected or more natural version of the learner\'s last message, with {kanji|reading} ruby; empty if ok' },
        note: { type: 'string', description: 'one short, kind sentence in English explaining the fix; empty if ok' },
        issues: { type: 'array', description: 'specific mistakes or unnatural choices in the learner\'s answer; empty if none', items: { type: 'object', properties: { tag: { type: 'string', enum: TAGS }, note: { type: 'string', description: 'short English explanation of this one issue' } }, required: ['tag', 'note'], additionalProperties: false } }
      },
      required: ['ok', 'better', 'note', 'issues'], additionalProperties: false
    },
    reply: { type: 'string', description: 'your reply in Japanese, 1 to 3 short sentences, every word containing kanji marked as {kanji|reading}' },
    reply_en: { type: 'string', description: 'natural English translation of the reply' },
    suggestion: { type: 'string', description: 'one possible short answer the learner could give next, in Japanese with {kanji|reading} ruby, using only the allowed grammar' }
  },
  required: ['correction', 'reply', 'reply_en', 'suggestion'],
  additionalProperties: false
};

// Conversation partner that speaks only with grammar and words the learner knows.
// history: [{ role: 'user' | 'assistant', text }]. fix: optional note about grammar to avoid on a retry.
export async function chat({ key, scenario, grammar, notYet, kanji, vocab, history, fix }) {
  const system = 'You are a friendly Japanese conversation partner for one learner. Stay in the scenario and keep the conversation going: answer naturally, then ask one simple question back. ' +
    'STRICT: use only grammar from the list of lessons the learner has studied. Never use a conjugation, form, particle pattern or ending that is not covered by those lessons, even a common one. When in doubt, say it more simply. ' +
    'Use kanji only from the learner\'s known kanji; write other words in kana. Prefer the learner\'s known vocabulary. Keep replies short (1 to 3 short sentences). ' +
    'Mark every word that contains kanji with ruby as {kanji|reading}, covering the whole word (okurigana outside the braces). Never write a kanji outside braces. ' +
    'Also check the learner\'s last message: accept anything grammatical and understandable, including casual style and kana; only correct real mistakes or clearly unnatural phrasing, and list each one in issues with a tag. ' + TAG_HELP;
  const ctx = `Scenario: ${scenario}\nLessons studied, the ONLY grammar allowed: ${grammar}\nNot learned yet, never use: ${notYet}\nKnown kanji: ${kanji}\nKnown vocabulary: ${vocab}`;
  const msgs = [{ role: 'user', content: ctx + '\n\n' + (history.length ? 'Conversation so far is below. Reply to the learner\'s last message.' : 'Start the conversation with a short greeting and a simple question that fits the scenario.') }];
  if (history.length) msgs[0].content += '\n\n' + history.map(m => (m.role === 'user' ? 'Learner: ' : 'You: ') + m.text).join('\n');
  if (fix) msgs[0].content += '\n\nYour previous attempt used grammar the learner has not learned (' + fix + '). Rewrite it more simply without those forms.';
  const res = await call(key, {
    model: 'claude-opus-5-5',
    max_tokens: 3000,
    output_config: { effort: 'low', format: { type: 'json_schema', schema: CHAT_SCHEMA } },
    system, messages: msgs
  });
  if (res.stop_reason === 'refusal') throw new Error('Claude declined to reply.');
  return JSON.parse(res.content.filter(b => b.type === 'text').map(b => b.text).join(''));
}
