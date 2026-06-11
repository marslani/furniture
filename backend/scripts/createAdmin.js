const dotenv = require('dotenv');
dotenv.config();

const connectDB = require('../config/db');
const User = require('../models/User');

async function createAdmin() {
  // Connect first so the function can be used from other modules without exiting
  await connectDB();

  try {
    // use values from environment, falling back to the same defaults in .env
    const email = process.env.ADMIN_EMAIL || 'sbuddies4@gmail.com';
    const password = process.env.ADMIN_PASSWORD || 'mian125A';
    const name = process.env.ADMIN_NAME || 'Admin User';

    let user = await User.findOne({ email });
    if (user) {
      console.log('Admin user already exists. Updating password and role...');
      user.password = password;
      // ensure role property is set (previous versions used isAdmin)
      user.role = 'admin';
      await user.save();
      console.log('Admin user updated:', email);
    } else {
      // create with explicit role
      user = await User.create({ name, email, password, role: 'admin' });
      console.log('Admin user created:', email);
    }
  } catch (err) {
    console.error('Error creating admin user:', err);
    throw err;
  }
}

// allow running as a script
if (require.main === module) {
  createAdmin()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = { createAdmin };

