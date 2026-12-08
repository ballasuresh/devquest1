/** Mission stages, neural-network canvas art, and LLM lab console */

const $ = (id) => document.getElementById(id);

const stages = ['Meet', 'Tokens', 'Name', 'Trace', 'Code', 'Debug', 'Chat'];
const titles = [
  'Meet Lyra',
  'Count the tokens',
  'Name the setting',
  'Read the config log',
  'Set the reply limit',
  'Fix the typo',
  'Track the conversation',
];

let done = 0;
let step = 0;
let litTokens = 2;
let goal = 4;
let drafts = {};

function paint() {
  const canvas = $('sky');
  if (!canvas) return;
  const c = canvas.getContext('2d');
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };

  ['#0b1a24', '#0f2430', '#13303b', '#173a45', '#1b4450'].forEach((col, i) =>
    rect(0, i * 40, 320, 40, col)
  );
  for (let i = 0; i < 50; i++) rect((i * 71) % 320, (i * 43) % 200, 1, 1, '#2f6b74');

  const layers = [
    [40, [50, 90, 130, 170]],
    [120, [40, 75, 110, 145, 180]],
    [200, [55, 95, 135, 175]],
    [280, [70, 110, 150]],
  ];
  c.lineWidth = 1;
  for (let l = 0; l < layers.length - 1; l++) {
    const [x1, ys1] = layers[l];
    const [x2, ys2] = layers[l + 1];
    for (const y1 of ys1) {
      for (const y2 of ys2) {
        c.strokeStyle = 'rgba(94, 234, 212, 0.16)';
        c.beginPath();
        c.moveTo(x1, y1);
        c.lineTo(x2, y2);
        c.stroke();
      }
    }
  }
  layers.forEach(([x, ys], l) => {
    ys.forEach((y, i) => {
      const lit = l === layers.length - 1 ? i < Math.min(litTokens, ys.length) : true;
      c.fillStyle = lit ? (l === layers.length - 1 ? '#fb923c' : '#5eead4') : '#24414a';
      c.beginPath();
      c.arc(x, y, l === layers.length - 1 ? 8 : 6, 0, Math.PI * 2);
      c.fill();
    });
  });
}

paint();

const hints = [
  'A setting is a labeled box. The label (tokens) stays; the number inside can change.',
  'Add one token. Watch the network light up and the stored number change together.',
  'Pick a name that says exactly what the number controls.',
  'The lab keeps the latest setting. Read the config from top to bottom.',
  'Edit only the number after =. Keep print(...) so Lyra can display it.',
  'Names must match exactly — reply and replies are different settings.',
  'Store the starting message count, add two new messages, then print the total.',
];

const explains = [
  'In tokens = 2, the left side is the name (the label). The right side is the value stored in that name.',
  'Start with 2 tokens. Click Add a token so the count becomes 3. Then for the chat: 3 messages + 2 new = 5. Update with messages = messages + 2.',
  'Choose a name that describes the setting. replies = 3 clearly stores “up to three replies.”',
  'Config runs top to bottom. top_k = 2 is replaced by top_k = 5, so print(top_k) shows 5.',
  'Change only the number after = to match the reply limit, then keep print so Lyra can display it.',
  'Line 1 creates replies. Line 2 must use the same spelling — fix reply to replies.',
  'Three lines: messages = start, messages += 2 (or messages = messages + 2), then print(messages).',
];

const answers = [
  'Answer: tokens — that is the name; 2 is the value.',
  'Answer: Add a token to reach 3, predict 5 for the chat, then type messages = messages + 2 (or messages += 2).',
  'Answer: replies = 3',
  'Answer: 5',
  'Answer: replies = GOAL then print(replies) — replace GOAL with the number shown in the briefing.',
  'Answer: Change print(reply) to print(replies) so the names match.',
  'Answer:\nmessages = START\nmessages += 2\nprint(messages)\n(Use the starting count from the briefing.)',
];

const panels = [
  [0, 'Lyra greeting you in the LLM Lab', 'Hi, I’m Lyra, a brand-new language model. I read text as tokens. Will you help me learn?'],
  [1, 'Glowing tokens entering a neural network', 'My prompt has two tokens so far. Add one more and watch my network light up.'],
  [2, 'AI model settings control panel', 'Every setting needs a clear name. Let’s store how many replies I may write.'],
  [3, 'Config log on a luminous screen', 'My config file set top_k twice. Which value will I actually use?'],
  [4, 'Holographic lab console', 'The developer wants to cap my replies. Store the limit and print it.'],
  [4, 'Console showing a misspelled name', 'My console can’t find the name on line two. Something is misspelled.'],
  [5, 'Lyra chatting with a student', 'Two more messages just arrived in the chat. Update the count before I answer.'],
];

