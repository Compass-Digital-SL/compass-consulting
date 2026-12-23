// The one place to edit business details. Leave a value empty until it is confirmed:
// the site then shows a clear "to be added" note instead of a made-up detail.
export const site = {
  name: 'Compass Consulting',
  description:
    'Business consulting for owners and leadership teams who need a clearer direction, better information and steadier operations.',

  contact: {
    email: '',      // hello@example.com
    phone: '',      // +00 00 000 0000
    whatsapp: '',   // digits only with country code; the WhatsApp row is hidden while empty
    address: '',    // only add a verified business address
  },

  social: [
    { label: 'LinkedIn', url: '' },
    { label: 'Facebook', url: '' },
  ],

  // Set to false once every item marked as a draft has been confirmed by the firm.
  showDraftNotes: true,
};

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'Expertise', href: '/expertise/' },
  { label: 'Industries', href: '/industries/' },
  { label: 'Our approach', href: '/approach/' },
  { label: 'Insights', href: '/insights/' },
  { label: 'About', href: '/about/' },
  { label: 'Contact', href: '/contact/' },
];
