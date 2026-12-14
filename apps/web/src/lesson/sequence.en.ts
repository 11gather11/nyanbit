import type { SequenceGuide } from './sequence'

export const sequenceEn: SequenceGuide = {
  slug: 'sequence',
  locale: 'en',
  title: 'What if you swap the order?',
  summary:
    'Put on the name tag, take a photo. Which comes first changes the photo. A three-minute lesson with no code.',
  goal: 'The same steps can give a different result when you change their order',
  known: ['Pressing a button makes something you decided happen'],
  unknown: ['How to write code', 'Variables', 'Conditions (if)', 'Loops'],
  catName: 'Kinako',
  intro:
    'Let’s take a photo of Kinako. Put the steps in an order that gets the name tag into the photo, then run them from the top.',
  actions: {
    tag: { label: 'Put on the tag', result: () => 'The cat now wears a “Kinako” tag' },
    photo: {
      label: 'Take a photo',
      result: (after) =>
        after.photo?.tagged ? 'The photo shows the cat with its tag' : 'The photo shows a “?” tag',
    },
  },
  listLegend: 'Steps (run from the top)',
  move: {
    up: (label) => `Move “${label}” up`,
    down: (label) => `Move “${label}” down`,
  },
  run: (n, label) => `Run step ${n}: ${label}`,
  again: 'Run from the top again',
  status: { ran: 'ran', next: 'next' },
  live: 'The cat now',
  photo: 'Photo',
  scene: {
    live: (tagged) => (tagged ? 'A cat whose tag says “Kinako”' : 'A cat whose tag says “?”'),
    photo: (photo) =>
      photo === undefined
        ? 'An empty photo frame'
        : photo.tagged
          ? 'A photo of the cat with a “Kinako” tag'
          : 'A photo of the cat with a “?” tag',
    noPhoto: 'not taken yet',
  },
  stages: {
    ready: {
      title: 'Get the tag into the photo',
      say: 'The steps run one at a time from the top. Reorder them with ↑↓, then run step 1.',
    },
    running: {
      title: 'One step ran',
      say: 'See how the cat and the photo changed, then run the next step.',
    },
    mismatch: {
      title: 'Hmm, the photo has no name tag',
      say: 'The cat wears its tag now, but the cat in the photo still shows “?”. A photo keeps things as they were when it was taken.',
    },
    match: {
      title: 'A photo with the name tag!',
      say: 'Still the same two steps. Only the order changed. A computer also runs steps one at a time, in the order they are written.',
    },
  },
  hint: 'Should the tag go on before or after the photo? Swap the order and run it again.',
  orders: {
    title: 'Compare the two orders',
    label: (order) => `In the order ${order}`,
  },
  project: {
    id: 'project',
    title: 'Try it in your own app',
    intro:
      'You pressed Save, but the list does not show the new item? If the list was read before saving, it is like the photo: it stays as it was when it was read.',
    steps: [
      'In a test copy, save one made-up item. Predict whether it shows in the list, then try.',
      'Reopen the screen and look again. If the item appears now, saving worked and the list was out of date.',
      'Find the order in which saving and reading the list run. Do not fix anything yet.',
    ],
    label: 'Explore my app with AI',
    request:
      'In my app, a saved item sometimes does not show up in the list. Please do not change the code yet. First ask me one question about what I expected. Then help me check, one step at a time, in which order saving and reading the list run. Separate guesses from observations. Do not ask for personal data or secrets.',
  },
  asks: [
    {
      id: 'explain',
      label: 'Help me with what I missed',
      request:
        'I have a question about something in this lesson I did not understand. First ask me one question to find where I am stuck, then explain briefly.',
    },
  ],
}
