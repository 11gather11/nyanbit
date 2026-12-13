import type { Lesson } from './types'

export const variablesEn: Lesson<'cat' | 'toy' | 'toyBall'> = {
  slug: 'variables',
  locale: 'en',
  number: 1,
  title: 'What if the cat gets a new name?',
  summary: "Rename a cat's tag and watch, line by line, how a variable remembers a value.",
  goal: 'Putting a string in a variable and assigning it again replaces what it holds',
  known: ['Pressing a button can change the screen', 'Code runs one line at a time, from the top'],
  unknown: [
    'Arithmetic',
    'Joining strings',
    'Conditionals (if)',
    'Loops',
    'Functions',
    'Arrays',
    'The difference between const and let',
  ],
  programs: {
    cat: {
      title: "The cat's name",
      variable: 'catName',
      lines: [{ value: 'Mochi' }, { value: 'Kinako' }],
      action: { label: 'Call', result: 'You called “{value}!”' },
    },
    toy: {
      title: 'Favorite toy',
      variable: 'toy',
      catName: 'Kinako',
      lines: [
        { value: 'feather', toy: 'wand' },
        { value: 'yarn', toy: 'yarn' },
      ],
      action: { label: 'Play', result: 'Playing with the {value}' },
    },
    toyBall: {
      title: 'After rewriting line 2',
      variable: 'toy',
      catName: 'Kinako',
      lines: [
        { value: 'feather', toy: 'wand' },
        { value: 'ball', toy: 'ball' },
      ],
      action: { label: 'Play', result: 'Playing with the {value}' },
    },
  },
  steps: [
    {
      id: 'hello',
      title: 'A cat with no name',
      scene:
        'A white cat with a toasted-soybean patch on its head sits still. The tag on its collar says “?”. No line of code has run yet.',
      say: ['This cat has no name yet. Run the code **one line at a time** and give it one.'],
      program: 'cat',
      run: 0,
      mood: 'open',
      next: 'Run line 1',
    },
    {
      id: 'run1',
      title: 'A name at last',
      scene:
        'Line 1 ran. A box labeled “catName” appears with “Mochi” inside. The tag now says “Mochi”.',
      say: [
        'A box called `catName` was made, and **“Mochi”** went in. The tag says “Mochi” too.',
        'Try the “Call” button.',
      ],
      program: 'cat',
      run: 1,
      mood: 'happy',
      next: 'Next',
    },
    {
      id: 'predict',
      title: 'Make a guess',
      scene: 'Line 2 has not run yet. The box still holds “Mochi”.',
      say: ['If line 2, `catName = "Kinako";`, runs, what will the “Call” button call the cat?'],
      program: 'cat',
      run: 1,
      mood: 'hmm',
      next: 'Run line 2 and check',
      choices: [
        {
          label: 'Mochi',
          correct: false,
          hint: 'Line 2 puts a new value in the box. What happens to “Mochi”?',
        },
        {
          label: 'Kinako',
          correct: true,
          why: 'Right. `=` means “put the value on the right into the box on the left”. The old value is replaced.',
        },
        {
          label: 'MochiKinako',
          correct: false,
          hint: '`=` replaces, it does not add. A box holds one value.',
        },
        {
          label: 'catName',
          correct: false,
          hint: "`catName` without quotes is the box's name. The call uses what is inside the box.",
        },
      ],
    },
    {
      id: 'run2',
      title: 'Swapped',
      scene:
        'Line 2 ran. “Mochi” leaves the box and “Kinako” takes its place. The tag changes to “Kinako”.',
      say: [
        '“Mochi” became **“Kinako”**! The box is still called `catName`. Check it with the “Call” button.',
      ],
      program: 'cat',
      run: 2,
      mood: 'wow',
      next: 'Next',
    },
    {
      id: 'explain',
      title: 'That is a variable',
      scene: "The cat's tag, the box and catName in the code glow in the same color.",
      say: [
        '`catName` is the name of a place that remembers something. Right now it holds “Kinako”. A place like this is called a **variable**.',
        'The button looks inside the box when you press it, so changing what is inside changes the call.',
      ],
      program: 'cat',
      run: 2,
      mood: 'happy',
      next: 'Try a challenge',
    },
    {
      id: 'toyPredict',
      title: 'Challenge: a toy this time',
      scene: 'Nothing is next to Kinako yet. Neither line of the new code has run.',
      say: [
        "This code remembers Kinako's favorite toy. After both lines run, what will Kinako play with?",
      ],
      program: 'toy',
      run: 0,
      mood: 'open',
      next: 'Run it line by line',
      choices: [
        {
          label: 'feather',
          correct: false,
          hint: 'Line 1 puts in “feather”. But line 2 runs after it.',
        },
        {
          label: 'yarn',
          correct: true,
          why: 'Correct. The value from the line that ran last stays in the box.',
        },
        {
          label: 'toy',
          correct: false,
          hint: "`toy` is the box's name. Kinako plays with what is inside.",
        },
      ],
    },
    {
      id: 'toyRun1',
      title: 'Line 1',
      scene: 'A “toy” box appears with “feather” inside. A feather wand shows up beside the cat.',
      say: ['The `toy` box now holds “feather”.'],
      program: 'toy',
      run: 1,
      mood: 'happy',
      next: 'Run line 2',
    },
    {
      id: 'toyRun2',
      title: 'Line 2',
      scene: 'The box now holds “yarn”. The toy beside the cat turns into a ball of yarn.',
      say: ['“feather” was replaced by “yarn”. Was your guess right?'],
      program: 'toy',
      run: 2,
      mood: 'wow',
      next: 'Next',
    },
    {
      id: 'pickLine',
      title: 'Which line would you change?',
      scene: 'Both lines of code are shown. A ball of yarn sits beside Kinako.',
      say: [
        'We want Kinako to end up playing with a **“ball”**. Which line\'s value should become `"ball"`?',
      ],
      program: 'toy',
      run: 2,
      mood: 'hmm',
      next: 'Rewrite it and run',
      choices: [
        {
          label: 'Line 1',
          code: 'let toy = "feather";',
          correct: false,
          hint: 'Even if line 1 says “ball”, line 2 replaces it with “yarn” afterwards.',
        },
        {
          label: 'Line 2',
          code: 'toy = "yarn";',
          correct: true,
          why: 'Exactly. The value from the last line to run stays in the box.',
        },
      ],
    },
    {
      id: 'ball',
      title: 'A ball it is',
      scene:
        'Line 2 now reads toy = "ball"; and both lines ran. The box holds “ball”, and a ball sits beside the cat.',
      say: ['Line 2 was rewritten and run. The box holds **“ball”**. Press “Play” and see.'],
      program: 'toyBall',
      run: 2,
      mood: 'happy',
      next: 'Wrap up',
    },
    {
      id: 'done',
      title: 'You did it',
      scene: 'Kinako sits happily next to the ball.',
      say: [
        'A variable is a name given to a place that remembers a value. Putting a new value in with `=` replaces the old one.',
        'If you can say what a variable is in your own words, you have finished this lesson. You can also ask an AI for another question.',
      ],
      program: 'toyBall',
      run: 2,
      mood: 'happy',
      next: 'Practice with AI',
    },
  ],
  project: {
    id: 'project',
    title: 'Try it in your own app',
    intro:
      'Your profile shows your new name, but an old post still shows the old one. First decide what you want. Should a post show the name at the time of writing or your current name?',
    steps: [
      'In a test copy, change a fictional name from Mochi to Kinako. Predict which labels will change first.',
      'Compare the profile and the post just after saving, then again after reloading.',
      'Find where each screen reads the name. If the post copied the name when it was created, changing the original string later leaves the copy alone.',
      'Sketch where the values come from. Try a different name. Does your explanation still fit?',
    ],
    label: 'Explore my app with AI',
    request:
      'My app shows different names on two screens. Please do not change the code yet. First ask what I expected to see and where. Then help me trace where the name is saved and where each screen reads it, one step at a time. Separate guesses from observations. Do not ask for personal data or secrets.',
  },
  asks: [
    {
      id: 'quiz',
      label: 'Ask me one more question',
      request:
        'I am practicing putting a string in a variable and assigning it again. Using an example that is not about cats, ask me just one question about what the variable holds at the end. Keep the answer hidden until I reply.',
    },
    {
      id: 'explain',
      label: 'Help me with what I missed',
      request:
        'I have a question about something in this lesson I did not understand. First ask me one question to find where I am stuck, then explain briefly.',
    },
    {
      id: 'check',
      label: 'Check my explanation',
      request:
        'I will explain what a variable is in my own words. Tell me one thing I got right and one thing worth adding. Do not write a corrected answer for me.',
    },
  ],
}
