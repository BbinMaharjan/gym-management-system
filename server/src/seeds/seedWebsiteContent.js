require('dotenv').config();
const mongoose = require('mongoose');
const SiteSettings = require('../models/SiteSettings');
const Program = require('../models/Program');
const Trainer = require('../models/Trainer');
const GalleryItem = require('../models/GalleryItem');

const img = (id, w = 1600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

const DEMO_SETTINGS = {
  key: 'site',
  gymName: 'IRONPULSE',
  logo: '',
  favicon: '',
  brandColors: { primary: '#C6FF00', background: '#101110' },
  seo: {
    title: 'IRONPULSE — Premium Gym & Fitness',
    description:
      'Train harder, get stronger. Premium equipment, expert coaches and a community that pushes you further.',
    keywords: 'gym, fitness, personal training, strength training, cardio',
    ogImage: img('1534438327276-14e5300c3a48', 1200),
  },
  contact: {
    phone: '+977 9800000000',
    email: 'hello@ironpulsegym.com',
    address: '123 Fitness Avenue, Kathmandu, Nepal',
    mapEmbedUrl: '',
  },
  openingHours: [
    { days: 'Monday – Friday', hours: '5:00 AM – 10:00 PM' },
    { days: 'Saturday', hours: '6:00 AM – 8:00 PM' },
    { days: 'Sunday', hours: 'Closed' },
  ],
  socialLinks: {
    facebook: 'https://facebook.com',
    instagram: 'https://instagram.com',
    twitter: '',
    youtube: 'https://youtube.com',
    linkedin: '',
    tiktok: '',
  },
  footer: {
    description:
      'A premium fitness destination built for people who show up. Modern equipment, expert coaching, and a community that holds you to a higher standard.',
    copyright: '',
  },
  banner: {
    eyebrow: 'Premium Fitness Club',
    heading: 'TRAIN HARD. LIVE STRONG.',
    subtitle: 'Your strongest self starts here.',
    description:
      'World-class equipment, expert coaches and a community that pushes you past your limits. No shortcuts — just results.',
    primaryCtaText: 'Join Now',
    primaryCtaUrl: '/membership',
    secondaryCtaText: 'Explore Programs',
    secondaryCtaUrl: '/programs',
    image: img('1534438327276-14e5300c3a48', 1920),
  },
  about: {
    eyebrow: 'Who We Are',
    heading: 'BUILT FOR THE ONES WHO NEVER QUIT.',
    description:
      'IRONPULSE is more than a gym. It is a training ground designed to help you become the strongest version of yourself. From your first session to your biggest milestone, every tool, coach and class here exists for one purpose — your progress.',
    mission:
      'To make world-class fitness accessible, motivating and genuinely enjoyable for every member who walks through our doors.',
    vision:
      'To build the most supportive and results-driven fitness community in the city.',
    image: img('1571902943202-507ec2618e8f', 1200),
    secondaryImage: img('1581009146145-b5ef050c2e1e', 900),
    ctaText: 'Learn More About Us',
    ctaUrl: '/about',
    stats: [
      { value: '1200+', label: 'Active Members' },
      { value: '25+', label: 'Expert Coaches' },
      { value: '40+', label: 'Weekly Classes' },
      { value: '10+', label: 'Years of Experience' },
    ],
  },
  whyChooseUs: {
    heading: 'WHY TRAIN WITH US',
    subtitle:
      'Everything you need to train smarter, recover better and stay consistent.',
    items: [
      {
        icon: 'dumbbell',
        title: 'Modern Equipment',
        description:
          'Premium strength, cardio and functional training equipment maintained to the highest standard.',
      },
      {
        icon: 'users',
        title: 'Expert Trainers',
        description:
          'Certified coaches who build personalized programs around your goals and abilities.',
      },
      {
        icon: 'shield',
        title: 'Flexible Membership',
        description:
          'Plans that adapt to your schedule, with no hidden fees and no long-term lock-ins.',
      },
      {
        icon: 'target',
        title: 'Personal Programs',
        description:
          'Goal-based training and nutrition guidance tailored to your fitness level.',
      },
      {
        icon: 'heart',
        title: 'Supportive Community',
        description:
          'A motivating environment where members and coaches push each other to be better.',
      },
      {
        icon: 'clock',
        title: 'Open Long Hours',
        description:
          'Early mornings to late evenings, train whenever it fits your routine.',
      },
    ],
  },
  finalCta: {
    heading: 'YOUR NEXT CHAPTER STARTS TODAY.',
    description:
      'Stop waiting for the right time. Step into the gym, meet our team and start building a stronger you.',
    primaryCtaText: 'Join Now',
    primaryCtaUrl: '/membership',
    secondaryCtaText: 'Contact Us',
    secondaryCtaUrl: '/contact',
    backgroundImage: img('1540497077202-7c8a3999166f', 1920),
  },
  sections: {
    about: true,
    programs: true,
    membership: true,
    trainers: true,
    whyChooseUs: true,
    gallery: true,
    testimonials: true,
    finalCta: true,
  },
};

const DEMO_PROGRAMS = [
  {
    name: 'Strength Training',
    slug: 'strength-training',
    description:
      'Build raw strength and muscle with progressive barbell and dumbbell programming.',
    details:
      'Our strength training program focuses on compound lifts, progressive overload and proper technique. Sessions combine squat, bench, deadlift and accessory work with coaching feedback to help you lift heavier and safer.',
    image: img('1581009146145-b5ef050c2e1e'),
    order: 1,
  },
  {
    name: 'Personal Training',
    slug: 'personal-training',
    description:
      'One-on-one coaching built entirely around your goals, schedule and body.',
    details:
      'Work with a dedicated coach who assesses your movement, designs your plan, tracks your progress and keeps you accountable. Ideal for beginners and anyone chasing a specific performance target.',
    image: img('1571019613454-1cb2f99b2d8b'),
    order: 2,
  },
  {
    name: 'Cardio Conditioning',
    slug: 'cardio-conditioning',
    description:
      'High-energy sessions that improve endurance, heart health and overall fitness.',
    details:
      'From HIIT intervals to steady-state endurance work, our cardio conditioning sessions are designed to elevate your fitness and keep workouts exciting.',
    image: img('1538805060514-97d9cc17730c'),
    order: 3,
  },
  {
    name: 'Functional Fitness',
    slug: 'functional-fitness',
    description:
      'Train movement patterns that make everyday life and sport feel easier.',
    details:
      'Kettlebells, sleds, battle ropes and bodyweight circuits improve mobility, stability and power in a fun, fast-paced group setting.',
    image: img('1517836357463-d25dfeac3438'),
    order: 4,
  },
  {
    name: 'Group Training',
    slug: 'group-training',
    description:
      'Motivating team workouts led by energetic coaches in a community atmosphere.',
    details:
      'Small and large group classes combining strength and conditioning elements. Great for accountability, energy and meeting fellow members.',
    image: img('1549060279-7e168fcee0c2'),
    order: 5,
  },
  {
    name: 'Weight Loss',
    slug: 'weight-loss',
    description:
      'Structured training and habit coaching to help you lose fat sustainably.',
    details:
      'A blend of strength and cardio sessions paired with practical nutrition guidance and progress tracking, designed for lasting results.',
    image: img('1571388208497-71bedc66e932'),
    order: 6,
  },
];

const DEMO_TRAINERS = [
  {
    name: 'Alex Morgan',
    specialization: 'Strength & Conditioning',
    experience: '8+ years',
    bio: 'Alex has coached athletes and everyday lifters to national-level strength competitions. His approach blends smart programming with technique-first coaching.',
    image: img('1567013127542-490d757e51fc', 900),
    socialLinks: { instagram: 'https://instagram.com', linkedin: '' },
    order: 1,
  },
  {
    name: 'Maya Collins',
    specialization: 'Personal Training & Mobility',
    experience: '6+ years',
    bio: 'Maya specializes in helping beginners build confidence in the gym and guiding members through injury-safe mobility and movement work.',
    image: img('1594381898411-846e7d193883', 900),
    socialLinks: { instagram: 'https://instagram.com', linkedin: '' },
    order: 2,
  },
  {
    name: 'Daniel Reyes',
    specialization: 'HIIT & Functional Fitness',
    experience: '7+ years',
    bio: 'Daniel brings high energy to every session, mixing functional movement with conditioning to build resilient, athletic bodies.',
    image: img('1568602471122-7832951cc4c5', 900),
    socialLinks: { instagram: 'https://instagram.com', twitter: '' },
    order: 3,
  },
  {
    name: 'Sara Bennett',
    specialization: 'Weight Loss & Nutrition',
    experience: '5+ years',
    bio: 'Sara combines sustainable nutrition coaching with strength training to help members transform their habits as well as their fitness.',
    image: img('1573496359142-b8d87734a5a2', 900),
    socialLinks: { instagram: 'https://instagram.com', linkedin: '' },
    order: 4,
  },
];

const DEMO_GALLERY = [
  {
    title: 'Main Training Floor',
    category: 'Gym Interior',
    image: img('1534438327276-14e5300c3a48'),
    order: 1,
  },
  {
    title: 'Strength Zone',
    category: 'Equipment',
    image: img('1540497077202-7c8a3999166f'),
    order: 2,
  },
  {
    title: 'Cardio Area',
    category: 'Equipment',
    image: img('1571902943202-507ec2618e8f'),
    order: 3,
  },
  {
    title: 'Group Session',
    category: 'Workout Sessions',
    image: img('1517836357463-d25dfeac3438'),
    order: 4,
  },
  {
    title: 'Functional Turf',
    category: 'Training Area',
    image: img('1549060279-7e168fcee0c2'),
    order: 5,
  },
  {
    title: 'Free Weights',
    category: 'Equipment',
    image: img('1581009146145-b5ef050c2e1e'),
    order: 6,
  },
];

const seedWebsiteContent = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is required');
    }
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
    console.log('MongoDB connected for website seeding');

    const existingSettings = await SiteSettings.findOne({ key: 'site' });
    if (!existingSettings) {
      await SiteSettings.create(DEMO_SETTINGS);
      console.log('Website settings created');
    } else {
      console.log('Website settings already exist — skipped');
    }

    if ((await Program.countDocuments()) === 0) {
      await Program.insertMany(DEMO_PROGRAMS);
      console.log(`Seeded ${DEMO_PROGRAMS.length} programs`);
    } else {
      console.log('Programs already exist — skipped');
    }

    if ((await Trainer.countDocuments()) === 0) {
      await Trainer.insertMany(DEMO_TRAINERS);
      console.log(`Seeded ${DEMO_TRAINERS.length} trainers`);
    } else {
      console.log('Trainers already exist — skipped');
    }

    if ((await GalleryItem.countDocuments()) === 0) {
      await GalleryItem.insertMany(DEMO_GALLERY);
      console.log(`Seeded ${DEMO_GALLERY.length} gallery images`);
    } else {
      console.log('Gallery already exists — skipped');
    }

    console.log(
      'Testimonials are not seeded — add real member testimonials from the admin panel.'
    );
    console.log('Membership plans are not seeded — use existing plans from the admin panel.');
  } catch (err) {
    console.error('Website seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
};

seedWebsiteContent();