function picture(i) {
  const [image, alt, speech] = panels[i];
  return `<figure class="story">
    <img src="assets/scene${image}.jpg" alt="${alt}" loading="lazy">
    <figcaption><strong>LYRA</strong>“${speech}”</figcaption>
  </figure>`;
}

function tokenModel(count) {
  return `<div class="dock" aria-hidden="true">${['Hello', 'world', '!']
    .map((word, n) => `<span class="signal ${n < count ? 'on' : ''}">[${word}]</span>`)
    .join('')}</div>tokens = ${count}`;
}

function updateProgress() {
  $('xp').textContent = `◈ ${done * 30} XP`;
  $('count').textContent = `${done} of 7 stages complete`;
  $('bar').value = done;
  $('start').textContent =
    done === 7 ? 'Review mission' : done ? 'Resume mission' : 'Start mission';

  $('nav').replaceChildren(
    ...stages.map((name, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = `${i < done ? '✓ ' : String(i + 1).padStart(2, '0') + '  '}${name}`;
      b.disabled = i > done;
      b.setAttribute('aria-current', String(i === step));
      b.onclick = () => openStep(i);
      return b;
    })
  );
}

function render() {
  updateProgress();
  if (active.m === 1 && step < 4) {
    counterStage();
    return;
  }

  const texts = [
    'Lyra splits “Hello world” into two tokens and stores the count: tokens = 2. A setting is a name for a value. Which part of tokens = 2 is the name?',
    'The user types “!”. Add one more token and watch the network and the stored number change together.',
    'Lyra may write up to three replies. Choose the line that stores this setting with a clear name.',
    'The config sets top_k twice. print shows whatever is currently stored. What number appears?',
    `The developer wants at most ${goal} replies. Edit the first line to store that number, then run the code to display it.`,
    'The console cannot find the name on line two. Repair it so the screen shows 3.',
    `The chat has ${goal} messages. Two more arrive. Write three lines: store the start in messages, add 2, then print the new total.`,
  ];

  let body = `<small>STAGE ${step + 1} / 07 · ${stages[step].toUpperCase()}</small>
    <h2>${titles[step]}</h2>
    ${picture(step)}
    <p>${texts[step]}</p>`;

  if (step === 3) {
    body += `<pre>top_k = 2
top_k = 5
print(top_k)</pre>`;
  }

  if (step === 1) {
    body += `<div class="model" id="model"></div>
      <button type="button" id="add">Add a token</button>
      <div id="boarding" hidden>
        <p>The chat holds three messages. Two more arrive. Predict the new count.</p>
        <div id="predictions" class="row"></div>
        <div id="update" hidden>
          <label for="increment">Update the message count</label>
          <pre>messages = 3</pre>
          <input id="increment" placeholder="messages = …">
          <button type="button" id="board">Confirm update</button>
        </div>
      </div>`;
  } else if (step < 4) {
    body += `<div class="row" id="choices"></div>`;
  } else {
    body += `<label for="editor">Lyra’s lab console</label>
      <textarea id="editor" spellcheck="false"></textarea>
      <button type="button" id="run">Run code</button>`;
  }

  body += `<div class="feedback" role="status" id="feedback"></div>
    <button type="button" id="next" class="primary hide"></button>
    ${coachMarkup(
      explains[step].replace('GOAL', String(goal)),
      answers[step]
        .replace('GOAL', String(goal))
        .replace('START', String(goal))
    )}`;

  $('work').innerHTML = body;
  bindCoach($('work'));

  const choices = {
    0: ['tokens', '2', '='],
    2: ['replies = 3', 'boxes = 3', 'replies = 0'],
    3: ['2', '5', '7'],
  };

  if (choices[step]) {
    choices[step].forEach((label, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      const correctIndex = step === 3 ? 1 : 0;
      const success = [
        'Exactly. tokens is the name and 2 is its value.',
        '',
        'Correct. replies = 3 stores the reply limit under a clear name.',
        'Yes. The latest assignment wins, so top_k is 5.',
      ];
      b.onclick = () =>
        i === correctIndex ? pass(success[step]) : message(hints[step]);
      $('choices').append(b);
    });
  }

  if (step === 1) {
    litTokens = 2;
    paint();
    $('model').innerHTML = tokenModel(litTokens);
    $('add').onclick = () => {
      litTokens = 3;
      paint();
      $('model').innerHTML = tokenModel(litTokens);
      $('add').disabled = true;
      $('boarding').hidden = false;
    };
    for (const count of [2, 3, 5]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = String(count);
      button.onclick = () => {
        if (count !== 5) {
          message('Start with three, then add two more.');
          return;
        }
        $('predictions').hidden = true;
        $('update').hidden = false;
        message('Use messages = messages + 2 or messages += 2.');
      };
      $('predictions').append(button);
    }
    $('board').onclick = () => {
      if (!/^\s*messages\s*(?:=\s*messages\s*\+|\+=)\s*2\s*$/.test($('increment').value)) {
        message('Add two to the current value of messages.');
        return;
      }
      $('model').textContent = '💬 💬 💬 + 💬 💬  ·  messages = 5';
      $('board').disabled = true;
      $('increment').disabled = true;
      pass('All five messages are in the chat history. The update used the previous count.');
    };
  }

  if (step >= 4) adaptiveTask();
}

