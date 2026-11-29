import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { readFileSync } from 'node:fs';
import { Prisma, PrismaClient } from '../src/generated/prisma/client.js';
import { postgresConfig } from '../src/app/lib/databaseConfig.js';

dotenv.config({ quiet: true });

const prisma = new PrismaClient({ adapter: new PrismaPg(postgresConfig(process.env.DATABASE_URL!)) });

const readData = <T>(file: string) => JSON.parse(readFileSync(new URL(`./data/${file}`, import.meta.url), 'utf8')) as T;

interface ProjectDetails {
  client: string | null;
  budget: Prisma.InputJsonValue | null;
  location: Prisma.InputJsonValue | null;
  sector: Prisma.InputJsonValue | null;
  completedAt: string | null;
  content: Prisma.InputJsonValue | null;
}

// Article text and project info live in JSON files because they are far longer than the rest of the seed
const projectDetails = readData<Record<string, ProjectDetails>>('project-details.json');
const serviceDetails = readData<Record<string, { content: Prisma.InputJsonValue; faqs: Prisma.InputJsonValue }>>('service-details.json');
const caseStudies = readData<Prisma.CaseStudyCreateManyInput[]>('case-studies.json');

const detailsFor = (slug: string) => {
  const details = projectDetails[slug];
  if (!details) throw new Error(`No project details for ${slug}`);
  return {
    client: details.client,
    budget: details.budget ?? undefined,
    location: details.location ?? undefined,
    sector: details.sector ?? undefined,
    completedAt: details.completedAt,
    content: details.content ?? undefined,
  };
};

const t = (en: string, bn: string) => ({ en, bn });
const ordered = <T extends object>(rows: T[]) => rows.map((row, sortOrder) => ({ ...row, sortOrder }));

const ecommerce = t('E-commerce Website', 'ই-কমার্স ওয়েবসাইট');

const services = ordered([
  {
    slug: 'custom-website-design',
    title: t('Custom Website Design', 'কাস্টম ওয়েবসাইট ডিজাইন'),
    description: t(
      'Custom-built websites designed specifically for your brand, ensuring modern design, high performance, and a seamless user experience.',
      'আপনার ব্র্যান্ডের জন্য আলাদাভাবে তৈরি ওয়েবসাইট, যেখানে থাকে আধুনিক ডিজাইন, দ্রুত পারফরম্যান্স আর সহজ ইউজার এক্সপেরিয়েন্স।',
    ),
    image: '/images/services/custom-website.webp',
  },
  {
    slug: 'ecommerce-development',
    title: t('E-commerce Development', 'ই-কমার্স ডেভেলপমেন্ট'),
    description: t(
      'Custom e-commerce websites designed to help businesses sell products online with secure payments and a smooth shopping experience.',
      'নিরাপদ পেমেন্ট আর সহজ কেনাকাটার অভিজ্ঞতাসহ কাস্টম ই-কমার্স ওয়েবসাইট, যা আপনার ব্যবসাকে অনলাইনে পণ্য বিক্রিতে সাহায্য করে।',
    ),
    image: '/images/services/ecommerce.webp',
  },
  {
    slug: 'business-website-optimization',
    title: t('Business Website Optimization', 'বিজনেস ওয়েবসাইট অপটিমাইজেশন'),
    description: t(
      "Improve your website's speed, performance, security, and user experience to deliver better results and higher conversions.",
      'আপনার ওয়েবসাইটের গতি, পারফরম্যান্স, নিরাপত্তা ও ইউজার এক্সপেরিয়েন্স উন্নত করুন, যাতে ফলাফল ও কনভার্সন দুটোই বাড়ে।',
    ),
    image: '/images/services/optimization.webp',
  },
]);

const project = (name: string, image: string, slug: string, category = ecommerce, isFeatured = true) => ({
  slug,
  name,
  image: `/images/projects/${image}.webp`,
  category,
  isFeatured,
  ...detailsFor(slug),
});

// Demo projects for fictional clients. Replace them under Portfolio in the admin panel.
const projects = ordered([
  project('GreenLeaf Organics', 'greenleaf-organics', 'greenleaf-organics-ecommerce-website', ecommerce),
  project('Medina Fashion House', 'medina-fashion-house', 'medina-fashion-house-online-store', t('Online Clothing Store', 'অনলাইন পোশাকের স্টোর')),
  project('BrightPath Academy', 'brightpath-academy', 'brightpath-academy-school-website', t('School Website', 'স্কুল ওয়েবসাইট')),
  project('CareFirst Dental Clinic', 'carefirst-dental', 'carefirst-dental-clinic-website', t('Business Website', 'বিজনেস ওয়েবসাইট')),
  project('SwiftRide Courier', 'swiftride-courier', 'swiftride-courier-landing-page', t('Landing Page', 'ল্যান্ডিং পেজ')),
  project('UrbanNest Interiors', 'urbannest-interiors', 'urbannest-interiors-website', t('Business Website', 'বিজনেস ওয়েবসাইট')),
]);

