/** Auth, dashboard, quiz UI, and hash routing */

let student;
let active;
let currentTask;

const layout = document.querySelector('.layout');
const hero = document.querySelector('.hero');
const screen = $('student');

const session = () => sessionStorage.getItem('rover-profile');

const action = (a) =>
  ({
    pre: 'Continue diagnostic',
    learn: 'Continue module',
    post: 'Take reassessment',
    repeat: 'Repeat module',
    passed: a?.m === modules.length - 1 ? 'View course completion' : 'Start next module',
  })[a?.phase] || 'Start diagnostic';

function btn(label, fn, primary = false) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  if (primary) b.className = 'primary';
  b.onclick = fn;
  return b;
}

async function refresh() {
  const id = session();
  student = id ? await profile(id) : null;
  active = student && latest(student);
}

async function mutate(fn) {
  const id = session();
  const token = active?.id;
  if (!id) return;
  student = await profile(id, (p) => {
    const a = p && latest(p);
    if (a && a.id === token) fn(a);
    return p;
  });
  active = student && latest(student);
}

function pane(learn = false) {
  layout.hidden = hero.hidden = !learn;
  screen.hidden = learn;
  $('account').hidden = !student;
  $('xp').hidden = !learn;
}

function go(hash) {
  if (location.hash === `#${hash}`) route();
  else location.hash = hash;
}

function auth(login = false) {
  pane();
  screen.className = '';
  screen.innerHTML = `<div class="auth-shell">
      <div class="auth-copy">
        <small>DEVQUEST AI · LLM LAB</small>
        <h1>${login ? 'Welcome back' : 'Join Lyra in the LLM Lab'}</h1>
        <p>Create a student profile on this browser. Quiz answers and mission progress stay on this device — no cloud account needed.</p>
        <form>
          <label>Student name<input required maxlength="40" autocomplete="username" id="handle"></label>
          <label>Passphrase (8 or more characters)<input required minlength="8" type="password" autocomplete="${
            login ? 'current-password' : 'new-password'
          }" id="pw"></label>
          <button class="primary" type="submit">${login ? 'Sign in' : 'Register'}</button>
        </form>
        <p role="status" id="notice"></p>
        <div id="auth-switch"></div>
      </div>
      <div class="auth-visual">
        <img src="assets/scene0.jpg" alt="Lyra in the LLM Lab">
        <span>Lyra · LLM Lab</span>
      </div>
    </div>`;

  $('auth-switch').append(
    btn(login ? 'Create a profile' : 'Already registered? Sign in', () => auth(!login))
  );

  screen.querySelector('form').onsubmit = async (e) => {
    e.preventDefault();
    const name = $('handle').value.trim();
    const id = name.toLowerCase();
    const password = $('pw').value;
    if (!id) return;

    let p = await profile(id);
    if (login) {
      if (!p || (await fingerprint(password, p.salt)) !== p.hash) {
        $('notice').textContent = 'Check your student name and passphrase.';
        return;
      }
    } else {
      const salt = crypto.randomUUID();
      const hash = await fingerprint(password, salt);
      p = await profile(id, (existing) => existing || { id, name, salt, hash, history: [] });
      if (p.salt !== salt) {
        $('notice').textContent = 'That student name already exists. Sign in or choose another.';
        return;
      }
    }
    sessionStorage.setItem('rover-profile', id);
    await refresh();
    if (!active) await startModule(0);
    else if (active.phase === 'repeat') await startModule(active.m, true);
    else if (active.phase === 'passed') {
      if (active.m === modules.length - 1) go('complete');
      else await startModule(active.m + 1);
    } else go(`module/${active.m + 1}`);
  };
}