function openStep(i) {
  if (active?.phase !== 'learn' || i > active.done) return;
  step = i;
  render();
  $('work').focus();
  $('work').scrollIntoView({ block: 'start' });
}

function message(text) {
  $('feedback').textContent = text;
}

async function pass(text) {
  const index = step;
  await mutate((a) => {
    if (a.phase === 'learn' && a.done === index) {
      a.done++;
      if (a.done === 7) a.phase = 'post';
    }
  });
  if (!active) return;
  done = active.done;
  message(text);
  updateProgress();
  const next = $('next');
  next.classList.remove('hide');
  next.textContent = index === 6 ? 'Take reassessment' : `Continue to ${stages[index + 1]}`;
  next.onclick = () => (index === 6 ? route() : openStep(index + 1));
}

function run() {
  $('next').classList.add('hide');
  const reserved = new Set(
    'False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(
      ' '
    )
  );
  const vars = Object.create(null);
  const out = [];
  const history = [];

  const value = (token) => {
    if (/^\d+$/.test(token)) {
      if (/^0\d*[1-9]/.test(token)) throw Error('Remove the leading zero from the number.');
      return Number(token);
    }
    if (Object.hasOwn(vars, token)) return vars[token];
    throw Error(`The lab cannot find “${token}”. Check the spelling of the name you assigned.`);
  };

  try {
    for (const line of $('editor').value.split('\n')) {
      const source = line.split('#')[0].trim();
      if (!source) continue;

      let match = source.match(/^print\(\s*(\w+)\s*\)$/);
      if (match) {
        out.push([match[1], value(match[1])]);
        continue;
      }

      const increment = source.match(/^([a-zA-Z_]\w*)\s*\+=\s*(\w+)$/);
      const assignment = increment
        ? `${increment[1]} = ${increment[1]} + ${increment[2]}`
        : source;

      match = assignment.match(/^([a-zA-Z_]\w*)\s*=\s*(\w+)(?:\s*\+\s*(\w+))?$/);
      if (!match) {
        throw Error('Try name = number, name = name + 2, or print(name) in this practice console.');
      }
      if (reserved.has(match[1])) {
        throw Error(`${match[1]} is reserved in the lab console. Choose a different setting name.`);
      }
      vars[match[1]] = value(match[2]) + (match[3] ? value(match[3]) : 0);
      history.push([match[1], vars[match[1]], match[2], match[3]]);
    }

    const last = out.at(-1);
    const task = currentTask;
    let ok = last?.[0] === task.name && last[1] === task.total;
    if (task.add) {
      ok =
        ok &&
        history.some((h) => h[0] === task.name && h[1] === task.base) &&
        history.some(
          (h) => h[0] === task.name && h[2] === task.name && h[3] === String(task.add)
        );
    }
    if (!ok) {
      message(
        `Screen output: ${out.map((v) => v[1]).join(', ') || '(empty)'}. ${task.help}`
      );
      return;
    }
    if (task.question) {
      $('application').hidden = false;
      message('Your code works. Answer Lyra’s follow-up to finish.');
      return;
    }
    pass(`Correct. Lyra’s screen shows ${task.total}.`);
  } catch (error) {
    message(error.message);
  }
}

