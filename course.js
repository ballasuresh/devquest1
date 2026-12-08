/** Course data, quiz logic, and local student profiles for DevQuest AI · LLM Lab */

const modules = ['Prompt Basics', 'Token Counters'];

// Each item: [question, choice0, choice1, choice2, explain, answerNote]
const banks = [
  [
    [
      'Which line stores a limit of 256 tokens in max_tokens?',
      'max_tokens = 256',
      'print(256)',
      '256 = max_tokens',
      'In the lab console, the setting name goes on the left and the value on the right: name = value.',
      'Answer: max_tokens = 256 — that stores 256 under the name max_tokens.',
    ],
    [
      'An LLM reads text in small pieces. What are those pieces called?',
      'Pixels',
      'Tokens',
      'Folders',
      'Models do not read whole sentences as one unit. They break text into tokens first.',
      'Answer: Tokens — the small text pieces an LLM reads and counts.',
    ],
    [
      'What does print(temperature) do?',
      'Makes the model more creative',
      'Deletes the setting',
      'Shows the value stored in temperature',
      'print only displays a stored value. It does not change creativity or delete settings.',
      'Answer: Shows the value stored in temperature.',
    ],
    [
      'top_k = 10 then top_k = 40. What is top_k now?',
      '10',
      '40',
      '50',
      'A later line replaces an earlier one. The lab keeps the newest value for that setting.',
      'Answer: 40 — the second assignment overwrites 10.',
    ],
    [
      'What is a prompt?',
      'The model’s training data',
      'A graphics card setting',
      'The instruction or question you send to the model',
      'A prompt is what you type to the model — the instruction or question it should follow.',
      'Answer: The instruction or question you send to the model.',
    ],
    [
      'Which line adds 50 to the current value of tokens?',
      'tokens = tokens + 50',
      'tokens = 50',
      'print(50)',
      'To add, read the current value and write the new total back into the same name.',
      'Answer: tokens = tokens + 50 (same idea as tokens += 50).',
    ],
    [
      'A higher temperature usually makes replies…',
      'Shorter',
      'More random and creative',
      'Always correct',
      'Temperature controls how adventurous sampling is. Higher = more variety; lower = more steady.',
      'Answer: More random and creative.',
    ],
    [
      'Which line displays the stored reply count?',
      'print(replies)',
      'replies = 1',
      'print(1)',
      'Use print with the setting name to show what is currently stored.',
      'Answer: print(replies).',
    ],
    [
      'You stored max_tokens = 100. Why does print(max_token) fail?',
      '100 is too small',
      'Models cannot print',
      'The names do not match',
      'Setting names must match exactly. max_token and max_tokens are different labels.',
      'Answer: The names do not match — use max_tokens, not max_token.',
    ],
    [
      'What is the context window?',
      'The chat app’s browser window',
      'How much text the model can consider at once',
      'The model’s color theme',
      'The context window is the model’s memory budget for the current chat — prompt plus history.',
      'Answer: How much text the model can consider at once.',
    ],
  ],
  [
    [
      'What does tokens += 20 do?',
      'Sets tokens to 20',
      'Adds 20 to the current tokens',
      'Prints 20',
      '+= means “take the current value, add this amount, store the new total.”',
      'Answer: Adds 20 to the current tokens.',
    ],
    [
      'Start with used = 100. After used += 50, what is used?',
      '150',
      '50',
      '100',
      'Start at 100, then add 50: 100 + 50 = 150.',
      'Answer: 150.',
    ],
    [
      'Why start a chat counter with messages = 0?',
      'To print messages',
      'To stop the chat',
      'To give messages a starting value',
      'Before you can add to a counter, the name needs a starting value — often 0.',
      'Answer: To give messages a starting value.',
    ],
    [
      'A new chat starts. Which line resets turns to 0?',
      'turns += 0',
      'turns = 0',
      'print(turns)',
      'To reset, assign the starting value. += 0 would only work if turns already existed.',
      'Answer: turns = 0.',
    ],
    [
      'A prompt uses 30 tokens and the reply uses 70. How many tokens in total?',
      '30',
      '70',
      '100',
      'Add prompt tokens and reply tokens: 30 + 70 = 100.',
      'Answer: 100.',
    ],
    [
      'Which update matches cost += 5?',
      'cost = cost + 5',
      'cost = 5',
      'print(cost)',
      'cost += 5 is shorthand for cost = cost + 5.',
      'Answer: cost = cost + 5.',
    ],
    [
      'Which line shows the token total without changing it?',
      'total += 1',
      'total = 0',
      'print(total)',
      'print displays a value. Assignment and += change what is stored.',
      'Answer: print(total).',
    ],
    [
      'Why does calls += 1 fail if calls was never created?',
      '1 is too small',
      'calls has no starting value',
      'APIs forbid counting',
      '+= needs an existing value to add to. Create the name first with calls = 0.',
      'Answer: calls has no starting value.',
    ],
    [
      'The context limit is 4000 tokens. 3900 are used and a 200-token reply arrives. What happens?',
      'It goes over the limit',
      'It fits easily',
      'The limit grows by itself',
      '3900 + 200 = 4100, which is over 4000. Context limits do not grow by themselves.',
      'Answer: It goes over the limit.',
    ],
    [
      'Best way to track tokens across a whole chat?',
      'Print, then delete the name',
      'Reset after every message',
      'Start from the current total, add each message’s tokens, then print',
      'Keep a running total: start from what you have, add each new message, then display the sum.',
      'Answer: Start from the current total, add each message’s tokens, then print.',
    ],
  ],
];

