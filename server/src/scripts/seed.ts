import '../config/env';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { connectDB } from '../config/db';
import { User } from '../models/User';
import { Business } from '../models/Business';
import { Bot } from '../models/Bot';
import { KnowledgeBase } from '../models/KnowledgeBase';
import { Conversation } from '../models/Conversation';
import { Lead } from '../models/Lead';
import { generateEmbedding } from '../services/ai.service';
import { chunkText } from '../services/kb.service';

const LAGOON_KB = `
LAGOON KITCHEN — Lagos Home-Cooked Food Delivery

MENU & PRICES:
- Jollof Rice (large) — ₦2,500
- Jollof Rice (small) — ₦1,500
- Egusi Soup + Pounded Yam — ₦3,000
- Egusi Soup + Eba — ₦2,800
- Pepper Soup (goat meat) — ₦2,000
- Pepper Soup (chicken) — ₦1,800
- Suya (500g) — ₦1,500
- Fried Rice + Chicken — ₦2,800
- Moi Moi (per wrap) — ₦500
- Ofada Rice + Stew — ₦2,500
- Banga Soup + Starch — ₦3,200
- Afang Soup + Eba — ₦3,000
- Drinks: Zobo (1L) ₦800, Chapman ₦700, Soft drinks ₦500

DELIVERY AREAS & FEES:
We deliver to: Lekki, Victoria Island, Ikoyi, Surulere, Yaba, Ikeja
Delivery fee: ₦500 flat rate
FREE delivery on orders above ₦5,000
Delivery time: within 45 minutes
We do NOT currently deliver outside Lagos

OPERATING HOURS:
Monday – Saturday: 10:00 AM – 9:00 PM
Sunday: 12:00 PM – 7:00 PM
Closed on public holidays (we announce on WhatsApp)

HOW TO ORDER:
1. WhatsApp us at 0812-345-6789 or visit our website
2. Tell us what you want and your delivery address
3. We confirm your order and give you a total
4. Pay via bank transfer (GTBank: 0123456789, Lagoon Kitchen Ltd) or Paystack link
5. We prepare and deliver within 45 minutes

CATERING SERVICES:
We offer catering for events (parties, corporate, weddings)
Minimum order: 20 plates
Notice required: at least 48 hours in advance
Catering menu includes: Jollof Rice, Fried Rice, Egusi, Pepper Soup, small chops
Contact us for catering quotes: lagoonkitchen@gmail.com

FREQUENTLY ASKED QUESTIONS:
Q: Do you have allergen information?
A: Our Egusi Soup contains groundnuts. Pepper Soup may contain fish. Please let us know about allergies when ordering.

Q: What is your packaging?
A: We use food-safe, microwave-safe containers. Soups come in sealed bowls to prevent spills.

Q: What is your refund policy?
A: If your order arrives cold or incorrect, contact us within 30 minutes. We'll either replace or refund. No refunds for change of mind after preparation.

Q: Can I pre-order?
A: Yes! You can pre-order up to 3 days in advance. Just message us with your preferred delivery time.

Q: Do you take bulk orders?
A: Yes, for offices and groups. We offer 10% discount on orders above 10 plates. Contact us for bulk pricing.

CONTACT:
WhatsApp/Phone: 0812-345-6789
Email: lagoonkitchen@gmail.com
Instagram: @lagoonkitchenny
`;

const DEMO_CONVERSATIONS = [
  {
    sessionId: 'demo-session-english',
    language: 'english',
    messages: [
      { role: 'user', content: 'Hi, do you deliver to Lekki?', language: 'english', timestamp: new Date(Date.now() - 86400000) },
      { role: 'assistant', content: 'Hello! Yes, we deliver to Lekki! Delivery fee is ₦500 and orders above ₦5,000 get free delivery. We deliver within 45 minutes. What would you like to order?', language: 'english', timestamp: new Date(Date.now() - 86390000) },
      { role: 'user', content: 'How much is jollof rice?', language: 'english', timestamp: new Date(Date.now() - 86380000) },
      { role: 'assistant', content: 'Our Jollof Rice is ₦2,500 for large and ₦1,500 for small. Both are absolutely delicious! Would you like to add anything else to your order?', language: 'english', timestamp: new Date(Date.now() - 86370000) },
    ],
  },
  {
    sessionId: 'demo-session-pidgin',
    language: 'pidgin',
    messages: [
      { role: 'user', content: 'How far, una dey deliver for Yaba?', language: 'pidgin', timestamp: new Date(Date.now() - 172800000) },
      { role: 'assistant', content: 'How far! Yes o, we dey deliver for Yaba! Delivery fee na ₦500, but if your order reach ₦5,000, e go free. We go reach you within 45 minutes. Wetin you wan chop?', language: 'pidgin', timestamp: new Date(Date.now() - 172790000) },
      { role: 'user', content: 'E get pepper soup? How much?', language: 'pidgin', timestamp: new Date(Date.now() - 172780000) },
      { role: 'assistant', content: 'E dey o! Pepper Soup na ₦2,000 for goat meat and ₦1,800 for chicken. E sweet well well! Abeg drop your number make we process your order.', language: 'pidgin', timestamp: new Date(Date.now() - 172770000) },
      { role: 'user', content: 'My number na 0803-111-2222', language: 'pidgin', timestamp: new Date(Date.now() - 172760000) },
      { role: 'assistant', content: 'E don do! We don collect your number. We go call you to confirm your order. Wetin else you wan add?', language: 'pidgin', timestamp: new Date(Date.now() - 172750000) },
    ],
    leadCaptured: true,
  },
  {
    sessionId: 'demo-session-yoruba',
    language: 'yoruba',
    messages: [
      { role: 'user', content: 'E kaaro, ẹ n deliver si Victoria Island?', language: 'yoruba', timestamp: new Date(Date.now() - 259200000) },
      { role: 'assistant', content: 'Ẹ káàárọ̀! Bẹ́ẹ̀ni, a n deliver si Victoria Island. Iye ìránṣẹ́ ni ₦500, ṣùgbọ́n tí àpẹẹrẹ rẹ bá ju ₦5,000 lọ, a ó fi àṣepari fúnni. Kí ni ẹ fẹ́ jẹ?', language: 'yoruba', timestamp: new Date(Date.now() - 259190000) },
    ],
  },
];

