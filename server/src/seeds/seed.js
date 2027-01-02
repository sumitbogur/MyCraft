const path = require('path');
const crypto = require('crypto');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Artisan = require('../models/Artisan');
const Product = require('../models/Product');
const Passport = require('../models/Passport');
const Order = require('../models/Order');
const BulkInquiry = require('../models/BulkInquiry');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

// Helper to create deterministic SHA-256 hashes for seeded Craft Passports
const makeHash = (text) =>
  crypto.createHash('sha256').update(text).digest('hex').slice(0, 16);

async function seed() {
  const uri = process.env.MONGO_URI;
  if (!uri || uri === 'your_mongodb_atlas_connection_string') {
    console.error('Error: Set a valid MONGO_URI in server/.env before running seed.');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log('Connected to MongoDB Atlas.');

    // Clear existing demo data so seed can be re-run cleanly
    await Promise.all([
      User.deleteMany({}),
      Artisan.deleteMany({}),
      Product.deleteMany({}),
      Passport.deleteMany({}),
      Order.deleteMany({}),
      BulkInquiry.deleteMany({}),
    ]);

    const passwordHash = await bcrypt.hash('password123', 10);

    // 1. Create Users (Admin, Customer, and 4 Artisans)
    const users = await User.insertMany([
      { name: 'MyCraft Admin', email: 'admin@mycraft.in', passwordHash, role: 'admin', language: 'en' },
      { name: 'Ananya Sharma', email: 'customer@mycraft.in', passwordHash, role: 'customer', language: 'en' },
      { name: 'Ramesh Kumar Prajapati', email: 'ramesh@mycraft.in', passwordHash, role: 'artisan', language: 'hi' },
      { name: 'Meera Devi', email: 'meera@mycraft.in', passwordHash, role: 'artisan', language: 'hi' },
      { name: 'Siddappa Acharya', email: 'siddappa@mycraft.in', passwordHash, role: 'artisan', language: 'kn' },
      { name: 'Khatri Abdul Jabbar', email: 'jabbar@mycraft.in', passwordHash, role: 'artisan', language: 'gu' },
    ]);

    // 2. Create 4 Approved Artisans
    const artisans = await Artisan.insertMany([
      {
        userId: users[2]._id,
        displayName: 'Ramesh Kumar Prajapati',
        state: 'Rajasthan',
        city: 'Jaipur',
        craft: 'Jaipur Blue Pottery',
        bio: 'Fourth-generation Blue Pottery artisan from Sanganer, Jaipur. Uses quartz stone powder, powdered glass, and natural cobalt oxide pigments with zero clay.',
        lineage: 'Learned glazing from his grandfather Shri Narayan Prajapati in 1998.',
        avatar: '/images/artisan-1.svg',
        generations: 4,
        dailyCapacity: 12,
        isGI: true,
        approved: true,
      },
      {
        userId: users[3]._id,
        displayName: 'Meera Devi',
        state: 'Bihar',
        city: 'Madhubani',
        craft: 'Madhubani Painting',
        bio: 'Mithila folk artist painting traditional tales using natural turmeric, indigo, and neem-bark pigments on handmade cotton paper.',
        lineage: 'Passed down through three generations of women in Jitwarpur village.',
        avatar: '/images/artisan-2.svg',
        generations: 3,
        dailyCapacity: 5,
        isGI: true,
        approved: true,
      },
      {
        userId: users[4]._id,
        displayName: 'Siddappa Acharya',
        state: 'Karnataka',
        city: 'Channapatna',
        craft: 'Channapatna Wooden Toys',
        bio: 'Crafts child-safe, eco-friendly lacquered toys from soft ivory wood (Hale Mara) using vegetable dyes like Kumkum, turmeric, and indigo.',
        lineage: 'His family has turned wood on hand lathes in Channapatna for over a century.',
        avatar: '/images/artisan-3.svg',
        generations: 5,
        dailyCapacity: 20,
        isGI: true,
        approved: true,
      },
      {
        userId: users[5]._id,
        displayName: 'Khatri Abdul Jabbar',
        state: 'Gujarat',
        city: 'Bhuj',
        craft: 'Kutch Bandhani & Ajrakh',
        bio: 'Master block-printer and tie-dye weaver from Bhujodi, working exclusively with organic cotton, madder root, and natural indigo vats.',
        lineage: 'Sixth-generation Khatri craftsperson keeping 16-step resist-dyeing alive.',
        avatar: '/images/artisan-4.svg',
        generations: 6,
        dailyCapacity: 8,
        isGI: true,
        approved: true,
      },
    ]);

    // 3. Create 10 Products across the 4 artisans
    const productSeed = [
      {
        artisanId: artisans[0]._id,
        title: 'Cobalt Floral Blue Pottery Vase',
        craft: 'Jaipur Blue Pottery',
        category: 'Home Decor',
        occasion: 'Housewarming',
        state: 'Rajasthan',
        isGI: true,
        materials: ['Quartz Powder', 'Powdered Glass', 'Cobalt Oxide'],
        story: {
          en: 'Hand-thrown on a traditional wheel without clay, painted with delicate Mughal floral motifs using natural cobalt blue.',
          hi: 'बिना मिट्टी के क्वार्ट्ज और कांच के चूरे से हाथ से बना यह फूलदान पारंपरिक मुगल फूलों की चित्रकारी से सजा है।',
        },
        images: { raw: '/images/pottery-raw.svg', ai: '/images/cobalt-vase.jpg', workshop: '/images/pottery-raw.svg' },
        price: { total: 1450, artisanShare: 1000, material: 220, packaging: 110, platformFee: 120 },
        passportCode: 'MC-RAJ-2026-001',
        editionNo: '12 / 50',
        status: 'live',
      },
      {
        artisanId: artisans[1]._id,
        title: 'Tree of Life Madhubani Scroll',
        craft: 'Madhubani Painting',
        category: 'Wall Art',
        occasion: 'Wedding',
        state: 'Bihar',
        isGI: true,
        materials: ['Handmade Cotton Paper', 'Turmeric', 'Indigo', 'Rice Paste'],
        story: {
          en: 'Painted with bamboo twigs dipped in natural plant dyes, symbolizing harmony between nature and village life.',
          hi: 'बांस की तूलिका और प्राकृतिक रंगों से बनी यह मधुबनी पेंटिंग प्रकृति और जीवन के संतुलन को दर्शाती है।',
        },
        images: { raw: '/images/madhubani-raw.svg', ai: '/images/madhubani-tree.jpg', workshop: '/images/madhubani-raw.svg' },
        price: { total: 2400, artisanShare: 1720, material: 320, packaging: 160, platformFee: 200 },
        passportCode: 'MC-BIH-2026-002',
        editionNo: '04 / 25',
        status: 'live',
      },
      {
        artisanId: artisans[2]._id,
        title: 'Lacquerware Spinning Tops & Train Set',
        craft: 'Channapatna Wooden Toys',
        category: 'Toys & Gifts',
        occasion: 'Festive',
        state: 'Karnataka',
        isGI: true,
        materials: ['Ivory Wood (Hale Mara)', 'Natural Lac', 'Turmeric Dye', 'Beeswax'],
        story: {
          en: 'Turned on a hand lathe and polished with natural beeswax and screw-pine leaves, 100% non-toxic and plastic-free.',
          hi: 'हाथ की खराद पर बनी यह लकड़ी की खिलौना गाड़ी पूरी तरह प्राकृतिक रंगों और मोम से पॉलिश की गई है।',
        },
        images: { raw: '/images/toy-raw.svg', ai: '/images/channapatna-tops.jpg', workshop: '/images/toy-raw.svg' },
        price: { total: 580, artisanShare: 400, material: 85, packaging: 50, platformFee: 45 },
        passportCode: 'MC-KAR-2026-003',
        editionNo: '28 / 100',
        status: 'live',
      },
      {
        artisanId: artisans[3]._id,
        title: 'Indigo Ajrakh Hand-Blocked Stole',
        craft: 'Kutch Bandhani & Ajrakh',
        category: 'Textiles',
        occasion: 'Corporate Gift',
        state: 'Gujarat',
        isGI: true,
        materials: ['Organic Kala Cotton', 'Natural Indigo', 'Madder Root'],
        story: {
          en: 'Double-sided geometric block printing requiring 16 washing and dyeing stages in the desert sun.',
          hi: 'कच्छ के प्राकृतिक इंडिगो और मजीठ रंगों से 16 चरणों में हाथ से छपा यह अजरख स्टोल।',
        },
        images: { raw: '/images/ajrakh-raw.svg', ai: '/images/ajrakh-stole.jpg', workshop: '/images/ajrakh-raw.svg' },
        price: { total: 1250, artisanShare: 880, material: 190, packaging: 80, platformFee: 100 },
        passportCode: 'MC-GUJ-2026-004',
        editionNo: '09 / 40',
        status: 'live',
      },
      {
        artisanId: artisans[0]._id,
        title: 'Turquoise Ceramic Tea Coaster Set (4 pcs)',
        craft: 'Jaipur Blue Pottery',
        category: 'Dining & Kitchen',
        occasion: 'Corporate Gift',
        state: 'Rajasthan',
        isGI: true,
        materials: ['Quartz Powder', 'Copper Oxide', 'Natural Glaze'],
        story: {
          en: 'Set of four hand-painted turquoise tiles backed with cork, inspired by the courtyard fountains of Amber Fort.',
          hi: 'आमेर किले की कला से प्रेरित चार हाथ से रंगे नीले मिट्टी के कोस्टर।',
        },
        images: { raw: '/images/pottery-raw.svg', ai: '/images/turquoise-coasters.jpg', workshop: '/images/pottery-raw.svg' },
        price: { total: 690, artisanShare: 480, material: 100, packaging: 55, platformFee: 55 },
        passportCode: 'MC-RAJ-2026-005',
        editionNo: '19 / 60',
        status: 'live',
      },
      {
        artisanId: artisans[1]._id,
        title: 'Hand-Painted Peacock Diya Platter',
        craft: 'Madhubani Painting',
        category: 'Home Decor',
        occasion: 'Festive',
        state: 'Bihar',
        isGI: false,
        materials: ['Terracotta Base', 'Natural Mineral Pigments', 'Gond Gum'],
        story: {
          en: 'A festive terracotta platter adorned with traditional Mithila peacock motifs, sealed with natural resin.',
          hi: 'त्योहारों के लिए मिथिला मोर की चित्रकारी से सजी हस्तनिर्मित टेराकोटा थाली।',
        },
        images: { raw: '/images/madhubani-raw.svg', ai: '/images/peacock-diya.jpg', workshop: '/images/madhubani-raw.svg' },
        price: { total: 950, artisanShare: 670, material: 130, packaging: 75, platformFee: 75 },
        passportCode: 'MC-BIH-2026-006',
        editionNo: '07 / 30',
        status: 'live',
      },
      {
        artisanId: artisans[2]._id,
        title: 'Channapatna Wooden Spice Box',
        craft: 'Channapatna Wooden Toys',
        category: 'Dining & Kitchen',
        occasion: 'Housewarming',
        state: 'Karnataka',
        isGI: true,
        materials: ['Ivory Wood', 'Natural Lac', 'Beeswax'],
        story: {
          en: 'Smoothly turned wooden spice container finished with food-safe beeswax and vegetable pigments.',
          hi: 'प्राकृतिक मोम और वनस्पति रंगों से तैयार लकड़ी का मसाला डिब्बा।',
        },
        images: { raw: '/images/toy-raw.svg', ai: '/images/channapatna-tops.jpg', workshop: '/images/toy-raw.svg' },
        price: { total: 890, artisanShare: 620, material: 125, packaging: 70, platformFee: 75 },
        passportCode: 'MC-KAR-2026-007',
        editionNo: '15 / 50',
        status: 'live',
      },
      {
        artisanId: artisans[3]._id,
        title: 'Madder Red Ajrakh Table Runner',
        craft: 'Kutch Bandhani & Ajrakh',
        category: 'Home Decor',
        occasion: 'Housewarming',
        state: 'Gujarat',
        isGI: true,
        materials: ['Organic Cotton', 'Madder Root', 'Alum Mordant'],
        story: {
          en: 'Hand-stamped geometric table runner dyed with madder root and sun-cured in Bhujodi.',
          hi: 'मजीठ की जड़ से रंगा और हाथ से ब्लॉक-प्रिंट किया गया अजरख टेबल रनर।',
        },
        images: { raw: '/images/ajrakh-raw.svg', ai: '/images/ajrakh-stole.jpg', workshop: '/images/ajrakh-raw.svg' },
        price: { total: 1350, artisanShare: 950, material: 200, packaging: 90, platformFee: 110 },
        passportCode: 'MC-GUJ-2026-008',
        editionNo: '11 / 35',
        status: 'live',
      },
      {
        artisanId: artisans[0]._id,
        title: 'Jaipur Blue Pottery Serving Bowl',
        craft: 'Jaipur Blue Pottery',
        category: 'Dining & Kitchen',
        occasion: 'Wedding',
        state: 'Rajasthan',
        isGI: true,
        materials: ['Quartz Powder', 'Powdered Glass', 'Cobalt Oxide'],
        story: {
          en: 'Generous hand-glazed serving bowl featuring classic lotus petals in cobalt and turquoise.',
          hi: 'कोबाल्ट और फ़िरोज़ी कमल की पंखुड़ियों से सजा हस्तनिर्मित सर्विंग बाउल।',
        },
        images: { raw: '/images/pottery-raw.svg', ai: '/images/cobalt-vase.jpg', workshop: '/images/pottery-raw.svg' },
        price: { total: 1650, artisanShare: 1170, material: 230, packaging: 120, platformFee: 130 },
        passportCode: 'MC-RAJ-2026-009',
        editionNo: '03 / 20',
        status: 'live',
      },
      {
        artisanId: artisans[2]._id,
        title: 'Mini Wooden Animal Figurines (Set of 5)',
        craft: 'Channapatna Wooden Toys',
        category: 'Toys & Gifts',
        occasion: 'Festive',
        state: 'Karnataka',
        isGI: true,
        materials: ['Ivory Wood', 'Natural Lac', 'Turmeric Dye'],
        story: {
          en: 'Five palm-sized forest animal figurines crafted on a hand lathe for safe imaginative play.',
          hi: 'बच्चों के सुरक्षित खेल के लिए हाथ से बने पांच प्राकृतिक रंगों वाले लकड़ी के खिलौने।',
        },
        images: { raw: '/images/toy-raw.svg', ai: '/images/channapatna-tops.jpg', workshop: '/images/toy-raw.svg' },
        price: { total: 520, artisanShare: 360, material: 75, packaging: 45, platformFee: 40 },
        passportCode: 'MC-KAR-2026-010',
        editionNo: '22 / 80',
        status: 'live',
      },
    ];

    const products = await Product.insertMany(productSeed);

    // 4. Create 10 Digital Craft Passports linked to the 10 products
    const passportSeed = products.map((p) => ({
      code: p.passportCode,
      productId: p._id,
      artisanId: p.artisanId,
      photoHash: makeHash(`${p.passportCode}-${p.images.raw}`),
      contentHash: makeHash(`${p.title}-${p.story.en}`),
      editionNo: p.editionNo,
      duplicateFlag: false,
    }));

    await Passport.insertMany(passportSeed);

    console.log(
      `Seed complete: ${users.length} users, ${artisans.length} artisans, ${products.length} products, ${passportSeed.length} passports.`
    );
    await mongoose.disconnect();
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
}

seed();