function historyView() {
  let html = '<h2>Student marks</h2>';
  if (!student.history.length) {
    return `${html}<p>Your first diagnostic score will appear here.</p>`;
  }

  return (
    html +
    student.history
      .map((a, i) => {
        const attemptNo = student.history.slice(0, i + 1).filter((b) => b.m === a.m).length;
        const score = (x) => (x === null ? 'Pending' : `${x}/10 · ${band(x)}`);
        return `<section class="record">
          <small>${modules[a.m]} · Attempt ${attemptNo}</small>
          <div class="scores">
            <div>Before <b>${score(a.pre)}</b><progress max="10" value="${a.pre ?? 0}"></progress></div>
            <div>After <b>${score(a.post)}</b>${
              a.post === null ? '' : `<progress max="10" value="${a.post}"></progress>`
            }</div>
          </div>
          <p>Change: ${
            a.post === null ? 'Pending' : `${a.post > a.pre ? '+' : ''}${a.post - a.pre} marks`
          } · Path: ${a.pre === null ? 'Pending' : pathName[band(a.pre)]}</p>
          <strong>${
            {
              pre: 'Diagnostic in progress',
              learn: 'Learning in progress',
              post: 'Reassessment pending',
              repeat: 'Repeat module',
              passed: 'Module passed',
            }[a.phase]
          }</strong>
        </section>`;
      })
      .join('')
  );
}

async function startModule(m, repeat = false) {
  const id = session();
  const token = active?.id;
  student = await profile(id, (p) => {
    if (p && latest(p)?.id === token) begin(p, m, repeat);
    return p;
  });
  active = latest(student);
  go(`module/${active.m + 1}`);
}

function nextAction() {
  if (!active) return startModule(0);
  if (active.phase === 'repeat') return startModule(active.m, true);
  if (active.phase === 'passed') {
    return active.m === modules.length - 1 ? go('complete') : startModule(active.m + 1);
  }
  go(`module/${active.m + 1}`);
}

function dashboard() {
  pane();
  screen.className = '';
  screen.innerHTML = `<small>STUDENT DASHBOARD</small>
    <div class="dashboard-hero">
      <div>
        <h1>Your learning trail</h1>
        <p id="greeting"></p>
      </div>
      <div class="blurb">
        <img src="assets/scene5.jpg" alt="Lyra chatting in the lab" loading="lazy">
        <small>LIVE LAB</small>
        <h3>Train with Lyra</h3>
        <p>Prompts, tokens, temperature and context — hands-on in the LLM Lab.</p>
      </div>
    </div>
    <div class="modulegrid"></div>
    ${historyView()}`;

  $('greeting').textContent = `Welcome, ${student.name}. Help Lyra learn how language models work.`;

  modules.forEach((name, i) => {
    const card = document.createElement('section');
    card.className = 'record';
    const completed = student.history.some((a) => a.m === i && a.phase === 'passed');
    const available = i === 0 || student.history.some((a) => a.m === i - 1 && a.phase === 'passed');
    const blurb = [
      'Prompts, tokens, temperature and context windows — tuned as live model settings.',
      'Track token usage and API costs with running totals.',
    ][i];

    card.innerHTML = `<small>MODULE 0${i + 1}</small><h3>${name}</h3><p>${blurb}</p>`;

    if (completed) {
      card.append(document.createTextNode(''));
      const badge = document.createElement('span');
      badge.className = 'badge';
      badge.textContent = '✓ Complete';
      card.append(badge);
      if (i === modules.length - 1) {
        card.append(btn('View course completion', () => go('complete')));
      }
    } else if (available) {
      card.append(
        btn(
          active?.m === i ? action(active) : active ? 'Start next module' : 'Start diagnostic',
          nextAction,
          true
        )
      );
    } else {
      card.append(document.createTextNode('Locked · Finish Prompt Basics first'));
    }

    screen.querySelector('.modulegrid').append(card);
  });
}

