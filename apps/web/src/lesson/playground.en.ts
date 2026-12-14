import { limits } from '../runtime/protocol'
import type { PlaygroundGuide } from './playground'

const at = (line: number | undefined) => (line ? `line ${line}` : 'the line with the error')

export const playgroundEn: PlaygroundGuide = {
  slug: 'playground',
  locale: 'en',
  title: 'What if you call the name twice?',
  summary:
    'Really run four lines of code and see that calling a name keeps its value in the output. A five-minute lesson in JavaScript, TypeScript or Python.',
  goal: 'Explain what gets printed from the order of the lines that read and change a value',
  known: [
    'Putting a name in a variable shows it on the tag',
    'Putting in another one replaces what was there',
    'A program runs from the top line down',
  ],
  unknown: ['Conditions (if)', 'Writing your own functions', 'Loops'],
  names: { first: 'Mochi', second: 'Kinako', goal: 'Tama' },
  intro:
    'Each time you call the cat, a line shows its name at that moment. If you rename the cat later, will the first line change?',
  steps: [
    'Predict what will appear, then press Run. The example prints Mochi and then Kinako.',
    'Now call the cat Mochi first and Tama second. Which line would you edit?',
    'Try adding one more copy of the last line. How many lines appear now?',
  ],
  calls: {
    js: '`console.log(catName);` is the line that calls the cat. It writes what `catName` holds right then as one line of output.',
    ts: '`console.log(catName);` calls the cat, written as in JavaScript. Types such as `: string` are removed before running, so type mistakes are not reported.',
    python:
      '`print(cat_name)` is the line that calls the cat. It writes what `cat_name` holds right then as one line of output. Indent with spaces.',
  },
  editor: (language) => `Code (${language})`,
  run: 'Run',
  stop: 'Stop',
  restore: 'Restore the example',
  phase: {
    loading: 'Getting ready…',
    loadingPython:
      'Getting Python ready… The first time, it loads a large file (about 12 MB), so it takes a moment.',
    running: 'Running…',
  },
  notRun: 'Not run yet. Predict the output, then press Run.',
  stale: 'You changed the code but have not run it yet. The output is from the last run.',
  output: 'Output',
  outputLabel: 'Program output',
  noOutput: '(nothing was printed)',
  earlier: 'Output of the last run that worked',
  tagLabel: (name) =>
    name === undefined
      ? 'A cat whose tag says “?”'
      : `A cat wearing the last name called, “${name}”`,
  ok: {
    match: 'You did it! The first line still says Mochi. Only the second one changed to Tama.',
    empty: 'It ran to the end, but nothing was printed.',
    firstChanged: 'It ran to the end, but the first line no longer says Mochi.',
    different: 'It ran to the end. The output is not the two lines Mochi and Tama yet.',
  },
  free: 'It ran to the end! Count how many lines were printed.',
  hints: {
    empty:
      'Saving a name alone doesn’t display it. Find the line in the example that calls the cat.',
    firstChanged: 'Did you change the name before the first call?',
    different:
      'When the cat is called the second time, which name is in the variable? Which line sets it?',
  },
  error: (line) =>
    line ? `It stopped with an error on line ${line}.` : 'It stopped with an error.',
  errorHints: {
    name: (line) =>
      `Was the name used on ${at(line)} made on a line above it? Match capitals and _ exactly.`,
    syntax: (line) => `Around ${at(line)}, check that every bracket and quote is closed.`,
    indent: (line) =>
      `Python uses the spaces at the start of a line to group lines. Line up the start of ${at(line)} with the line before.`,
    type: (line) => `On ${at(line)}, is the value asked to do something it cannot do?`,
    zero: (line) => `${at(line)} divides by zero. Try another number.`,
    input: () => 'This page cannot take typed input. Put the values you need in the code.',
    memory: () => 'It tried to make data that is too large. Try something smaller.',
    recursion: () => 'Calls went too deep. Check that there is a way for them to end.',
    other: (line) => `Read the last line of the error, then check ${at(line)}.`,
  },
  errorKinds: {
    name: 'name not found',
    syntax: 'syntax',
    indent: 'indentation',
    type: 'wrong kind of value',
    zero: 'division by zero',
    input: 'waited for input',
    memory: 'out of memory',
    recursion: 'calls too deep',
    other: 'other',
  },
  stopped: 'Stopped. Only the output up to that point is shown.',
  timeout: (seconds) =>
    `It did not finish within ${seconds} seconds, so it was stopped. Is there a loop that never ends?`,
  outputLimit: (chars) =>
    `The output went over ${chars} characters, so it was stopped. Try printing less.`,
  unavailable: 'Could not get ready to run. Check your connection, then press Run again.',
  invalid: {
    tooLong: (chars) => `The code is too long. Keep it within ${chars} characters.`,
    control: () => 'There is an invisible special character. Restore the example and try again.',
  },
  success:
    'A name you already called stays in the output even after you rename the cat, because each call reads the value at that moment.',
  limits: {
    title: 'What runs here and what does not',
    items: [
      'Code runs only inside this browser, fresh every time. Variables from one run are gone in the next.',
      'It cannot reach the internet, files or what this page saves. It cannot take typed input either (such as input()).',
      `A run is stopped after ${limits.runMs / 1000} seconds, or once the output passes ${limits.outputChars} characters. Memory is limited too.`,
      'JavaScript runs mostly from top to bottom. Promise callbacks run at the end, but setTimeout and page elements (the DOM) are not available.',
      'TypeScript runs with its types removed, so type mistakes are not reported.',
      'Python has part of its standard library and no extra packages.',
    ],
  },
  sample: 'Example code',
  observed: {
    notRun: 'Not run yet',
    ok: {
      match: 'Ran to the end and printed exactly the two goal lines',
      empty: 'Ran to the end but printed nothing',
      firstChanged: 'Ran to the end, but the first line printed differs from the goal',
      different: 'Ran to the end, but the output differs from the two goal lines',
    },
    error: (kind, line) => `Stopped with an error (kind: ${kind}${line ? `, line ${line}` : ''})`,
    timeout: 'Stopped because time ran out',
    outputLimit: 'Stopped because it printed too much',
    stopped: 'I stopped it partway',
    unavailable: 'The runner could not get ready',
    invalid: 'The code could not be run as it was',
    stale: 'I have changed the code since and not run it yet.',
  },
  back: 'Back to the course',
  asks: [
    {
      id: 'when',
      label: 'Ask me when the value was read',
      request:
        'The first name changed too. Without giving the answer, ask me one question at a time to find out at which moment the value was read.',
    },
  ],
}
