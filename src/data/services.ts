// DRAFT SCOPE. The repository held no confirmed service list, so these four areas follow
// the business challenges in the project brief. Confirm, rename or remove before launch.
export interface Service {
  slug: string; name: string; image: string; alt: string;
  line: string; summary: string;
  problem: string[]; who: string[]; covers: { name: string; text: string }[];
  steps: { name: string; text: string }[]; receive: string[]; ask: string;
}

export const services: Service[] = [
  {
    slug: 'strategy-and-growth',
    name: 'Strategy and growth',
    image: 'strategy',
    alt: 'Plaster model of a landing where two staircases lead off in different directions, with a brass sphere resting between them',
    line: 'Growth has slowed, or there are too many options and no agreed way to choose.',
    summary: 'Choose where to compete, what to stop doing and which opportunity deserves the next year of effort.',
    problem: [
      'Most businesses do not run out of ideas. They run out of agreement about which idea comes first. Sales flatten, a new market looks tempting, a partner makes an offer, and every option has someone in the room arguing for it.',
      'Without a shared way to compare them, the business tries a little of everything. Money and attention spread thin, and a year later the same conversation starts again.',
    ],
    who: [
      'Owners whose growth has levelled off and who cannot point to a single cause',
      'Leadership teams weighing a new product, location or market',
      'Businesses with an opportunity on the table and a deadline attached',
    ],
    covers: [
      { name: 'Where the money is made', text: 'Which customers, products and channels carry the business, and which ones cost more than they return.' },
      { name: 'The real options', text: 'A short list of choices, each written with what it needs, what it risks and what would have to be true for it to work.' },
      { name: 'The order of things', text: 'What to do first, what to leave alone and what to look at again later in the year.' },
    ],
    steps: [
      { name: 'Frame the decision', text: 'Agree the question, who decides and by when.' },
      { name: 'Gather the evidence', text: 'Review figures, speak to the people closest to customers and test the assumptions.' },
      { name: 'Compare the options', text: 'Work through each one with the leadership team, in the same terms.' },
      { name: 'Commit to a direction', text: 'Write the plan, name the owners and set the first review date.' },
    ],
    receive: [
      'A written direction that fits on a few pages and can be explained by anyone on the team',
      'An options comparison showing why the others were set aside',
      'A sequenced plan with owners, dates and the signs that would make you change course',
    ],
    ask: 'What would you do next if you could only do one thing?',
  },
  {
    slug: 'operations-and-teams',
    name: 'Operations and teams',
    image: 'operations',
    alt: 'Plaster model of a stepped channel carrying spheres down from stage to stage, with one brass sphere and one empty stage',
    line: 'The work gets done, but only because a few people hold it together.',
    summary: 'Find where work stalls, who owns each step and what the business can run without heroics.',
    problem: [
      'A process that worked with eight people rarely works with forty. Orders wait for one person to approve them. Two teams keep separate versions of the same list. New starters learn by asking whoever is nearest.',
      'The usual response is more effort, then more software. Neither helps if nobody has agreed how the work should move from one pair of hands to the next.',
    ],
    who: [
      'Businesses that have grown faster than the way they are run',
      'Teams where handovers cause most of the delays and complaints',
      'Owners who are still the answer to every operational question',
    ],
    covers: [
      { name: 'How work moves today', text: 'The path an order, a job or a request takes in practice, which is seldom the one in the manual.' },
      { name: 'Who owns what', text: 'Clear responsibility for each step, and for the gaps between steps.' },
      { name: 'What to simplify', text: 'The approvals, reports and workarounds that can go, before any new system is considered.' },
    ],
    steps: [
      { name: 'Walk the work', text: 'Follow real jobs from start to finish with the people who do them.' },
      { name: 'Mark the waits', text: 'Record where work stops, why it stops and who it waits for.' },
      { name: 'Redesign with the team', text: 'Agree a simpler path and settle who owns each part.' },
      { name: 'Try it small', text: 'Run the new way in one area, adjust it, then extend.' },
    ],
    receive: [
      'A plain map of how work moves now, and how it should',
      'A responsibility chart that settles the recurring arguments',
      'A short list of changes in order of effort and effect, with the first ones already tried',
    ],
    ask: 'If you were away for a month, what would stop?',
  },
  {
    slug: 'decisions-and-information',
    name: 'Decisions and information',
    image: 'decisions',
    alt: 'Plaster model of a row of openings lined up one behind another, giving a clear view through to a brass sphere at the far end',
    line: 'There are plenty of reports, and still no confident answer.',
    summary: 'Get the few figures that matter, agree what they mean and settle how decisions are made.',
    problem: [
      'Important decisions often rest on numbers nobody fully trusts. Finance has one margin figure, sales has another, and the meeting is spent arguing about the spreadsheet instead of the choice.',
      'More dashboards rarely fix this. What is missing is agreement on which questions the business needs to answer, and which figure answers each one.',
    ],
    who: [
      'Leadership teams that debate the data more than the decision',
      'Owners who rely on instinct because the reports arrive too late',
      'Businesses about to commit serious money on uncertain information',
    ],
    covers: [
      { name: 'The questions that matter', text: 'The handful of recurring decisions that shape the year, and what each one needs.' },
      { name: 'The figures behind them', text: 'Where each number comes from, how far it can be trusted and who maintains it.' },
      { name: 'The rhythm', text: 'Which meeting decides what, with what in front of it, and how the decision is recorded.' },
    ],
    steps: [
      { name: 'List the decisions', text: 'Start with the choices the business makes, not the data it holds.' },
      { name: 'Trace the numbers', text: 'Follow each key figure back to its source and fix the breaks.' },
      { name: 'Build one view', text: 'Put the agreed figures on a single page the whole team reads the same way.' },
      { name: 'Run it live', text: 'Use it in real meetings and drop whatever does not earn its place.' },
    ],
    receive: [
      'A single page of agreed figures, each with a definition and an owner',
      'A decision calendar showing what is decided, where and by whom',
      'A note on the gaps that remain and what it would take to close them',
    ],
    ask: 'Which number in your business do you quietly not believe?',
  },
  {
    slug: 'change-and-transition',
    name: 'Change and transition',
    image: 'transition',
    alt: 'Plaster model of a footbridge between two blocks with one span still missing and a brass sphere waiting part of the way across',
    line: 'Something significant is about to change, and the business still has to open on Monday.',
    summary: 'Plan a handover, merger, move or restructure so that daily work keeps going while it happens.',
    problem: [
      'A change of owner, a merger, a new site or a new structure touches everything at once. The legal and financial side usually has advisers. The practical side, meaning who does what on the first day, often has nobody.',
      'That is where good people leave, customers notice and the old way of working returns by itself.',
    ],
    who: [
      'Family businesses preparing to hand over to the next generation',
      'Companies joining two teams, sites or ways of working',
      'Leaders restructuring while the business carries on trading',
    ],
    covers: [
      { name: 'What must not break', text: 'The customers, people and routines to protect while everything around them moves.' },
      { name: 'What happens when', text: 'A sequence with clear points at which the business can pause, continue or turn back.' },
      { name: 'What people hear', text: 'Who is told what, by whom and in which order, so the news arrives before the rumour.' },
    ],
    steps: [
      { name: 'Picture the end', text: 'Describe how the business works on an ordinary day after the change.' },
      { name: 'Find the fixed points', text: 'Name what has to stay steady throughout.' },
      { name: 'Plan the crossing', text: 'Break the change into stages, each with a way back.' },
      { name: 'Stay through the middle', text: 'Review progress often while old and new run side by side.' },
    ],
    receive: [
      'A transition plan with stages, owners and decision points',
      'A list of risks to people, customers and cash, each with a response',
      'A communication plan written in the words you would really use',
    ],
    ask: 'Who needs to hear this from you before they hear it from someone else?',
  },
];

export const serviceBySlug = (slug: string) => {
  const s = services.find((x) => x.slug === slug);
  if (!s) throw new Error(`Unknown service: ${slug}`);
  return s;
};

// Situations a prospective client might recognise, each linked to the area it belongs to.
export const challenges = [
  { say: 'Growth has slowed and the next step is unclear.', first: 'We would ask which customers you would miss most, and which you would not.', service: 'strategy-and-growth' },
  { say: 'The business has become hard to manage day to day.', first: 'We would follow one ordinary order from start to finish and note every wait.', service: 'operations-and-teams' },
  { say: 'We make big decisions on information we do not trust.', first: 'We would pick one figure and trace it back to where it starts.', service: 'decisions-and-information' },
  { say: 'Our teams work hard, in different directions.', first: 'We would ask each team what the others are waiting for from them.', service: 'operations-and-teams' },
  { say: 'There is an opportunity here, and no plan for it.', first: 'We would write down what has to be true for it to be worth taking.', service: 'strategy-and-growth' },
  { say: 'A significant change is coming.', first: 'We would start with what must keep working while everything else moves.', service: 'change-and-transition' },
];