let typeGen = 0;

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function typeText(el, text, ms, gen, pause) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.classList.add('typing');
  return new Promise((resolve) => {
    if (reduce || gen !== typeGen) {
      if (gen === typeGen) el.textContent = text;
      el.classList.remove('typing');
      resolve();
      return;
    }
    let i = 0;
    const step = () => {
      if (gen !== typeGen) {
        el.classList.remove('typing');
        resolve();
        return;
      }
      i += 1;
      el.textContent = text.slice(0, i);
      if (i < text.length) setTimeout(step, ms);
      else {
        el.classList.remove('typing');
        resolve();
      }
    };
    el.textContent = '';
    setTimeout(step, pause);
  });
}

const briefVersion = 2;

const briefs = [
  [
    {
      title: 'What an LLM does',
      body: 'A large language model is trained on huge amounts of text. You send a message. It predicts a useful reply, one piece at a time. It is not opening a fixed answer key.',
      example: 'You ask “What is a token?” The model writes an explanation. That sentence was generated for you. It was not copied from one stored page.',
      remember: 'The model writes a reply. It does not look up one saved answer.',
    },
    {
      title: 'Tokens',
      body: 'Before reading, the model cuts text into tokens. A token is usually a word or part of a word. The model counts tokens, not whole sentences.',
      example: '“Hello world” becomes two tokens: Hello · world. A longer prompt costs more tokens.',
      remember: 'More text means more tokens.',
    },
    {
      title: 'Prompts',
      body: 'The prompt is the instruction you send. The model only knows that message and what is already in the chat. A precise prompt gets a precise reply.',
      example: '“Tell me about AI” is vague. “Explain tokens in two sentences for a beginner” names the topic, the length, and the reader.',
      remember: 'The prompt is the job you give the model.',
    },
    {
      title: 'Temperature and context',
      body: 'Temperature controls how bold the wording is. Low temperature stays with the most likely reply. High temperature tries more unusual wording. The context window is how much text the model can consider at once: your prompt plus earlier messages.',
      example: 'Temperature 0.2 keeps a steady definition. Temperature 1.0 may phrase the same idea in a more surprising way. A very long chat can fill the window, and the oldest lines drop out of view.',
      remember: 'Temperature changes style. The context window limits memory.',
    },
  ],
  [
    {
      title: 'Every message spends tokens',
      body: 'A chat is not free for the model. Your prompt uses tokens. The reply uses more. Both counts belong in the same conversation.',
      example: 'A 30-token prompt and a 70-token reply cost 100 tokens together.',
      remember: 'Count the prompt and the reply.',
    },
    {
      title: 'Keep a running total',
      body: 'A counter remembers tokens already used. The next message starts from that number. It goes back to zero only when a new chat starts.',
      example: 'After the first reply, used is 100. The next prompt adds to 100. It does not start over.',
      remember: 'Start from the current total.',
    },
    {
      title: 'Add the new tokens',
      body: 'When another message arrives, add its tokens to the stored total. Replacing the total would forget everything that came before.',
      example: 'used = 100, then used += 50, leaves used at 150. used = 50 would throw away the first 100.',
      remember: 'Add to the total. Do not replace it.',
    },
    {
      title: 'Stop before the limit',
      body: 'The context limit is the most text the model can hold. If the running total plus the next reply goes past that limit, the message does not fit. The limit does not grow by itself.',
      example: 'Limit 4000. Already used 3900. A 200-token reply needs 4100, so it goes over.',
      remember: 'Check the total before you send more.',
    },
  ],
];

function briefStep() {
  const steps = briefs[active.m];
  const n = active.briefVer === briefVersion ? active.brief || 0 : 0;
  const step = steps[n];
  pane();
  screen.className = 'lesson';
  screen.innerHTML = `<small>${modules[active.m]} · LESSON ${n + 1} OF ${steps.length}</small>
    <p class="lesson-progress" aria-hidden="true">${steps
      .map((_, i) => `<span class="${i === n ? 'now' : i < n ? 'done' : ''}"></span>`)
      .join('')}</p>
    <h2></h2>
    <p class="read"></p>
    <p class="lesson-example"></p>
    <p class="lesson-remember"></p>`;
  screen.querySelector('h2').textContent = step.title;
  screen.querySelector('.read').textContent = step.body;
  screen.querySelector('.lesson-example').textContent = step.example;
  screen.querySelector('.lesson-remember').textContent = step.remember;
  screen.append(
    btn(n === steps.length - 1 ? 'Start questions' : 'Next', async () => {
      await mutate((a) => {
        a.briefVer = briefVersion;
        a.brief = n + 1;
      });
      route();
    }, true)
  );
}