// Demo reviews: message screenshots from the fictional clients above. Video reviews are added from the admin panel.
const review = (name: string, slug: string, role: { en: string; bn: string }) => ({
  kind: 'RESULT' as const,
  name,
  role,
  avatar: `/images/avatars/${slug}.webp`,
  image: `/images/reviews/${slug}.webp`,
});

const testimonials = ordered([
  review('Farhan Kabir', 'farhan-kabir', t('Owner, GreenLeaf Organics', 'মালিক, GreenLeaf Organics')),
  review('Sadia Islam', 'sadia-islam', t('Founder, Medina Fashion House', 'প্রতিষ্ঠাতা, Medina Fashion House')),
  review('Dr. Rezaul Karim', 'rezaul-karim', t('CareFirst Dental Clinic', 'CareFirst Dental Clinic')),
  review('Nabila Hossain', 'nabila-hossain', t('Principal, BrightPath Academy', 'অধ্যক্ষ, BrightPath Academy')),
]);

const consultationButton = { en: 'Book A Free Consultation', bn: 'ফ্রি পরামর্শ বুক করুন' };

const outcomeCards = ordered([
  {
    eyebrow: { en: 'Growth', bn: 'প্রবৃদ্ধি' },
    title: { en: 'Get More Customers', bn: 'আরও গ্রাহক পান' },
    description: {
      en: 'Turn more visitors into real inquiries, bookings, and sales with a conversion-focused website built around your customers and business goals.',
      bn: 'আপনার গ্রাহক ও ব্যবসার লক্ষ্য মাথায় রেখে তৈরি কনভার্সন-কেন্দ্রিক ওয়েবসাইটের মাধ্যমে আরও ভিজিটরকে সত্যিকারের ইনকোয়ারি, বুকিং ও বিক্রিতে রূপান্তর করুন।',
    },
    points: [
      { en: 'Reach the right audience', bn: 'সঠিক গ্রাহকের কাছে পৌঁছান' },
      { en: 'Generate qualified leads', bn: 'মানসম্মত লিড তৈরি করুন' },
      { en: 'Increase inquiries and bookings', bn: 'ইনকোয়ারি ও বুকিং বাড়ান' },
      { en: 'Convert more visitors into customers', bn: 'আরও ভিজিটরকে গ্রাহকে পরিণত করুন' },
    ],
    image: '/images/outcome-cards/get-more-customers.webp',
    buttonLabel: consultationButton,
    buttonUrl: '#contact',
  },
  {
    eyebrow: { en: 'Trust', bn: 'আস্থা' },
    title: { en: 'Build Customer Trust', bn: 'গ্রাহকের আস্থা গড়ুন' },
    description: {
      en: 'Create a strong and professional online presence that gives customers the confidence to choose your business over competitors.',
      bn: 'একটি শক্তিশালী ও পেশাদার অনলাইন উপস্থিতি গড়ে তুলুন, যা দেখে গ্রাহক প্রতিযোগীদের বদলে আপনার ব্যবসাকেই বেছে নিতে ভরসা পান।',
    },
    points: [
      { en: 'Present a professional brand', bn: 'পেশাদার ব্র্যান্ড হিসেবে নিজেকে তুলে ধরুন' },
      { en: 'Showcase services clearly', bn: 'সার্ভিসগুলো পরিষ্কারভাবে দেখান' },
      { en: 'Build credibility with real proof', bn: 'বাস্তব প্রমাণ দিয়ে বিশ্বাসযোগ্যতা গড়ুন' },
      { en: 'Create a consistent customer experience', bn: 'গ্রাহককে একই মানের অভিজ্ঞতা দিন' },
    ],
    image: '/images/outcome-cards/build-customer-trust.webp',
    buttonLabel: consultationButton,
    buttonUrl: '#contact',
  },
  {
    eyebrow: { en: 'Automation', bn: 'অটোমেশন' },
    title: { en: 'Manage Work Smarter', bn: 'স্মার্টভাবে কাজ সামলান' },
    description: {
      en: 'Reduce repetitive manual work by connecting customer inquiries, bookings, sales, and daily operations through one organized digital system.',
      bn: 'গ্রাহকের ইনকোয়ারি, বুকিং, বিক্রি ও দৈনন্দিন কাজ একটি গোছানো ডিজিটাল সিস্টেমে যুক্ত করে বারবার করা হাতের কাজ কমান।',
    },
    points: [
      { en: 'Automate repetitive tasks', bn: 'বারবার করা কাজ অটোমেট করুন' },
      { en: 'Manage leads and inquiries', bn: 'লিড ও ইনকোয়ারি সামলান' },
      { en: 'Organize business information', bn: 'ব্যবসার তথ্য গুছিয়ে রাখুন' },
      { en: 'Save time for important work', bn: 'জরুরি কাজের জন্য সময় বাঁচান' },
    ],
    image: '/images/outcome-cards/manage-work-smarter.webp',
    buttonLabel: consultationButton,
    buttonUrl: '#contact',
  },
  {
    eyebrow: { en: 'Analytics', bn: 'অ্যানালিটিক্স' },
    title: { en: 'Track and Improve Sales', bn: 'বিক্রি ট্র্যাক করুন ও বাড়ান' },
    description: {
      en: 'Understand what brings customers to your business, which campaigns generate results, and where you can improve your sales process.',
      bn: 'কী দেখে গ্রাহক আপনার কাছে আসছেন, কোন ক্যাম্পেইন ফল দিচ্ছে এবং বিক্রির প্রক্রিয়ায় কোথায় উন্নতি করা যায়, তা বুঝে নিন।',
    },
    points: [
      { en: 'Track customer actions', bn: 'গ্রাহকের কার্যক্রম ট্র্যাক করুন' },
      { en: 'Measure marketing performance', bn: 'মার্কেটিংয়ের ফলাফল মাপুন' },
      { en: 'Identify growth opportunities', bn: 'প্রবৃদ্ধির সুযোগ খুঁজে নিন' },
      { en: 'Make decisions with real data', bn: 'বাস্তব তথ্য দেখে সিদ্ধান্ত নিন' },
    ],
    image: '/images/outcome-cards/track-and-improve-sales.webp',
    buttonLabel: consultationButton,
    buttonUrl: '#contact',
  },
]);

