// No team information was supplied. Add a real person by filling in an entry:
// { name, role, photo, bio, specialisms: [] }. While `name` is empty the page shows a placeholder.
export interface Person { role: string; name: string; bio: string; specialisms: string[]; }

export const people: Person[] = [
  { role: 'Founder or managing consultant', name: '', bio: '', specialisms: [] },
  { role: 'Senior consultant', name: '', bio: '', specialisms: [] },
  { role: 'Consultant', name: '', bio: '', specialisms: [] },
];
