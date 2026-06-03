const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const User = require('../models/User');
const employees = require('../data/employees.json');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing users
    await User.deleteMany({});
    console.log('🗑️  Cleared existing users');

    // Insert new users (bcrypt runs in pre-save hook)
    for (const emp of employees) {
      await User.create(emp);
      console.log(`✅ Created: ${emp.name} (${emp.role})`);
    }

    console.log('\n🎉 Seeding complete!');
    console.log('📋 Credentials:');
    console.log('   Admin  → admin@innovatehive.com / Admin@123');
    console.log('   Intern → aryan@innovatehive.com / Pass@123');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error.message);
    process.exit(1);
  }
};

seed();