const deliveryStories = ordered([
  {
    title: t('Project Agreement', 'প্রজেক্ট চুক্তি'),
    caption: t('Clear Scope', 'স্পষ্ট পরিকল্পনা'),
    image: '/images/delivery/story-01.webp',
  },
  {
    title: t('On-Site Meeting', 'সরাসরি মিটিং'),
    caption: t('Face To Face', 'মুখোমুখি আলোচনা'),
    image: '/images/delivery/story-02.webp',
  },
  {
    title: t('Project Handover', 'প্রজেক্ট হস্তান্তর'),
    caption: t('Delivered In Person', 'সরাসরি হস্তান্তর'),
    image: '/images/delivery/story-03.webp',
  },
  {
    title: t('Long-Term Partner', 'দীর্ঘমেয়াদি পার্টনার'),
    caption: t('Support After Launch', 'লঞ্চের পরও সাপোর্ট'),
    image: '/images/delivery/story-04.webp',
  },
]);

const technologies = ordered(readData<Prisma.TechnologyCreateManyInput[]>('technologies.json'));

const pricingPlans = ordered([
  {
    slug: 'free',
    name: t('Free', 'ফ্রি'),
    tagline: t('For businesses planning their next step', 'যেসব ব্যবসা পরবর্তী পদক্ষেপ পরিকল্পনা করছে তাদের জন্য'),
    price: 0,
    features: [
      t('Free 15-minute call', '১৫ মিনিটের ফ্রি কল'),
      t('Review of your business goals', 'আপনার ব্যবসার লক্ষ্য পর্যালোচনা'),
      t('Clear plan, scope, and cost', 'স্পষ্ট পরিকল্পনা, পরিধি ও খরচ'),
      t('No obligation', 'কোনো বাধ্যবাধকতা নেই'),
    ],
  },
  {
    slug: 'starter',
    name: t('Starter', 'স্টার্টার'),
    tagline: t('Perfect for startups & small businesses', 'স্টার্টআপ ও ছোট ব্যবসার জন্য উপযুক্ত'),
    badge: t('Best Value', 'সেরা ভ্যালু'),
    price: 19,
    priceLabel: t('Starting', 'থেকে শুরু'),
    isFeatured: true,
    features: [
      t('Custom website design', 'কাস্টম ওয়েবসাইট ডিজাইন'),
      t('Up to 10 responsive pages', 'সর্বোচ্চ ১০টি রেসপন্সিভ পেজ'),
      t('SEO-ready structure', 'SEO-বান্ধব কাঠামো'),
      t('Unlimited revisions (within scope)', 'আনলিমিটেড রিভিশন (স্কোপের মধ্যে)'),
      t('30-day post-launch support', 'লঞ্চের পর ৩০ দিনের সাপোর্ট'),
    ],
  },
  {
    slug: 'production',
    name: t('Production', 'প্রোডাকশন'),
    tagline: t('For scaling brands with performance', 'পারফরম্যান্স নিয়ে এগিয়ে যেতে চাওয়া ব্র্যান্ডের জন্য'),
    price: 199,
    priceLabel: t('Starting', 'থেকে শুরু'),
    // The owner keeps three plans on the site. This one stays in the admin panel, hidden, in case it comes back.
    isActive: false,
    features: [
      t('Conversion-focused UX design', 'কনভার্সন-কেন্দ্রিক UX ডিজাইন'),
      t('Up to 25 responsive pages', 'সর্বোচ্চ ২৫টি রেসপন্সিভ পেজ'),
      t('CMS integration (WordPress/Laravel)', 'CMS ইন্টিগ্রেশন (WordPress/Laravel)'),
      t('Third-party integrations included', 'থার্ড-পার্টি ইন্টিগ্রেশন অন্তর্ভুক্ত'),
      t('120-day post-launch support', 'লঞ্চের পর ১২০ দিনের সাপোর্ট'),
    ],
  },
  {
    slug: 'enterprise',
    name: t('Enterprise', 'এন্টারপ্রাইজ'),
    tagline: t('For advanced, large-scale platforms', 'উন্নত ও বড় পরিসরের প্ল্যাটফর্মের জন্য'),
    price: 1999,
    priceLabel: t('Starting', 'থেকে শুরু'),
    features: [
      t('Fully custom with advanced features', 'উন্নত ফিচারসহ সম্পূর্ণ কাস্টম'),
      t('Unlimited pages & deep functionality', 'আনলিমিটেড পেজ ও গভীর ফাংশনালিটি'),
      t('API & system integrations', 'API ও সিস্টেম ইন্টিগ্রেশন'),
      t('High-level performance optimization', 'উচ্চমানের পারফরম্যান্স অপটিমাইজেশন'),
      t('200-day premium support', '২০০ দিনের প্রিমিয়াম সাপোর্ট'),
    ],
  },
]);