async function quiz() {
  pane();
  screen.className = 'quiz';
  const { phase, questions } = active;
  const answers = phase === 'pre' ? active.answers : active.after;
  const index = answers.length;
  const lessonDone =
    active.briefVer === briefVersion && (active.brief || 0) >= briefs[active.m].length;
  if (index === 0 && !lessonDone) {
    briefStep();
    return;
  }
  const item = questions[index];
  const gen = ++typeGen;

  const bankRow = banks[active.m][index];
  const explain = item.explain || bankRow[4];
  const answerNote =
    item.answerNote || bankRow[5] || `Answer: ${item.choices[item.key]}`;

  screen.innerHTML = `<small>${modules[active.m]} · ${
    phase === 'pre' ? 'DIAGNOSTIC' : 'REASSESSMENT'
  }</small>
    <h2>Question ${index + 1} of 10</h2>
    <progress max="10" value="${index}"></progress>
    <h3></h3>
    <div class="answers" hidden></div>
    ${coachMarkup(explain, answerNote)}
    <p class="quiz-note">The question types in first. Choices appear one by one after it. Explain and Show answer are ready any time.</p>`;

  bindCoach(screen);
  const heading = screen.querySelector('h3');
  const box = screen.querySelector('.answers');
  await typeText(heading, item.q, 26, gen, 280);
  if (gen !== typeGen || !box.isConnected) return;

  box.hidden = false;
  for (let i = 0; i < item.choices.length; i++) {
    if (gen !== typeGen || !box.isConnected) return;
    const choice = item.choices[i];
    const button = btn('', async () => {
      await mutate((a) => answer(a, phase, index, i));
      if (phase !== active.phase) go('dashboard');
      else route();
    });
    button.classList.add('arrive');
    box.append(button);
    await typeText(button, choice, 16, gen, i === 0 ? 160 : 40);
    if (gen !== typeGen) return;
    await wait(70);
  }
}

async function route() {
  await refresh();
  if (!student) {
    auth();
    return;
  }

  const dest = location.hash.slice(1);

  if (dest === 'complete' && active?.phase === 'passed' && active.m === modules.length - 1) {
    pane();
    screen.className = '';
    screen.innerHTML = `<small>COURSE COMPLETE</small>
      <h1>Lyra is ready to chat.</h1>
      <p>You finished both LLM Lab modules. You know how prompts, tokens and context limits work.</p>
      ${historyView()}`;
    return;
  }

  if (
    !active ||
    dest !== `module/${active.m + 1}` ||
    ['repeat', 'passed'].includes(active.phase)
  ) {
    dashboard();
    return;
  }

  if (active.phase !== 'learn') {
    quiz();
    return;
  }

  pane(true);
  done = active.done;
  step = done;
  goal = active.goal;
  drafts = active.drafts;

  $('mission-tag').textContent = `MODULE 0${active.m + 1} · ${modules[active.m].toUpperCase()}`;
  $('mission-title').textContent = active.m ? 'Token Budget' : 'Token Detective';
  $('mission-blurb').textContent = active.m
    ? 'Every chat costs tokens. Help Lyra track usage and stay inside her context window.'
    : 'Lyra the chatbot is learning to talk. Help her store tokens, limits and model settings so she can answer her first prompt.';

  render();
  $('start').onclick = () => openStep(active.done);
}

$('dash').onclick = () => go('dashboard');
$('signout').onclick = () => {
  sessionStorage.removeItem('rover-profile');
  student = active = null;
  go('dashboard');
};

window.addEventListener('hashchange', route);
route();
