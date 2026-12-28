// Example connections for the 3D globes. They illustrate how work is coordinated
// and are captioned as such on the page; they are not office or client locations.
const INDIA = [21, 78];
const abroad = { westEurope: [51, 6], eastUS: [40, -78], gulf: [25, 50], seAsia: [3, 104], australia: [-31, 146], japan: [36, 138], eastAfrica: [-1, 37], brazil: [-15, -50], nordics: [60, 17] };
const blue = '#3b7bff';
const cyan = '#12b9d8';
const link = (from, to, color) => ({ from, to, color });

export const heroGlobe = {
  focus: [16, 62],
  arcs: [
    link(INDIA, abroad.westEurope, cyan), link(abroad.gulf, INDIA, blue), link(INDIA, abroad.seAsia, blue), link(abroad.japan, INDIA, cyan),
    link(INDIA, abroad.eastAfrica, cyan), link(abroad.australia, abroad.seAsia, blue), link(abroad.eastUS, abroad.westEurope, blue),
    link(abroad.nordics, abroad.gulf, blue), link(abroad.brazil, abroad.eastUS, cyan), link(abroad.eastAfrica, abroad.westEurope, blue),
  ],
  labels: [
    { at: [52, 34], title: 'Frontend engineer', detail: 'React, accessibility' },
    { at: [31, 50], title: 'Cloud architect', detail: 'AWS, Kubernetes' },
    { at: [-12, 40], title: 'ML engineer', detail: 'Python, PyTorch' },
    { at: [38, 122], title: 'Backend developer', detail: 'Java, Node.js' },
    { at: [-26, 134], title: 'Security analyst', detail: 'SOC, identity' },
    { at: [40, -98], title: 'Data engineer', detail: 'SQL, Spark' },
    { at: [-12, -56], title: 'Mobile developer', detail: 'Flutter, Kotlin' },
  ],
};

export const hiringRoutes = [
  { id: 'into-india', name: 'You are abroad, the team is in India', focus: [18, 58],
    body: 'You want to hire technology professionals in India. We run the search and screening here, arrange interviews in overlapping hours and explain local notice periods and pay structures.',
    settle: 'Own entity, employer of record or contractor',
    arcs: [abroad.westEurope, abroad.gulf, abroad.eastUS, abroad.seAsia, abroad.australia, abroad.nordics].map((p, i) => link(p, INDIA, i % 2 ? blue : cyan)) },
  { id: 'from-india', name: 'You are in India, the skill is elsewhere', focus: [12, 88],
    body: 'The skill is scarce locally, or you need someone in a customer’s market. We extend the search beyond India and coordinate conversations across time zones.',
    settle: 'Work authorisation, local contract and tax',
    arcs: [abroad.westEurope, abroad.japan, abroad.seAsia, abroad.australia, abroad.gulf, abroad.eastAfrica].map((p, i) => link(INDIA, p, i % 2 ? blue : cyan)) },
  { id: 'distributed', name: 'One team, several countries', focus: [22, 30],
    body: 'Your team already works from different places. We recruit for each location against the same standard, so that a senior engineer means the same thing everywhere.',
    settle: 'Shared hours, levels and pay principles',
    arcs: [link(INDIA, abroad.westEurope, cyan), link(abroad.westEurope, abroad.eastUS, blue), link(abroad.eastUS, abroad.brazil, cyan), link(abroad.brazil, abroad.eastAfrica, blue), link(abroad.eastAfrica, INDIA, cyan), link(INDIA, abroad.seAsia, blue), link(abroad.seAsia, abroad.australia, cyan), link(abroad.nordics, abroad.gulf, blue)] },
];