const faqs = ordered([
  {
    question: t('What does Niyamah Tech Operations specialize in?', 'Niyamah Tech Operations মূলত কী নিয়ে কাজ করে?'),
    answer: t(
      'We design and develop custom websites, e-commerce stores, and web applications, and we add automation, AI, and tracking so your website supports marketing, sales, and daily operations.',
      'আমরা কাস্টম ওয়েবসাইট, ই-কমার্স স্টোর ও ওয়েব অ্যাপ্লিকেশন ডিজাইন ও ডেভেলপ করি। পাশাপাশি অটোমেশন, AI ও ট্র্যাকিং যুক্ত করি, যাতে আপনার ওয়েবসাইট মার্কেটিং, বিক্রি ও দৈনন্দিন কাজে সাহায্য করে।',
    ),
  },
  {
    question: t('Do you work with small businesses and startups?', 'আপনারা কি ছোট ব্যবসা ও স্টার্টআপের সাথে কাজ করেন?'),
    answer: t(
      'Yes. The Starter plan is built for startups and small businesses, and you can move to a larger plan as your business grows.',
      'হ্যাঁ। স্টার্টার প্ল্যানটি স্টার্টআপ ও ছোট ব্যবসার জন্যই তৈরি, আর ব্যবসা বড় হলে আপনি বড় প্ল্যানে যেতে পারবেন।',
    ),
  },
  {
    question: t('How long does a typical project take?', 'একটি প্রজেক্ট শেষ হতে সাধারণত কত সময় লাগে?'),
    answer: t(
      'It depends on pages, features, and design requirements. You get a clear timeline after the first meeting, before any work starts.',
      'এটি পেজ, ফিচার ও ডিজাইনের চাহিদার উপর নির্ভর করে। প্রথম মিটিংয়ের পর, কাজ শুরুর আগেই আপনি একটি স্পষ্ট সময়সূচি পেয়ে যাবেন।',
    ),
  },
  {
    question: t('How is the final price decided?', 'চূড়ান্ত মূল্য কীভাবে ঠিক হয়?'),
    answer: t(
      'Package prices are starting prices. The final cost depends on features, pages, design quality, and business requirements, and we confirm it with you before the project begins.',
      'প্যাকেজের মূল্যগুলো শুরুর মূল্য। চূড়ান্ত খরচ নির্ভর করে ফিচার, পেজ, ডিজাইনের মান ও ব্যবসার চাহিদার উপর, এবং প্রজেক্ট শুরুর আগেই আমরা তা আপনার সাথে নিশ্চিত করি।',
    ),
  },
  {
    question: t('What do you need from me to get started?', 'শুরু করতে আপনাদের আমার কাছ থেকে কী কী লাগবে?'),
    answer: t(
      'A short conversation about your business and goals is enough to begin. If you have a logo, content, or examples you like, share them and we will guide you through the rest.',
      'শুরু করার জন্য আপনার ব্যবসা ও লক্ষ্য নিয়ে একটি ছোট আলোচনাই যথেষ্ট। লোগো, কনটেন্ট বা পছন্দের কোনো উদাহরণ থাকলে শেয়ার করুন, বাকিটা আমরা দেখিয়ে দেব।',
    ),
  },
  {
    question: t('What happens after my website goes live?', 'ওয়েবসাইট লাইভ হওয়ার পর কী হবে?'),
    answer: t(
      'Every paid plan includes post-launch support: 30 days on Starter, 120 days on Production, and 200 days on Enterprise.',
      'প্রতিটি পেইড প্ল্যানে লঞ্চের পর সাপোর্ট আছে: স্টার্টারে ৩০ দিন, প্রোডাকশনে ১২০ দিন এবং এন্টারপ্রাইজে ২০০ দিন।',
    ),
  },
]);