async function seed(): Promise<void> {
  await connectDB();
  console.log('Seeding database...');

  // Clean up all existing demo data (idempotent)
  const existingUser = await User.findOne({ email: 'demo@lagoonkitchen.com' });
  const existingBusiness = await Business.findOne({ name: 'Lagoon Kitchen' });

  const idsToClean = [
    ...(existingUser ? [existingUser._id] : []),
    ...(existingBusiness ? [existingBusiness._id] : []),
  ];

  if (idsToClean.length > 0) {
    const existingBots = await Bot.find({ businessId: { $in: idsToClean } });
    const botIds = existingBots.map((b) => b._id);
    await Promise.all([
      User.deleteMany({ email: 'demo@lagoonkitchen.com' }),
      Business.deleteMany({ _id: { $in: idsToClean } }),
      Bot.deleteMany({ businessId: { $in: idsToClean } }),
      KnowledgeBase.deleteMany({ botId: { $in: botIds } }),
      Conversation.deleteMany({ businessId: { $in: idsToClean } }),
      Lead.deleteMany({ businessId: { $in: idsToClean } }),
    ]);
    console.log('Cleared existing demo data.');
  }

  const passwordHash = await bcrypt.hash('Demo1234!', 12);
  const user = await User.create({
    email: 'demo@lagoonkitchen.com',
    passwordHash,
    firstName: 'Adaeze',
    lastName: 'Okonkwo',
    role: 'owner',
  });

  const business = await Business.create({
    ownerId: user._id,
    name: 'Lagoon Kitchen',
    industry: 'Food & Restaurant',
    email: 'lagoonkitchen@gmail.com',
    phone: '0812-345-6789',
    website: 'https://lagoonkitchen.ng',
    address: '14 Admiralty Way, Lekki Phase 1, Lagos',
    plan: 'pro',
  });

  user.businessId = business._id as mongoose.Types.ObjectId;
  await user.save();

  const bot = await Bot.create({
    businessId: business._id,
    name: 'Lagoon AI',
    primaryColor: '#059669',
    languages: ['english', 'pidgin', 'yoruba', 'hausa'],
    tone: 'friendly',
    greeting: "Welcome to Lagoon Kitchen! 🍛 I'm Lagoon AI. How can I help you today? Ask me about our menu, prices, or delivery!",
    fallbackMessage: "I don't have that information right now. Please WhatsApp us at 0812-345-6789 or call during business hours (Mon-Sat 10am-9pm).",
  });

  console.log('Generating embeddings for knowledge base...');
  const chunks = chunkText(LAGOON_KB);
  const chunksWithEmbeddings = await Promise.all(
    chunks.map(async (text) => {
      const embedding = await generateEmbedding(text);
      return { text, embedding, source: 'lagoon-kitchen-faq' };
    })
  );

  await KnowledgeBase.create({
    botId: bot._id,
    businessId: business._id,
    chunks: chunksWithEmbeddings,
    lastUpdated: new Date(),
  });

  for (const convData of DEMO_CONVERSATIONS) {
    const conv = await Conversation.create({
      botId: bot._id,
      businessId: business._id,
      sessionId: convData.sessionId,
      messages: convData.messages,
      language: convData.language,
      resolved: false,
      leadCaptured: convData.leadCaptured ?? false,
    });

    if (convData.leadCaptured) {
      await Lead.create({
        businessId: business._id,
        conversationId: conv._id,
        phone: '0803-111-2222',
        source: 'widget',
        status: 'new',
      });
    }
  }

  await Lead.insertMany([
    {
      businessId: business._id,
      name: 'Chidi Obi',
      phone: '0806-222-3333',
      email: 'chidi@gmail.com',
      source: 'widget',
      status: 'contacted',
    },
    {
      businessId: business._id,
      name: 'Fatima Bello',
      phone: '0702-444-5555',
      source: 'widget',
      status: 'converted',
    },
    {
      businessId: business._id,
      name: 'Kunle Adeyemi',
      phone: '0901-666-7777',
      email: 'kunle@gmail.com',
      source: 'widget',
      status: 'new',
    },
  ]);

  console.log('✅ Seed complete!');
  console.log('Demo login: demo@lagoonkitchen.com / Demo1234!');
  console.log(`Bot ID: ${bot._id}`);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
