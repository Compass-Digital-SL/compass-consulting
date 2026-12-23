// ILLUSTRATIVE ONLY. These are invented situations that show how the method is applied.
// They are not clients, and they deliberately contain no results or figures.
export interface Example {
  slug: string; title: string; image: string; alt: string; service: string; lead: string;
  context: string; challenge: string; approach: string[]; delivered: string[]; outcome: string; lesson: string;
}

export const examples: Example[] = [
  {
    slug: 'the-distributor-with-too-many-products',
    title: 'The distributor with too many products',
    image: 'retail', alt: 'Plaster model of shopfronts with a warehouse behind them', service: 'strategy-and-growth',
    lead: 'Sales are level, stock is rising, and everyone has a different explanation.',
    context: 'Imagine a regional distributor that has added product lines every year for a decade. Turnover has been flat for some time, the warehouse is full, and the owner is considering a second site.',
    challenge: 'The question being asked is whether to open the second warehouse. The question worth asking comes earlier: why does the first one feel full?',
    approach: [
      'Take three readings. From the numbers, what each line earns after holding and delivery. From the people, what the sales team pushes and why. From the market, what customers would struggle to find elsewhere.',
      'See where they disagree. In this story the sales team defends lines that sell often and earn little, while a small group of dull products carries the business.',
      'Compare three options in the same terms: open the second site, cut the range, or change how sales are rewarded.',
    ],
    delivered: ['A one-page view of earnings by product group', 'A written comparison of the three options', 'A staged plan to reduce the range, with a date to revisit the second site'],
    outcome: 'A good result would be a decision the owner can explain in two sentences, and a warehouse question that can wait until the range is settled. We would measure space, cash held in stock and customers lost, and expect to be wrong about at least one of them.',
    lesson: 'The first question a business brings is often the second one it needs to answer.',
  },
  {
    slug: 'the-schedule-in-one-persons-head',
    title: 'The schedule in one person’s head',
    image: 'manufacturing', alt: 'Plaster model of a factory with a sawtooth roof', service: 'operations-and-teams',
    lead: 'The factory is full, deliveries are late, and one supervisor knows why.',
    context: 'Imagine a manufacturer with loyal customers and a full order book. One supervisor, there from the beginning, plans every job from memory and does it well.',
    challenge: 'Late orders are blamed on capacity, and a new machine has been priced. Meanwhile the supervisor is planning to retire, and nobody has said it aloud.',
    approach: [
      'Follow ten recent orders from the first phone call to delivery, and write down each wait and its cause.',
      'Sit with the supervisor and record the rules they use without noticing: which customers bend, which jobs share a setup, which promises are safe.',
      'Bring sales and production together over the same list of orders, and let them see who is waiting for whom.',
    ],
    delivered: ['A map of the order path with every wait marked', 'The supervisor’s planning rules, written so that others can use them', 'A weekly planning meeting with a clear owner and a fixed length'],
    outcome: 'A good result would be a schedule that two people can run, and a clear answer on whether the new machine is needed at all. We would watch late orders and changes to the plan, since the second usually explains the first.',
    lesson: 'When a process depends on one person, the risk is not that they do it badly. It is that they do it well.',
  },
  {
    slug: 'the-handover-nobody-mentioned',
    title: 'The handover nobody mentioned',
    image: 'transition', alt: 'Plaster model of a bridge with one span missing', service: 'change-and-transition',
    lead: 'The papers are signed in six months. The team has not been told.',
    context: 'Imagine a family business passing from a founder to two of their children. The accountant and the lawyer have been busy for a year, and the documents are nearly ready.',
    challenge: 'Nothing has been agreed about who runs what the morning after. The longest-serving manager expects to be consulted and has heard only rumours.',
    approach: [
      'Ask the founder and both successors, separately, to describe an ordinary Tuesday a year from now. Compare the three descriptions.',
      'List what has to stay steady throughout: key customers, two senior people and the monthly cash cycle.',
      'Plan the handover in stages, with one area changing hands at a time and a review before the next.',
    ],
    delivered: ['A responsibility map for before, during and after', 'A staged handover plan with points to pause', 'A short script and running order for telling the team, customers and suppliers'],
    outcome: 'A good result would be a team that hears the news from the founder, and a founder who has a role with an end date. We would look at who stays, what customers ask, and how often decisions drift back to the old desk.',
    lesson: 'Ownership can change in a day. Authority takes longer, and it needs a plan of its own.',
  },
];