// Demo team members. Replace them under Team in the admin panel.
const team = ordered([
  { name: t('Arif Rahman', 'আরিফ রহমান'), role: t('Founder & CEO', 'প্রতিষ্ঠাতা ও সিইও'), photo: '/images/team/arif-rahman.webp' },
  { name: t('Nusrat Jahan', 'নুসরাত জাহান'), role: t('Head of Design', 'হেড অব ডিজাইন'), photo: '/images/team/nusrat-jahan.webp' },
  { name: t('Tanvir Hasan', 'তানভীর হাসান'), role: t('Lead Developer', 'লিড ডেভেলপার'), photo: '/images/team/tanvir-hasan.webp' },
  { name: t('Mim Akter', 'মীম আক্তার'), role: t('Project Manager', 'প্রজেক্ট ম্যানেজার'), photo: '/images/team/mim-akter.webp' },
]);

const clients = ordered(
  [
    ['GreenLeaf Organics', 'greenleaf-organics.webp'],
    ['Medina Fashion House', 'medina-fashion.webp'],
    ['BrightPath Academy', 'brightpath-academy.webp'],
    ['CareFirst Dental Clinic', 'carefirst-dental.webp'],
    ['SwiftRide Courier', 'swiftride.webp'],
    ['UrbanNest Interiors', 'urbannest.webp'],
  ].map(([name, logo]) => ({ name: name!, logo: `/images/clients/${logo}` })),
);

const products = ordered([
  {
    slug: 'restaurant-website-template',
    name: t('Restaurant Website Template', 'রেস্টুরেন্ট ওয়েবসাইট টেমপ্লেট'),
    summary: t(
      'A ready-made restaurant website with a menu, photo gallery, table booking and WhatsApp ordering.',
      'মেনু, ছবির গ্যালারি, টেবিল বুকিং ও হোয়াটসঅ্যাপ অর্ডারসহ রেডিমেড রেস্টুরেন্ট ওয়েবসাইট।',
    ),
    image: '/images/products/restaurant-website-template.webp',
    type: 'website-template',
    category: 'business-corporate',
    pricing: 'PAID',
    price: 49,
    isFeatured: true,
  },
  {
    slug: 'clinic-booking-starter',
    name: t('Clinic Booking Starter', 'ক্লিনিক বুকিং স্টার্টার'),
    summary: t(
      'Appointment booking for clinics and salons, with reminders and a simple dashboard for staff.',
      'ক্লিনিক ও সেলুনের জন্য অ্যাপয়েন্টমেন্ট বুকিং, রিমাইন্ডার আর স্টাফদের জন্য সহজ ড্যাশবোর্ডসহ।',
    ),
    image: '/images/products/clinic-booking-starter.webp',
    type: 'custom-software',
    category: 'management-systems',
    pricing: 'CONTACT',
  },
]);

const H = (text: string) => ({ type: 'heading', text });
const P = (text: string) => ({ type: 'paragraph', text });
const L = (...items: string[]) => ({ type: 'list', items });

