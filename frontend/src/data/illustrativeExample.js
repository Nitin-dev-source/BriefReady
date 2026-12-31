/**
 * Illustrative UI Preview Data — NOT AI Generated.
 * Used solely when the user explicitly clicks "Load Illustrative Example"
 * so reviewers can preview the full BriefReady workspace layout without running a live AI request.
 */
export const ILLUSTRATIVE_REQUEST = `Hi! We need a fresh website for our local bakery chain (3 shops in Jaipur) ASAP. Customers should be able to see our menu and order cakes online, maybe with same-day delivery? We already have a logo and Instagram photos. Also make it super modern, fast, and easy for our staff to update prices whenever we change them. Budget isn't huge, let's talk about it once you send a plan.`;

export const ILLUSTRATIVE_REQUIREMENTS = [
  {
    id: 'req-c1',
    status: 'confirmed',
    title: 'Website for a 3-location bakery chain',
    explanation:
      'The client explicitly states the website is for a local bakery chain with three shops in Jaipur.',
    evidence: 'a fresh website for our local bakery chain (3 shops in Jaipur)',
  },
  {
    id: 'req-c2',
    status: 'confirmed',
    title: 'Menu display and online cake ordering',
    explanation:
      'Viewing the menu and placing online cake orders are directly requested.',
    evidence: 'Customers should be able to see our menu and order cakes online',
  },
  {
    id: 'req-c3',
    status: 'confirmed',
    title: 'Existing brand assets available',
    explanation: 'The client confirms they can supply a logo and existing Instagram photos.',
    evidence: 'We already have a logo and Instagram photos',
  },
  {
    id: 'req-u1',
    status: 'unclear',
    title: 'Same-day delivery option',
    explanation:
      'Phrased as a tentative question. It is unclear whether delivery logistics, zones, and cut-off times are in scope.',
    evidence: 'maybe with same-day delivery?',
  },
  {
    id: 'req-u2',
    status: 'unclear',
    title: 'Vague quality & timeline wording ("ASAP", "super modern, fast")',
    explanation:
      'Subjective design terms and "ASAP" do not define measurable performance targets or a launch date.',
    evidence: 'super modern, fast',
  },
  {
    id: 'req-u3',
    status: 'unclear',
    title: 'Staff price-update workflow',
    explanation:
      'Staff should update prices, but the desired editing interface, roles, or CMS approach is not specified.',
    evidence: 'easy for our staff to update prices whenever we change them',
  },
  {
    id: 'req-m1',
    status: 'missing',
    title: 'Payment method & checkout requirements',
    explanation:
      'No mention of whether online payment gateways, cash on delivery, or order confirmation notifications are required.',
    evidence: null,
  },
  {
    id: 'req-m2',
    status: 'missing',
    title: 'Target budget range & launch deadline',
    explanation:
      'Budget is described only as "isn\'t huge" with no numeric range or fixed delivery milestone.',
    evidence: null,
  },
  {
    id: 'req-m3',
    status: 'missing',
    title: 'Domain, hosting, and post-launch ownership',
    explanation:
      'No information about existing domain/hosting accounts or ongoing maintenance expectations.',
    evidence: null,
  },
];

export const ILLUSTRATIVE_BRIEF = {
  overview:
    'A responsive website for a local bakery chain with 3 shops in Jaipur, enabling customers to browse the menu and place online cake orders.',
  objectives:
    'Provide a clear online menu, support online cake ordering, and allow staff to update product pricing without developer involvement.',
  scopeAndDeliverables:
    'Public menu pages, online cake ordering flow, and a staff price-update capability. Same-day delivery scope: To be confirmed.',
  functionalRequirements:
    'Menu browsing across 3 locations; online cake ordering; staff-managed price updates. Payment & notification flow: To be confirmed.',
  constraintsAndDeadlines:
    'Client requests launch "ASAP" and notes budget "isn\'t huge". Exact deadline and budget range: To be confirmed.',
  dependencies:
    'Client to supply existing logo files and approved Instagram photography. Domain and hosting access: To be confirmed.',
  acceptanceCriteria: 'To be confirmed',
  unresolvedDecisions:
    'Same-day delivery availability and zones; payment gateway vs. cash on delivery; CMS/editing approach; exact budget and launch date.',
};

export const ILLUSTRATIVE_DELIVERABLES = [
  {
    id: 'del-1',
    title: 'Sitemap & menu structure for 3 Jaipur locations',
    detail: 'Organise cake categories, shop details, and ordering entry points.',
    completed: false,
  },
  {
    id: 'del-2',
    title: 'Responsive UI design using client logo and photos',
    detail: 'Mobile-first menu and cake order pages aligned with bakery branding.',
    completed: false,
  },
  {
    id: 'del-3',
    title: 'Online cake ordering workflow',
    detail: 'Order form/cart flow pending confirmation of payment & delivery rules.',
    completed: false,
  },
  {
    id: 'del-4',
    title: 'Staff price-update interface',
    detail: 'Simple mechanism allowing staff to update menu prices safely.',
    completed: false,
  },
  {
    id: 'del-5',
    title: 'Handover & staff editing guide',
    detail: 'Short walkthrough showing how to update prices and manage incoming orders.',
    completed: false,
  },
];

export const ILLUSTRATIVE_QUESTIONS = [
  {
    id: 'q-h1',
    priority: 'high',
    question: 'What is your realistic budget range and target launch date?',
    context:
      'Knowing exact limits determines whether a lightweight ordering flow or a full e-commerce setup is feasible.',
  },
  {
    id: 'q-h2',
    priority: 'high',
    question: 'How should customers pay for cake orders (online gateway, UPI, or pay on pickup/delivery)?',
    context:
      'Payment integration significantly impacts development effort, compliance, and third-party transaction fees.',
  },
  {
    id: 'q-h3',
    priority: 'high',
    question: 'Is same-day delivery required at launch, or can orders start as in-store pickup only?',
    context:
      'Same-day delivery requires cut-off times, delivery zones, fees, and rider coordination.',
  },
  {
    id: 'q-m1',
    priority: 'medium',
    question: 'Do all 3 Jaipur shops share the same menu and prices, or do they vary by branch?',
    context:
      'Branch-specific inventory or pricing changes the data structure and staff editing workflow.',
  },
  {
    id: 'q-m2',
    priority: 'medium',
    question: 'Who on your team will update prices, and do they need separate login accounts?',
    context: 'Determines whether a simple admin view or multi-user role management is needed.',
  },
  {
    id: 'q-l1',
    priority: 'low',
    question: 'Do you already own a domain name and hosting account, or should we recommend one?',
    context:
      'Helps plan deployment timing and recurring ownership costs before development starts.',
  },
];
