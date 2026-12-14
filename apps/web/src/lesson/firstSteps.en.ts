import type { FirstSteps } from './firstSteps'

export const firstStepsEn: FirstSteps = {
  slug: 'first-steps',
  locale: 'en',
  title: 'First steps: pet the cat',
  summary:
    'Before writing code, pet a cat to see how a button, a chosen behavior and a result connect. Takes three minutes.',
  goal: 'The same button gives a different result when the behavior you set changes',
  unknown: ['How to write code', 'Variables'],
  pet: 'Pet',
  chooseLegend: 'Choose what happens when you pet',
  reactions: {
    happy: { label: 'Be happy', result: 'narrowed its eyes happily' },
    jump: { label: 'Jump', result: 'jumped up' },
    surprise: { label: 'Be surprised', result: 'went wide-eyed in surprise' },
  },
  scene: {
    idle: 'A cat whose tag says “?” waits to be petted.',
    after: (result) => `A cat whose tag says “?” ${result}.`,
  },
  stages: {
    start: {
      title: 'Pet the cat',
      say: 'Press the “Pet” button. No code yet.',
    },
    first: {
      title: 'It is happy! Your first step worked',
      say: 'You pressed a button (the input), the behavior set for it ran (be happy), and the cat was happy (the result). Next, choose for yourself what petting does.',
    },
    pending: {
      title: 'Behavior chosen, not tried yet',
      say: 'The behavior you chose happens the next time you pet. Press the same “Pet” button to check.',
    },
    changed: {
      title: 'Same button, different result',
      say: 'The button is still “Pet”. Only the behavior set for it changed. That is what a program does: it decides in advance what to do when something happens.',
    },
  },
  checklist: ['Pet the cat', 'Choose a different behavior', 'Pet again with the same button'],
  trace: {
    title: 'What just happened?',
    input: 'Input',
    rule: 'Behavior set',
    result: 'Result',
    times: (count) => `Pressed “Pet” (time ${count})`,
    nextTime: 'Next time you pet',
    notTried: 'not tried yet',
    before: 'Before',
  },
  next: {
    title: 'Next, think about the order of care',
    body: 'Put on the name tag, then take a photo? Or the other way round? Reorder the steps and see whether the order changes the result. Still no code to write.',
    label: 'Go to “Swap the order”',
  },
  shortcut: { lead: 'Want to read some code?', label: 'Skip to Topic 2: Rename with a variable' },
  ai: {
    label: 'Help me with what I missed',
    request:
      'I have just started programming. I have a question about how a button, a behavior set for it and the result relate in this lesson. First ask me one question to find where I am stuck, then explain briefly.',
  },
}