const blogPosts = [
  {
    slug: 'website-speed-checklist',
    title: t('A 10-point checklist for a faster business website', 'দ্রুত বিজনেস ওয়েবসাইটের জন্য ১০টি চেকলিস্ট'),
    excerpt: t(
      'Slow pages lose customers. These ten checks find the usual causes in an afternoon.',
      'ধীর পেজ গ্রাহক হারায়। এই দশটি চেক এক বিকেলেই সাধারণ কারণগুলো খুঁজে দেয়।',
    ),
    content: {
      en: [
        P('Most visitors leave a page that takes more than three seconds to load. The good news: the usual causes are easy to find.'),
        H('The checklist'),
        L('Compress images and serve WebP', 'Load only the fonts you use', 'Remove unused plugins and scripts', 'Use a CDN close to your customers', 'Cache pages that rarely change', 'Lazy-load images below the fold', 'Keep the first screen simple', 'Test on a mid-range phone, not only a laptop', 'Watch your Core Web Vitals monthly', 'Ask for help when the numbers stay red'),
        P('Start with images: on most small business sites they are more than half of the page weight.'),
      ],
      bn: [
        P('বেশিরভাগ ভিজিটর তিন সেকেন্ডের বেশি লোড নেওয়া পেজ ছেড়ে চলে যান। ভালো খবর হলো, সাধারণ কারণগুলো সহজেই খুঁজে পাওয়া যায়।'),
        H('চেকলিস্ট'),
        L('ছবি কমপ্রেস করুন ও WebP ব্যবহার করুন', 'শুধু যে ফন্ট লাগে সেটাই লোড করুন', 'অপ্রয়োজনীয় প্লাগইন ও স্ক্রিপ্ট সরান', 'গ্রাহকের কাছাকাছি CDN ব্যবহার করুন', 'কম বদলানো পেজ ক্যাশ করুন', 'নিচের ছবিগুলো দেরিতে লোড করুন', 'প্রথম স্ক্রিন সহজ রাখুন', 'শুধু ল্যাপটপে নয়, মাঝারি মানের ফোনে টেস্ট করুন', 'প্রতি মাসে Core Web Vitals দেখুন', 'সংখ্যা লাল থাকলে সাহায্য নিন'),
        P('ছবি দিয়ে শুরু করুন: বেশিরভাগ ছোট ব্যবসার সাইটে পেজের অর্ধেকের বেশি ওজনই ছবির।'),
      ],
    },
    cover: '/images/blog/website-speed-checklist.webp',
    coverAlt: t('A speed score of 98 next to a checklist', 'চেকলিস্টের পাশে ৯৮ স্পিড স্কোর'),
    tags: 'performance, seo',
    category: t('Performance', 'পারফরম্যান্স'),
    publishedAt: new Date('2026-11-10T09:00:00.000Z'),
  },
  {
    slug: 'planning-your-first-online-store',
    title: t('Planning your first online store in Bangladesh', 'বাংলাদেশে আপনার প্রথম অনলাইন স্টোরের পরিকল্পনা'),
    excerpt: t(
      'Products, payments, delivery and the admin panel: what to decide before the design starts.',
      'পণ্য, পেমেন্ট, ডেলিভারি ও অ্যাডমিন প্যানেল: ডিজাইন শুরুর আগে যা ঠিক করবেন।',
    ),
    content: {
      en: [
        P('An online store is more than a website. Before the first design, decide how customers will pay, how orders reach them and who updates the products.'),
        H('Four decisions to make first'),
        L('Which products launch first, with photos and prices ready', 'Payment: cash on delivery, bKash, Nagad or cards', 'Delivery partners and charges inside and outside the city', 'Who on your team updates stock and prices'),
        P('With these answers the design and build move quickly, and the store is ready to sell on day one.'),
      ],
      bn: [
        P('অনলাইন স্টোর শুধু একটি ওয়েবসাইট নয়। প্রথম ডিজাইনের আগেই ঠিক করুন গ্রাহক কীভাবে পেমেন্ট করবেন, অর্ডার কীভাবে পৌঁছাবে আর পণ্য কে আপডেট করবেন।'),
        H('প্রথমে চারটি সিদ্ধান্ত'),
        L('কোন পণ্য দিয়ে শুরু, ছবি ও দামসহ', 'পেমেন্ট: ক্যাশ অন ডেলিভারি, বিকাশ, নগদ বা কার্ড', 'শহরের ভেতরে ও বাইরে ডেলিভারি পার্টনার ও চার্জ', 'টিমের কে স্টক ও দাম আপডেট করবেন'),
        P('এই উত্তরগুলো থাকলে ডিজাইন ও ডেভেলপমেন্ট দ্রুত এগোয়, আর স্টোর প্রথম দিন থেকেই বিক্রির জন্য তৈরি থাকে।'),
      ],
    },
    cover: '/images/blog/first-online-store.webp',
    coverAlt: t('An online store on a laptop and a phone', 'ল্যাপটপ ও ফোনে একটি অনলাইন স্টোর'),
    tags: 'e-commerce',
    category: t('E-commerce', 'ই-কমার্স'),
    publishedAt: new Date('2026-11-20T09:00:00.000Z'),
  },
].map((post) => ({ ...post, status: 'PUBLISHED' as const, authorName: 'Niyamah Tech Operations' }));

