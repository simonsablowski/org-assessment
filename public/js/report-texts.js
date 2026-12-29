// The explanations that the PDF report prints. They are taken word for word from docs/facilitation-guide.md, so that
// what clients are asked and what the report says stay consistent. A test checks that every text appears in the guide.

export const ANALYSIS_TEXTS = {
  'wait-time': {
    purpose: 'The wait time analysis is based on value stream mapping. It shows how much of the total lead time a piece of work spends being worked on and how much it spends waiting, and why it waits. In most organisations the waiting time is several times longer than the working time.',
    questions: [
      "Does the lead time match the group's experience of the real lead time?",
      'Which step has the longest wait? Why does it wait there?',
      'Which type of wait is the largest, Cadence, Decision gate or Queue? What would change if this type were halved?',
    ],
  },
  dependencies: {
    purpose: 'The dependency analysis estimates the coordination cost between teams. Every dependency gets a cost that equals its frequency multiplied by its risk. The sum is the total coordination cost of the organisation for this initiative.',
    questions: [
      'Which team has the highest total cost? Is it a surprise?',
      'Which pairs of teams depend on each other? Why?',
      'Could two teams with a large mutual cost be merged, or could the dependency be removed by changing the interface?',
    ],
  },
  stakeholders: {
    purpose: 'The stakeholder analysis assigns every stakeholder to tier 1, 2 or 3. The tier follows from the score, which is influence plus dependency plus alignment risk. Tier 1 stakeholders need the most attention.',
    questions: [
      'Is any tier 1 stakeholder low on alignment? What do we do about it?',
      'Is any tier 1 stakeholder missing from the communication rhythm?',
    ],
  },
  skills: {
    purpose: 'The skills analysis compares the skill level that every team has today with the level that it needs. It shows the largest gaps and the skills that only a few people have (single points of failure).',
    questions: [
      'Where are the largest gaps? Are they in the teams with a high coordination cost?',
      'Which single points of failure worry the group the most?',
    ],
  },
  decisions: {
    purpose: 'The decision analysis shows every decision that one piece of work needs during its lifetime, how long it waits for it, how many approval gates it passes, and which Cynefin domain the decision belongs to. Decisions in the complex or chaotic domain that must pass an approval gate are flagged, because analysis and sign-off do not work there. Complex decisions need safe-to-fail experiments, and chaotic decisions need decisive action first.',
    questions: [
      'Which decisions are flagged as not fitting? What would an experiment (complex) or a decisive action (chaotic) look like instead of an approval?',
      'How much of the waiting time is waiting for decisions?',
    ],
  },
  cadences: {
    purpose: 'The cadence analysis lists every recurring touchpoint between the team and its stakeholders, shows the rhythm, shows which stakeholder tier is contacted how often, and compares the rhythm with the waiting times in the Wait time tab. A step that waits longer than the cycle of its touchpoint is flagged.',
    questions: [
      'Which waits are longer than the cycle of the touchpoint that they wait for?',
      'Which tier is contacted least often compared with its importance?',
    ],
  },
};

export const OVERALL_QUESTIONS = [
  'If you could change only one thing in the next quarter, what would it be?',
  'Who will take the first step, and by when?',
];

// The scales and definitions of the appendix. Each row is a label and its meaning.
export const SCALES = {
  // What the work waits for. The report prints "The work waits " before each text.
  waitTypes: [
    ['Cadence', 'for the next meeting, sprint, release, review slot or other scheduled event'],
    ['Decision gate', 'for a person or a group to make a decision or to approve'],
    ['Queue', 'because the people who could do the next step are busy with other work'],
  ],
  frequency: [
    ['1', 'Rarely: a few times in a quarter or less'],
    ['2', 'Regularly: about once per sprint or once per month'],
    ['3', 'Constantly: weekly or more often'],
  ],
  risk: [
    ['1', 'Low: the other team usually delivers on time and as expected'],
    ['2', 'Medium: the other team sometimes delivers late or something needs to be redone'],
    ['3', 'High: the other team often delays the work, or the work is blocked until it delivers'],
  ],
  skillLevels: [
    ['0 None', 'Nobody in the team has this skill.'],
    ['1 Awareness', 'At least one person understands the basics but has not applied them in this team\'s work.'],
    ['2 Practised', 'At least one person has applied it in real work, with support from others.'],
    ['3 Independent', 'At least one person can do it alone and to the standard the work needs.'],
    ['4 Mentor', 'At least one person can also teach it to others and review their work.'],
  ],

  stakeholderAspects: [
    ['Influence', 'Their power over the decision. It does not matter whether we need anything from them.'],
    ['Dependency', 'What we need from them to do the work: input, time, access or a task only they can do.'],
    ['Alignment', 'Their attitude today, based on what they said or did.'],
  ],
  influence: [
    ['1', 'None. They have no say in the decision.'],
    ['2', 'Small. They are consulted, but their view rarely changes the outcome.'],
    ['3', 'Medium. They shape the decision with their advice, but others take it.'],
    ['4', 'High. They can change the plans or the scope.'],
    ['5', 'Decisive. They can approve or stop the initiative.'],
  ],
  dependency: [
    ['1', 'Not at all. We could continue without them.'],
    ['2', 'A little. We need them for small things.'],
    ['3', 'Moderately. We need their input or support regularly.'],
    ['4', 'Strongly. Important parts of the work wait for them.'],
    ['5', 'Completely. Nothing works without them.'],
  ],
  alignment: [
    ['1', 'Opposed. They actively work against it.'],
    ['2', 'Sceptical. They have serious concerns.'],
    ['3', 'Neutral or undecided.'],
    ['4', 'Supportive.'],
    ['5', 'Committed. They actively promote it.'],
  ],
};