function frame(speech) {
  const titlesM2 = ['Meet the token meter', 'Stream the reply', 'Zero the meter', 'Read the usage log'];
  const images = [5, 1, 2, 3];
  const alts = [
    'Token usage meter in the lab',
    'Tokens streaming through the network',
    'Resetting the token meter',
    'Usage log on glass display',
  ];
  const m2Explain = [
    'A meter remembers a running total — the sum of tokens used so far, not only the last message.',
    'You already have 2 tokens on screen. Stream three more so the total becomes 5.',
    'A brand-new chat starts empty. Assign used = 0. used += 0 needs a value that already exists.',
    'Start at 4, then add 2: 4 + 2 = 6. print(used) shows the latest stored value.',
  ];
  const m2Answer = [
    'Answer: The running total',
    'Answer: Stream three tokens (2 + 3 = 5)',
    'Answer: used = 0',
    'Answer: 6',
  ];

  $('work').innerHTML = `<small>STAGE ${step + 1} / 07 · ${stages[step]}</small>
    <h2>${titlesM2[step]}</h2>
    <figure class="story">
      <img src="assets/scene${images[step]}.jpg" alt="${alts[step]}" loading="lazy">
      <figcaption><strong>LYRA</strong>${speech}</figcaption>
    </figure>
    <div id="activity"></div>
    <div class="feedback" role="status" id="feedback"></div>
    <button type="button" class="primary hide" id="next"></button>
    ${coachMarkup(m2Explain[step], m2Answer[step])}`;
  bindCoach($('work'));
}

function counterStage() {
  frame(
    [
      'Every message in a chat adds tokens to the context. Which number should our meter remember?',
      'Two tokens of my reply have streamed in. Stream three more.',
      'A brand-new chat has used zero tokens. Choose the starting instruction.',
      'The prompt used 4 tokens and the reply used 2 more. What will the usage log display?',
    ][step]
  );

  if (step === 3) {
    $('activity').innerHTML = `<pre>used = 4
used += 2
print(used)</pre>`;
  }
  if (step === 1) {
    $('activity').innerHTML = `<p id="boxes">[The] [sky] · 2 tokens</p>`;
  }

  const opts = [
    ['The running total', 'Only the last message'],
    ['Stream three tokens'],
    ['used += 0', 'used = 0'],
    ['4', '2', '6'],
  ][step];

  opts.forEach((label, i) => {
    $('activity').append(
      btn(label, () => {
        if (i !== [0, 0, 1, 2][step]) {
          return message('Start from the tokens already used, then add the new ones.');
        }
        if (step === 1) $('boxes').textContent = '[The] [sky] [is] [blue] [.] · 5 tokens';
        pass('Correct. The token meter now matches the conversation.');
      })
    );
  });
}