const pages = [
  {
    slug: 'privacy-policy',
    language: 'both',
    title: t('Privacy Policy', 'প্রাইভেসি পলিসি'),
    summary: t('How Niyamah Tech Operations collects and uses your information.', 'Niyamah Tech Operations কীভাবে আপনার তথ্য সংগ্রহ ও ব্যবহার করে।'),
    content: {
      en: [
        P('This is a sample privacy policy for the demo site. Replace it under Website → Pages before going live.'),
        H('What we collect'),
        L('Your name, email and phone number when you send an inquiry', 'Messages you send through the contact form or chat', 'Basic, anonymous usage statistics'),
        H('How we use it'),
        P('We use your details only to reply to you and to deliver the work you ask for. We never sell your information.'),
        H('Contact'),
        P('Questions about your data? Write to hello@niyamah.com.'),
      ],
      bn: [
        P('এটি ডেমো সাইটের একটি নমুনা প্রাইভেসি পলিসি। লাইভ করার আগে Website → Pages থেকে বদলে নিন।'),
        H('আমরা যা সংগ্রহ করি'),
        L('ইনকোয়ারি পাঠালে আপনার নাম, ইমেইল ও ফোন নম্বর', 'কন্টাক্ট ফর্ম বা চ্যাটে পাঠানো বার্তা', 'সাধারণ, পরিচয়হীন ব্যবহারের পরিসংখ্যান'),
        H('আমরা যেভাবে ব্যবহার করি'),
        P('আপনার তথ্য শুধু আপনাকে উত্তর দিতে ও আপনার চাওয়া কাজ করতে ব্যবহার করি। আমরা কখনো আপনার তথ্য বিক্রি করি না।'),
        H('যোগাযোগ'),
        P('আপনার তথ্য নিয়ে প্রশ্ন থাকলে hello@niyamah.com-এ লিখুন।'),
      ],
    },
    inFooter: true,
  },
];

// Site settings: the contact details, brand, pictures, menus and options the website reads. All demo values,
// changed under Contact & Links, Brand, Images and Menu & Footer in the admin panel.
const both = (en: string, bn: string) => ({ en, bn });
const siteSettings: Record<string, Prisma.InputJsonValue> = {
  contact: {
    email: 'hello@niyamah.com',
    phoneLocal: '01700-000000',
    phoneBdLabel: '+880 1700-000000',
    phoneItLabel: '',
    whatsappNumber: '8801700000000',
    facebook: 'https://www.facebook.com/niyamahtech',
    instagram: 'https://www.instagram.com/niyamahtech/',
    privacy: 'https://niyamah.com/en/privacy-policy',
    tradeLicense: '',
    dbid: '',
  },
  brand: {
    siteName: 'Niyamah Tech Operations',
    primaryColor: '#3cb371',
    logoOnDark: '/images/brand/logo-white.png',
    logoOnLight: '/images/brand/logo-dark.png',
    favicon: '/images/brand/favicon.png',
    shareImage: '/images/brand/share.png',
    defaultTheme: 'light',
  },
  images: {
    outcomeFounder: '/images/outcomes/founder.webp',
    outcomeHandover: '/images/outcomes/client-handover.webp',
    outcomeTeam: '/images/outcomes/team-at-work.webp',
    serviceContactCard: '/images/services/contact-card.webp',
    servicesClosingPreview: '/images/fan/preview.webp',
    problems: '/images/services/optimization.webp',
  },
  navigation: {
    header: [
      { label: both('Service', 'সার্ভিস'), href: '/service' },
      { label: both('Portfolio', 'পোর্টফোলিও'), href: '/project' },
      { label: both('Products', 'প্রোডাক্ট'), href: '/products' },
      { label: both('Pricing', 'প্রাইসিং'), href: '/pricing' },
      { label: both('Case Studies', 'কেস স্টাডি'), href: '/case-studies' },
      { label: both('Reviews', 'রিভিউ'), href: '/reviews' },
      { label: both('Contact', 'যোগাযোগ'), href: '/contact' },
      { label: both('Teams', 'টিম'), href: '/team' },
    ],
    headerButton: { href: '/contact' },
    footerQuick: [
      { label: both('Portfolio', 'পোর্টফোলিও'), href: '/project' },
      { label: both('Products', 'প্রোডাক্ট'), href: '/products' },
      { label: both('Pricing', 'প্রাইসিং'), href: '/pricing' },
    ],
    footerCompany: [
      { label: both('Niyamah Tech Operations', 'Niyamah Tech Operations'), href: '/' },
      { label: both('Insights', 'ইনসাইটস'), href: '/insights' },
      { label: both('Teams', 'টিম'), href: '/team' },
      { label: both('Privacy Policy', 'প্রাইভেসি পলিসি'), href: '/privacy-policy' },
    ],
    footerServices: [
      { label: both('Custom Website Design', 'কাস্টম ওয়েবসাইট ডিজাইন'), href: '/services/custom-website-design' },
      { label: both('E-commerce Development', 'ই-কমার্স ডেভেলপমেন্ট'), href: '/services/ecommerce-development' },
      { label: both('Business Website Optimization', 'বিজনেস ওয়েবসাইট অপটিমাইজেশন'), href: '/services/business-website-optimization' },
    ],
    socials: [
      { network: 'facebook', url: 'https://www.facebook.com/niyamahtech' },
      { network: 'instagram', url: 'https://www.instagram.com/niyamahtech/' },
      { network: 'linkedin', url: 'https://www.linkedin.com/company/niyamahtech' },
    ],
    offices: [{ name: both('Bangladesh', 'বাংলাদেশ'), address: both('Dhaka, Bangladesh', 'ঢাকা, বাংলাদেশ') }],
    offered: ['reviews', 'company-links-2026-11'],
  },
  options: {
    whatsappButton: true,
    inquiryEmails: ['hello@niyamah.com'],
    budgets: [
      both('Less than $500', '$500-এর কম'),
      both('$500 - $1,000', '$500 - $1,000'),
      both('$1,000 - $3,000', '$1,000 - $3,000'),
      both('$3,000 - $8,000', '$3,000 - $8,000'),
      both('$8,000+', '$8,000+'),
      both('Need consultation', 'পরামর্শ প্রয়োজন'),
    ],
  },
};

