// DRAFT. Sectors the firm may wish to address. Nothing here claims past clients or experience.
export interface Industry {
  slug: string; name: string; image: string; alt: string; at: number;
  short: string; pressure: string; view: string; questions: string[]; services: string[];
}

export const industries: Industry[] = [
  {
    slug: 'growing-businesses', name: 'Growing businesses', image: 'growing', at: 15.5,
    alt: 'Plaster model of a small gabled workshop with a larger extension beside it, still only a frame',
    short: 'More work than structure',
    pressure: 'The business has outgrown the way it began. The founder still signs off everything, roles overlap, and each new hire adds as many questions as hours.',
    view: 'We would look first at which decisions can leave the founder’s desk. Structure is worth adding only where it gives somebody time back.',
    questions: ['Which decisions wait for one person?', 'What do new people get wrong in their first month?', 'What would you refuse if you had to stay this size?'],
    services: ['strategy-and-growth', 'operations-and-teams'],
  },
  {
    slug: 'retail-and-distribution', name: 'Retail and distribution', image: 'retail', at: 32.8,
    alt: 'Plaster model of a row of shopfronts under a canopy with a warehouse rising behind',
    short: 'Cash tied up on shelves',
    pressure: 'Margins are narrow and stock absorbs cash. Range grows a line at a time, and it becomes difficult to say which products and outlets earn their space.',
    view: 'We would compare what each line sells with what it costs to hold, move and replace. The answer usually changes the conversation about range before it changes the range.',
    questions: ['Which products would customers notice if they were gone?', 'How long does stock sit before it sells?', 'Who decides what to reorder, and using what?'],
    services: ['decisions-and-information', 'operations-and-teams'],
  },
  {
    slug: 'manufacturing', name: 'Manufacturing', image: 'manufacturing', at: 51.5,
    alt: 'Plaster model of a factory with a sawtooth roof and a tall chimney',
    short: 'Busy, and still late',
    pressure: 'The floor is full and deliveries still slip. Urgent orders push out planned ones, and the schedule lives in the head of one experienced supervisor.',
    view: 'We would follow the orders, not the machines. Late work is often decided in the office, in how jobs are promised and released, well before it reaches the floor.',
    questions: ['Who can change the schedule, and how often do they?', 'Where does half-finished work pile up?', 'Which customers are quoted dates nobody checked?'],
    services: ['operations-and-teams', 'decisions-and-information'],
  },
  {
    slug: 'professional-services', name: 'Professional services', image: 'professional', at: 69.7,
    alt: 'Plaster model of a slender office tower with vertical fins',
    short: 'Good people, thin margins',
    pressure: 'The product is people’s time, and it is easy to give away. Senior staff do junior work, scope drifts, and profitable clients quietly pay for the others.',
    view: 'We would look at the shape of the work before the price of it: who does which part, what gets redone and what was never agreed at the start.',
    questions: ['Which clients would you take on again today?', 'What do senior people do that others could?', 'When does extra work become a conversation?'],
    services: ['strategy-and-growth', 'decisions-and-information'],
  },
  {
    slug: 'hospitality', name: 'Hospitality', image: 'hospitality', at: 85.6,
    alt: 'Plaster model of a stepped hotel with deep balconies',
    short: 'Every day starts from zero',
    pressure: 'Demand moves with the season, the week and the weather, while many costs stay where they are. Standards depend on whoever is on shift.',
    view: 'We would separate what a guest notices from what the team finds difficult. The two lists overlap less than most operators expect, and that shows where to begin.',
    questions: ['What does a quiet Tuesday cost you?', 'Which standards slip first when you are short of staff?', 'What do guests mention without being asked?'],
    services: ['operations-and-teams', 'change-and-transition'],
  },
];