const keys = [
  [0, 1, 2, 1, 2, 0, 1, 0, 2, 1],
  [1, 0, 2, 1, 2, 0, 2, 1, 0, 2],
];

const band = (n) => (n <= 4 ? 'Low' : n <= 7 ? 'Medium' : 'High');
const pathName = {
  Low: 'Guided practice',
  Medium: 'Supported practice',
  High: 'Independent challenge',
};

const passed = (before, after) => after > before || (before === 10 && after === 10);
const latest = (profile) => profile.history.at(-1);

function begin(profile, moduleIndex, repeat) {
  const prev = latest(profile);
  if (!Number.isInteger(moduleIndex) || moduleIndex < 0 || moduleIndex >= modules.length) return;

  if (repeat) {
    if (prev?.phase !== 'repeat' || prev.m !== moduleIndex) return;
  } else if (moduleIndex !== (prev ? prev.m + 1 : 0) || (prev && prev.phase !== 'passed')) {
    return;
  }

  profile.history.push({
    id: crypto.randomUUID(),
    m: moduleIndex,
    questions: repeat
      ? structuredClone(prev.questions)
      : banks[moduleIndex].map(([q, a, b, c, explain, answerNote], i) => ({
          q,
          choices: [a, b, c],
          key: keys[moduleIndex][i],
          explain,
          answerNote,
        })),
    pre: repeat ? prev.post : null,
    post: null,
    answers: [],
    after: [],
    phase: repeat ? 'learn' : 'pre',
    done: 0,
    drafts: {},
    goal: 4 + Math.floor(Math.random() * 3),
  });
}

function answer(attempt, phase, index, choice) {
  if (!attempt || attempt.phase !== phase || !['pre', 'post'].includes(phase)) return;
  if (!Number.isInteger(choice) || choice < 0 || choice >= 3) return;

  const list = phase === 'pre' ? attempt.answers : attempt.after;
  if (index !== list.length) return;
  list.push(choice);

  if (list.length === 10) {
    const score = list.reduce((n, x, i) => n + (x === attempt.questions[i].key ? 1 : 0), 0);
    attempt[phase] = score;
    attempt.phase =
      phase === 'pre' ? 'learn' : passed(attempt.pre, score) ? 'passed' : 'repeat';
  }
}

const database = new Promise((resolve, reject) => {
  const req = indexedDB.open('devquest-llm', 1);
  req.onupgradeneeded = () => req.result.createObjectStore('profiles', { keyPath: 'id' });
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});

async function profile(id, change) {
  const db = await database;
  return new Promise((resolve, reject) => {
    const tx = db.transaction('profiles', change ? 'readwrite' : 'readonly');
    const store = tx.objectStore('profiles');
    const getReq = store.get(id);
    let result;
    getReq.onsuccess = () => {
      result = getReq.result;
      if (change) {
        result = change(result);
        if (result) store.put(result);
      }
    };
    tx.oncomplete = () => resolve(result);
    tx.onabort = () => reject(tx.error);
    tx.onerror = () => reject(tx.error);
  });
}

async function fingerprint(password, salt) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: new TextEncoder().encode(salt),
      iterations: 150000,
      hash: 'SHA-256',
    },
    key,
    256
  );
  return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** One-click Explain + Show answer coach panel */
function coachMarkup(explain, answerNote) {
  return `<div class="coach" data-explain="${escapeAttr(explain)}" data-answer="${escapeAttr(
    answerNote
  )}">
    <div class="coach-actions">
      <button type="button" class="coach-explain">Explain</button>
      <button type="button" class="coach-answer">Show answer</button>
    </div>
    <div class="coach-panel" hidden></div>
  </div>`;
}

function escapeAttr(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/\n/g, '&#10;');
}

function bindCoach(root = document) {
  root.querySelectorAll('.coach').forEach((box) => {
    const panel = box.querySelector('.coach-panel');
    const explain = box.dataset.explain;
    const answer = box.dataset.answer;
    const show = (label, text) => {
      panel.hidden = false;
      panel.innerHTML = `<p class="coach-label">${label}</p><p>${String(text).replace(
        /\n/g,
        '<br>'
      )}</p>`;
    };
    box.querySelector('.coach-explain')?.addEventListener('click', () => show('Explain', explain));
    box.querySelector('.coach-answer')?.addEventListener('click', () => show('Answer', answer));
  });
}
