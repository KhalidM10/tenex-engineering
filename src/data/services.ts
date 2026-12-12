/**
 * Service pages. Every scope line, application and FAQ answer here is DRAFT copy written from the
 * services Tenex supplied. It needs Tenex's approval before launch (docs/CONTENT-REGISTER.md).
 * Rules: no equipment specifications, response times, warranties, guarantees or invented projects.
 */
export type Sig = 'breakers' | 'floors' | 'checklist' | 'changeover' | 'sun' | 'thermo' | 'plugs';

export interface Service {
  slug: string;
  name: string;          // page heading and nav label
  short: string;         // used in lists
  quoteValue: string;    // matches a checkbox value in the quote sheet
  formValue: string;     // value in the request-quote service select
  art: string;           // hero illustration
  artAlt: string;
  second?: { art: string; alt: string };
  title: string;         // <title>
  description: string;   // meta description
  lede: string;
  problems: { h: string; p: string }[];
  scope: string[];
  forWho: string[];
  process: { h: string; p: string }[];
  after?: { h: string; p: string };
  faq: { q: string; a: string }[];
  related: string[];
  sig: Sig;
}

const visitPlan = [
  { h: 'Visit', p: 'We walk the building with you and find out what it really needs.' },
  { h: 'Plan', p: 'You see the drawings and a clear quote before any work starts.' },
  { h: 'Install', p: 'Our engineers fit it, wire it and test it.' },
  { h: 'Maintain', p: 'Then we come back, so it keeps working.' },
];