function adaptiveTask() {
  const level = band(active.pre);
  const m = active.m;
  const k = step - 4;
  const advanced = level === 'High';
  const guided = level === 'Low';

  const name = (
    m
      ? advanced
        ? ['spent', 'requests', 'credits']
        : ['used', 'calls', 'cost']
      : advanced
        ? ['max_tokens', 'retries', 'turns']
        : ['replies', 'top_k', 'messages']
  )[k];

  const base = k === 1 ? 3 : goal;
  const add = m ? (k === 2 ? 3 : 2) : k === 2 ? 2 : 0;
  const total = base + add;
  const first = `${name} = ${base}`;
  const update = `${name} += ${add}`;
  const printLine = `print(${name})`;
  const lines = add ? [first, update, printLine] : [first, printLine];

  const scenario = (
    m
      ? ['Log the prompt tokens', 'Repair the API call log', 'Bill the last batch']
      : ['Set the reply limit', 'Repair the sampling setting', 'Track the conversation']
  )[k];

  const briefing = `Start with ${base} ${name}. ${
    add ? `Add ${add} to the stored count. ` : ''
  }Display the value of ${name}.`;

  const help = `Use the same name, ${name}, wherever you store, update, or display the count.`;
  const question = guided
    ? null
    : advanced
      ? 'Which explanation fits your result?'
      : `If ${name} goes up by one more, what would the new value be?`;

  currentTask = { name, base, add, total, help, question };

  const caption = advanced
    ? 'You’re on the advanced track. Write the whole program yourself.'
    : m
      ? 'The billing dashboard needs an accurate token count.'
      : 'The developer is waiting for my settings.';

  $('work').innerHTML = `<small>${stages[step].toUpperCase()} · ${pathName[level].toUpperCase()}</small>
    <h2>${scenario}</h2>
    <figure class="story">
      <img src="assets/scene${k === 2 ? 5 : 4}.jpg" alt="Lyra guiding a coding challenge" loading="lazy">
      <figcaption><strong>LYRA</strong>${caption}</figcaption>
    </figure>
    <p>${briefing}</p>
    <div id="scaffold"></div>
    <label for="editor">Lyra’s lab console</label>
    <textarea id="editor" spellcheck="false"></textarea>
    <button type="button" id="run">Run code</button>
    <div id="application" hidden></div>
    <p id="feedback" role="status"></p>
    <button type="button" id="next" class="primary hide"></button>`;

  let starter =
    k === 1
      ? lines.join('\n').replace(printLine, `print(${name}s)`)
      : advanced
        ? ''
        : guided
          ? '# Build the instructions below'
          : `${first}\n# Finish the instructions`;

  const editor = $('editor');
  editor.value = drafts[step] ?? starter;
  editor.oninput = () => {
    const i = step;
    const v = editor.value;
    mutate((a) => {
      if (a.phase === 'learn' && a.done >= i) a.drafts[i] = v;
    });
    $('application').hidden = true;
    $('next').classList.add('hide');
    message('');
  };

  if (guided) {
    const box = $('scaffold');
    box.innerHTML = `<p>Worked example</p>
      <pre>bots = 2
${add ? 'bots += 1\n' : ''}print(bots)  # shows ${add ? 3 : 2}</pre>
      <p>Build your solution one instruction at a time.</p>
      ${coachMarkup(
        `Match each choice to ${name}. The worked example uses bots — your program must use ${name}.`,
        add
          ? `Answer:\n${first}\n${update}\n${printLine}`
          : `Answer:\n${first}\n${printLine}`
      )}`;
    bindCoach(box);
    let part = 0;
    const prompt = document.createElement('p');
    const choices = document.createElement('div');
    box.append(prompt, choices);

    const guide = () => {
      choices.replaceChildren();
      if (part === lines.length) {
        prompt.textContent = 'Your program is ready. Run it to check the screen.';
        return;
      }
      const line = lines[part];
      prompt.textContent = [
        'Choose the starting count.',
        add ? 'Choose the update.' : 'Choose the display instruction.',
        'Choose the display instruction.',
      ][part];
      for (const option of part % 2 ? [line, 'print(bots)'] : ['bots = 0', line]) {
        choices.append(
          btn(option, () => {
            if (option !== line) {
              message(`This instruction uses bots. Lyra is tracking ${name}. Try the matching name.`);
              return;
            }
            part++;
            editor.value = lines.slice(0, part).join('\n');
            editor.oninput();
            message(
              `Correct. ${
                part === 1
                  ? 'The starting count is stored.'
                  : part === lines.length
                    ? 'The display reads the stored value.'
                    : 'The count includes the new arrivals.'
              }`
            );
            guide();
          })
        );
      }
    };
    guide();
  } else if (!advanced) {
    $('scaffold').innerHTML = coachMarkup(
      `${help} ${add ? 'Use += to add the incoming batch.' : 'Use print to display the stored value.'}`,
      add
        ? `Answer:\n${first}\n${update}\n${printLine}`
        : `Answer:\n${first}\n${printLine}`
    );
    bindCoach($('scaffold'));
  } else {
    $('scaffold').innerHTML = coachMarkup(
      `Write the full program yourself. Start with ${name} = ${base}${
        add ? `, add ${add} with +=` : ''
      }, then print(${name}).`,
      add
        ? `Answer:\n${first}\n${update}\n${printLine}`
        : `Answer:\n${first}\n${printLine}`
    );
    bindCoach($('scaffold'));
  }

  if (question) {
    const app = $('application');
    const correct = advanced
      ? add
        ? 'The update adds arrivals to the stored count.'
        : 'The display reads the current value of the named setting.'
      : String(total + 1);
    const followExplain = advanced
      ? 'Think about what your program did: store a starting value, maybe add, then print the current value.'
      : `${name} is currently ${total}. One more makes ${total + 1}.`;
    const followAnswer = `Answer: ${correct}`;
    app.innerHTML = `<p>${question}</p>
      ${coachMarkup(followExplain, followAnswer)}`;
    bindCoach(app);
    for (const option of [
      advanced ? 'Printing automatically adds one.' : String(total),
      correct,
      advanced ? 'The name stores the instruction itself.' : String(total + 2),
    ]) {
      app.append(
        btn(option, () =>
          option === correct
            ? pass('Correct. You applied the rule to Lyra’s task.')
            : message('Trace the stored value before and after the update. Try again.')
        )
      );
    }
  }

  $('run').onclick = run;
}
