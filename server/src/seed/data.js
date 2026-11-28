export const awards = [
  {
    title: 'Young Innovator of the Year',
    track: 'Young Achievers',
    description:
      'For a student who has built something original, from a science fair prototype to an app that solves a real problem at home or school.',
    eligibility: [
      'Nominee must be enrolled in school or a recognised learning programme',
      'Work must be original and created in the last 24 months',
      'A demo, photo or link to the work must be shareable on request',
    ],
    ageGroups: ['8-17'],
  },
  {
    title: 'Social Impact Leader',
    track: 'Social Impact',
    description:
      'Recognises a person whose initiative has measurably improved lives in their community through health, education, sanitation or livelihood work.',
    eligibility: [
      'Initiative has been active for at least 12 months',
      'Impact can be shown with numbers such as people reached or funds raised',
      'Nominee is the founder or a core lead of the initiative',
    ],
    ageGroups: ['18-25', '26-40', '41-60', '60+'],
  },
  {
    title: 'Startup Founder of the Year',
    track: 'Enterprise',
    description:
      'For a founder who took a venture from idea to paying customers and built a team along the way.',
    eligibility: [
      'Company is registered in India and operating for 1 to 7 years',
      'Has paying customers or recurring revenue',
      'Nominee holds a founding role',
    ],
    ageGroups: ['18-25', '26-40', '41-60'],
  },
  {
    title: 'Excellence in Artificial Intelligence',
    track: 'Innovation',
    description:
      'Honours practical, responsible use of AI that reached real users, whether in research, product or public service.',
    eligibility: [
      'Project is deployed or published, not only proposed',
      'Nominee can explain the data and safety practices used',
      'Contribution was made in the last two years',
    ],
    ageGroups: ['18-25', '26-40', '41-60', '60+'],
  },
  {
    title: 'Emerging Artist',
    track: 'Arts & Culture',
    description:
      'For painters, musicians, dancers, filmmakers and writers whose work is finding an audience and a voice of its own.',
    eligibility: [
      'Body of at least five original works or performances',
      'Work has been shown publicly online or offline',
      'Nominee is not represented by a major label or gallery',
    ],
    ageGroups: ['8-17', '18-25', '26-40'],
  },
  {
    title: 'Sporting Spirit Award',
    track: 'Sports',
    description:
      'Celebrates athletes who compete with discipline and lift others, at district, state or national level.',
    eligibility: [
      'Represented a school, club, district or state in the last 18 months',
      'No record of doping or disciplinary violations',
    ],
    ageGroups: ['8-17', '18-25', '26-40'],
  },
  {
    title: 'Lifetime Contribution',
    track: 'Social Impact',
    description:
      'Recognises decades of sustained service to a field, a craft or a community.',
    eligibility: [
      'At least 20 years of documented contribution',
      'Nominated by someone other than the nominee',
    ],
    ageGroups: ['41-60', '60+'],
  },
  {
    title: 'Green Champion',
    track: 'Innovation',
    description:
      'For work that cuts waste, saves water or energy, or restores local ecosystems in a way others can copy.',
    eligibility: [
      'Project has run for at least six months',
      'Environmental outcome can be measured or verified',
    ],
    ageGroups: ['8-17', '18-25', '26-40', '41-60', '60+'],
  },
  {
    title: 'Women in Business',
    track: 'Enterprise',
    description:
      'Honours women founders and leaders building profitable, people-first organisations.',
    eligibility: [
      'Nominee founded or leads a business with at least five employees',
      'Business has operated for two years or more',
    ],
    ageGroups: ['26-40', '41-60', '60+'],
    isActive: false,
  },
];

export const users = [
  { name: 'Riya Menon', email: 'riya@example.com', phone: '9876500011', password: 'User@2026' },
  { name: 'Arjun Kapoor', email: 'arjun@example.com', phone: '9876500022', password: 'User@2026' },
  { name: 'Sana Qureshi', email: 'sana@example.com', phone: '9876500033', password: 'User@2026' },
];

export const nominations = [
  {
    user: 'riya@example.com',
    award: 'Excellence in Artificial Intelligence',
    nominationType: 'self',
    nominee: {
      name: 'Riya Menon',
      email: 'riya@example.com',
      mobile: '9876500011',
      ageGroup: '26-40',
      socialUrl: 'https://www.linkedin.com/in/riya-menon-demo',
      bio: 'I lead a small team that built a Malayalam and Tamil speech-to-text tool now used by 40 rural health workers to log patient visits hands free.',
    },
    status: 'accepted',
    remarks: 'Strong measurable impact. Shortlisted for jury round.',
  },
  {
    user: 'riya@example.com',
    award: 'Young Innovator of the Year',
    nominationType: 'other',
    nominee: {
      name: 'Kabir Menon',
      email: 'kabir.menon@example.com',
      mobile: '9876500044',
      ageGroup: '8-17',
      socialUrl: 'https://www.instagram.com/kabir.builds.demo',
      bio: 'Kabir, 14, designed a low-cost soil moisture sensor from recycled parts that tells his grandfather when to water the family farm.',
    },
    guardian: { name: 'Riya Menon', relation: 'Mother', mobile: '9876500011' },
    status: 'pending',
  },
  {
    user: 'arjun@example.com',
    award: 'Sporting Spirit Award',
    nominationType: 'self',
    nominee: {
      name: 'Arjun Kapoor',
      email: 'arjun@example.com',
      mobile: '9876500022',
      ageGroup: '18-25',
      socialUrl: 'https://www.instagram.com/arjun.runs.demo',
      bio: 'State level 10k runner who coaches 25 children from my neighbourhood every weekend for free and helped three of them reach district finals.',
    },
    status: 'pending',
  },
  {
    user: 'sana@example.com',
    award: 'Emerging Artist',
    nominationType: 'other',
    nominee: {
      name: 'Meher Iyer',
      email: 'meher.iyer@example.com',
      mobile: '9876500055',
      ageGroup: '18-25',
      socialUrl: 'https://www.behance.net/meher-iyer-demo',
      bio: 'Meher paints large murals of everyday street life in Chennai and has had two community exhibitions that raised funds for a local library.',
    },
    status: 'rejected',
    remarks: 'Portfolio link did not open. Please resubmit next season with a working link.',
  },
];