export const services: Service[] = [
  {
    slug: 'electrical-installation',
    name: 'Electrical installation',
    short: 'Electrical installation',
    quoteValue: 'electrical installation',
    formValue: 'Electrical installation',
    art: 's1', artAlt: 'Hands wiring a distribution board',
    second: { art: 'wires', alt: 'A tangle of plugs in one overloaded socket' },
    title: 'Electrical installation in Nairobi',
    description: 'Electrical installation for new and existing buildings in Nairobi and Kenya: wiring, distribution boards, lighting and power, tested before handover. Tenex Engineering.',
    lede: 'Every light, socket and switch, wired safely and tested.',
    problems: [
      { h: 'The wiring can’t cope', p: 'Old circuits were never meant to carry everything that is plugged in today.' },
      { h: 'Nobody knows what is behind the wall', p: 'Years of small changes leave a building without a clear record of its circuits.' },
      { h: 'New space, no power plan', p: 'A new building or a fit-out needs power where people will actually use it.' },
    ],
    scope: [
      'Wiring for new buildings and fit-outs',
      'Rewiring and upgrades in existing buildings',
      'Distribution boards and circuit protection',
      'Lighting and power points',
      'Testing before handover',
    ],
    forWho: ['Apartment blocks', 'Offices', 'Hotels', 'Factories and warehouses'],
    process: visitPlan,
    after: { h: 'After installation', p: 'We can come back to inspect and maintain what we installed. Ask us about it when we quote.' },
    faq: [
      { q: 'Do you visit before you quote?', a: 'Yes. We walk the building with you first, then send drawings and a quote before any work starts.' },
      { q: 'Can you work in a building that is in use?', a: 'Tell us how the building is used and we will plan the work around it when we quote.' },
      { q: 'Do you also do the lifts, generator and solar?', a: 'Yes. Tenex handles electrical installation, lifts, generators, solar PV and solar water heating, so one team can plan all of it.' },
    ],
    related: ['generators', 'electrical-engineering', 'solar-pv'],
    sig: 'breakers',
  },
  {
    slug: 'lift-installation',
    name: 'Lift procurement and installation',
    short: 'Lift installation',
    quoteValue: 'a lift',
    formValue: 'Lift procurement and installation',
    art: 's2', artAlt: 'An engineer holding a lift door open',
    title: 'Lift procurement and installation in Kenya',
    description: 'Lift procurement and installation in Kenya: Tenex Engineering helps you choose the right lift for your building, then installs it. Lift maintenance available after handover.',
    lede: 'We find the right lift for your building, then put it in.',
    problems: [
      { h: 'Too many options', p: 'Lifts differ in size, load and speed. The right one depends on your building and how people use it.' },
      { h: 'Two contractors, one shaft', p: 'When the lift supplier and the electrical team are different companies, the gaps between them become your problem.' },
      { h: 'A lift is not a one-off', p: 'Whoever installs it should be ready to look after it.' },
    ],
    scope: [
      'Advice on choosing a lift for the building',
      'Procurement of the lift',
      'Installation',
      'Electrical supply to the lift',
      'Testing before handover',
    ],
    forWho: ['Apartment blocks', 'Offices', 'Hotels', 'Factories and warehouses'],
    process: [
      { h: 'Visit', p: 'We look at the building, the shaft or the space for one, and how people will use the lift.' },
      { h: 'Choose', p: 'We recommend a lift and show you the quote before anything is ordered.' },
      { h: 'Procure', p: 'We order the lift and plan the installation.' },
      { h: 'Install', p: 'Our engineers install, connect and test it.' },
      { h: 'Maintain', p: 'Then we can keep it running with regular servicing.' },
    ],
    after: { h: 'After handover', p: 'Tenex also maintains lifts. See lift maintenance.' },
    faq: [
      { q: 'Can you help if we have not chosen a lift yet?', a: 'Yes. That is where we start: we look at the building and recommend a lift before anything is ordered.' },
      { q: 'Do you also maintain the lift afterwards?', a: 'Yes. Lift maintenance is one of our services.' },
      { q: 'Which lift brands do you work with?', a: 'Tell us about the building and we will discuss the options when we quote.' },
    ],
    related: ['lift-maintenance', 'electrical-installation', 'generators'],
    sig: 'floors',
  },
  {
    slug: 'lift-maintenance',
    name: 'Lift maintenance',
    short: 'Lift maintenance',
    quoteValue: 'a lift',
    formValue: 'Lift maintenance',
    art: 'lift', artAlt: 'A man climbing out of a lift stuck between floors',
    second: { art: 'maintain', alt: 'A spanner tightening a lift pulley' },
    title: 'Lift maintenance in Nairobi',
    description: 'Lift maintenance and servicing in Nairobi and Kenya from Tenex Engineering. Regular servicing so your lift keeps running.',
    lede: 'A lift that nobody services picks its own moment to stop.',
    problems: [
      { h: 'The lift gets stuck', p: 'It is never at a quiet moment.' },
      { h: 'No record of servicing', p: 'Without a schedule, small faults turn into long shutdowns.' },
      { h: 'Nobody to call', p: 'When the installer has moved on, the building is left without anyone who knows the lift.' },
    ],
    scope: [
      'Regular servicing',
      'Inspection of the lift and its electrical supply',
      'Repairs',
      'Advice on parts that need replacing',
    ],
    forWho: ['Apartment blocks', 'Offices', 'Hotels', 'Factories and warehouses'],
    process: [
      { h: 'Look', p: 'We inspect the lift and agree what needs doing.' },
      { h: 'Plan', p: 'You get a clear quote and a servicing plan.' },
      { h: 'Service', p: 'Our engineers carry out the work.' },
      { h: 'Return', p: 'We come back on the agreed schedule.' },
    ],
    faq: [
      { q: 'Do you maintain lifts you did not install?', a: 'Tell us about the lift and we will let you know when we quote.' },
      { q: 'How often should a lift be serviced?', a: 'It depends on the lift and how much it is used. We will recommend a schedule after inspecting it.' },
    ],
    related: ['lift-installation', 'electrical-installation', 'generators'],
    sig: 'checklist',
  },
  {
    slug: 'generators',
    name: 'Generators',
    short: 'Generators',
    quoteValue: 'a generator',
    formValue: 'Generators',
    art: 's3', artAlt: 'A standby generator',
    second: { art: 'cut', alt: 'A woman working by candlelight during a power cut' },
    title: 'Generator installation in Kenya',
    description: 'Standby generators for buildings in Nairobi and Kenya: Tenex Engineering supplies, installs and maintains generators that take over when the mains go off.',
    lede: 'Standby power that takes over when the mains go off.',
    problems: [
      { h: 'The lights go out', p: 'A power cut stops your tills, your servers and your people. Every minute of it costs you.' },
      { h: 'The wrong size', p: 'A generator that is too small trips; one that is too big costs more than it needs to.' },
      { h: 'It won’t start when needed', p: 'A generator that is never serviced may not be ready on the day you need it.' },
    ],
    scope: [
      'Advice on the generator your building needs',
      'Supply and installation',
      'Connection to the building’s electrical system',
      'Servicing and maintenance',
    ],
    forWho: ['Offices', 'Hotels', 'Factories and warehouses', 'Apartment blocks'],
    process: visitPlan,
    after: { h: 'After installation', p: 'We can service the generator so it is ready when the mains go off.' },
    faq: [
      { q: 'How do I know what size of generator I need?', a: 'We look at what the building needs to keep running during a power cut, then recommend a size in the quote.' },
      { q: 'Do you service generators?', a: 'Yes. Ask us about servicing when we quote.' },
    ],
    related: ['electrical-installation', 'solar-pv', 'lift-maintenance'],
    sig: 'changeover',
  },
  {
    slug: 'solar-pv',
    name: 'Solar PV',
    short: 'Solar PV',
    quoteValue: 'solar PV',
    formValue: 'Solar PV',
    art: 's4', artAlt: 'An engineer carrying a solar panel past the sun',
    second: { art: 'bill', alt: 'A man reading a very long electricity bill' },
    title: 'Solar PV installation in Nairobi',
    description: 'Solar PV systems designed for your roof in Nairobi and Kenya: Tenex Engineering plans, installs and maintains solar power for buildings.',
    lede: 'Panels designed for your roof. Power you don’t have to buy.',
    problems: [
      { h: 'The bill keeps growing', p: 'You pay full price for power while the sun hits your roof for free.' },
      { h: 'Every roof is different', p: 'Direction, shade and space decide what a roof can produce.' },
      { h: 'Solar on its own island', p: 'Panels need to work with the rest of the building’s electrical system.' },
    ],
    scope: [
      'Site and roof assessment',
      'System design for the building',
      'Supply and installation of panels and equipment',
      'Connection to the building’s electrical system',
      'Maintenance',
    ],
    forWho: ['Apartment blocks', 'Offices', 'Hotels', 'Factories and warehouses'],
    process: visitPlan,
    after: { h: 'After installation', p: 'Panels and equipment need occasional checks. We can look after the system once it is running.' },
    faq: [
      { q: 'How much power can my roof produce?', a: 'It depends on the roof’s size, direction and shade. We assess it on the site visit and show you in the quote.' },
      { q: 'Can solar work with our generator?', a: 'Tell us what you have and we will plan the system to fit the building.' },
    ],
    related: ['solar-water-heating', 'generators', 'electrical-installation'],
    sig: 'sun',
  },
  {
    slug: 'solar-water-heating',
    name: 'Solar water heating',
    short: 'Solar water heaters',
    quoteValue: 'a solar water heater',
    formValue: 'Solar water heating',
    art: 's5', artAlt: 'A rooftop solar water heater in front of the sun',
    title: 'Solar water heating in Kenya',
    description: 'Solar water heaters for homes, apartment blocks, hotels and businesses in Kenya. Tenex Engineering installs and maintains solar water heating.',
    lede: 'The sun heats the tank, so hot water leaves your bill.',
    problems: [
      { h: 'Paying to heat water', p: 'Electric heating for hot water is one of the larger costs on a building’s bill.' },
      { h: 'Not enough for everyone', p: 'A system that is too small runs out when the building needs it most.' },
      { h: 'Neglected on the roof', p: 'A heater nobody checks slowly loses efficiency.' },
    ],
    scope: [
      'Assessment of hot water needs',
      'Supply and installation of solar water heaters',
      'Plumbing and electrical connection',
      'Maintenance',
    ],
    forWho: ['Apartment blocks', 'Hotels', 'Offices', 'Homes'],
    process: visitPlan,
    after: { h: 'After installation', p: 'We can check and service the heater so it keeps working well.' },
    faq: [
      { q: 'What size of system do we need?', a: 'It depends on how much hot water the building uses. We work it out on the site visit.' },
      { q: 'Do you install on existing buildings?', a: 'Tell us about the roof and we will assess it when we visit.' },
    ],
    related: ['solar-pv', 'electrical-installation', 'generators'],
    sig: 'thermo',
  },
  {
    slug: 'electrical-engineering',
    name: 'Electrical engineering projects',
    short: 'Electrical engineering',
    quoteValue: 'electrical installation',
    formValue: 'Other electrical engineering',
    art: 's6', artAlt: 'A hand holding a bouquet of cables and plugs',
    second: { art: 'phones', alt: 'A woman answering several phones at once' },
    title: 'Electrical engineering projects in Kenya',
    description: 'Electrical engineering projects for buildings in Nairobi and Kenya. If it has a wire in it, ask Tenex Engineering.',
    lede: 'All related electrical engineering. If it has a wire in it, ask.',
    problems: [
      { h: 'It doesn’t fit a category', p: 'Some jobs cross electrical, mechanical and power work at once.' },
      { h: 'Five contractors', p: 'Five quotes, five schedules, five invoices and no one to blame.' },
      { h: 'Plans before power', p: 'Larger projects need engineering decided before anyone starts wiring.' },
    ],
    scope: [
      'Electrical work that combines several of our services',
      'Planning and drawings before work starts',
      'Upgrades and replacements',
      'Site assessments',
    ],
    forWho: ['Apartment blocks', 'Offices', 'Hotels', 'Factories and warehouses'],
    process: visitPlan,
    faq: [
      { q: 'My job is not on your list. Can you help?', a: 'Tell us about it. If it is electrical engineering for a building, we will tell you honestly whether it is work we do.' },
      { q: 'Can you handle a whole building?', a: 'Tenex covers electrical installation, lifts, generators, solar PV and solar water heating, so one team can plan them together.' },
    ],
    related: ['electrical-installation', 'generators', 'lift-installation'],
    sig: 'plugs',
  },
];

export const bySlug = (s: string) => {
  const x = services.find((v) => v.slug === s);
  if (!x) throw new Error(`Unknown service ${s}`);
  return x;
};