// Each setting is written only when it was never saved, so edits made in the admin panel are kept
const seedSiteSettings = async () => {
  for (const [key, value] of Object.entries(siteSettings)) {
    const created = await prisma.siteSetting.createMany({ data: [{ key, value }], skipDuplicates: true });
    console.log(created.count ? `Seeded site setting ${key}` : `Skipped site setting ${key}: already saved`);
  }
};

// Tables are filled only when empty, so re-running the seed never overwrites content edited later
const seedIfEmpty = async (label: string, count: () => Promise<number>, insert: () => Promise<unknown>) => {
  if ((await count()) > 0) {
    console.log(`Skipped ${label}: already has data`);
    return;
  }
  await insert();
  console.log(`Seeded ${label}`);
};

// Projects created before detail pages existed get their details once. A row with a client is left alone,
// so this never overwrites an edit.
const backfillProjectDetails = async () => {
  let updated = 0;
  for (const slug of Object.keys(projectDetails)) {
    const { count } = await prisma.project.updateMany({ where: { slug, client: null }, data: detailsFor(slug) });
    updated += count;
  }
  console.log(`Backfilled details on ${updated} projects`);
};

// Services created before detail pages existed get their details once. A row with content is left alone.
const backfillServiceDetails = async () => {
  let updated = 0;
  for (const [slug, details] of Object.entries(serviceDetails)) {
    const { count } = await prisma.service.updateMany({ where: { slug, content: { equals: Prisma.DbNull } }, data: details });
    updated += count;
  }
  console.log(`Backfilled details on ${updated} services`);
};

const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.log('Skipped admin user: set ADMIN_EMAIL and ADMIN_PASSWORD to create one');
    return;
  }
  if ((await prisma.user.count({ where: { email } })) > 0) {
    console.log('Skipped admin user: already exists');
    return;
  }

  await prisma.user.create({
    data: { name: 'Niyamah Tech Operations Admin', email, role: 'ADMIN', passwordHash: await bcrypt.hash(password, 12) },
  });
  console.log(`Created admin user ${email}`);
};

const main = async () => {
  await seedAdmin();
  await seedIfEmpty('services', () => prisma.service.count(), () => prisma.service.createMany({ data: services }));
  await seedIfEmpty('projects', () => prisma.project.count(), () => prisma.project.createMany({ data: projects }));
  await backfillProjectDetails();
  await backfillServiceDetails();
  await seedIfEmpty('case studies', () => prisma.caseStudy.count(), () => prisma.caseStudy.createMany({ data: ordered(caseStudies) }));
  await seedIfEmpty('testimonials', () => prisma.testimonial.count(), () => prisma.testimonial.createMany({ data: testimonials }));
  await seedIfEmpty('delivery stories', () => prisma.deliveryStory.count(), () => prisma.deliveryStory.createMany({ data: deliveryStories }));
  await seedIfEmpty('outcome cards', () => prisma.outcomeCard.count(), () => prisma.outcomeCard.createMany({ data: outcomeCards }));
  await seedIfEmpty('technologies', () => prisma.technology.count(), () => prisma.technology.createMany({ data: technologies }));
  await seedIfEmpty('pricing plans', () => prisma.pricingPlan.count(), () => prisma.pricingPlan.createMany({ data: pricingPlans }));
  await seedIfEmpty('FAQs', () => prisma.faq.count(), () => prisma.faq.createMany({ data: faqs }));
  await seedIfEmpty('team', () => prisma.teamMember.count(), () => prisma.teamMember.createMany({ data: team }));
  await seedIfEmpty('clients', () => prisma.clientLogo.count(), () => prisma.clientLogo.createMany({ data: clients }));
  await seedIfEmpty('products', () => prisma.product.count(), () => prisma.product.createMany({ data: products }));
  await seedIfEmpty('blog posts', () => prisma.blogPost.count(), () => prisma.blogPost.createMany({ data: blogPosts }));
  await seedIfEmpty('pages', () => prisma.page.count(), () => prisma.page.createMany({ data: pages }));
  await seedSiteSettings();
};

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
