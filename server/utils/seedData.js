const bcrypt = require('bcryptjs');

const getSeedData = async () => {
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('password123', salt);

  const users = [
    {
      name: 'Chef Clara Bennett',
      email: 'owner@sweetcrust.com',
      password: hashedPassword,
      role: 'owner',
      phone: '+1 (555) 234-5678',
      address: '142 Maplewood Avenue, Kitchen Studio #2B, Portland, OR',
      avatar: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Maya Patel',
      email: 'maya@tiffinbox.com',
      password: hashedPassword,
      role: 'owner',
      phone: '+1 (555) 876-5432',
      address: '88 Sunnyvale Court, San Jose, CA',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Alex Rivera',
      email: 'customer@batchbite.com',
      password: hashedPassword,
      role: 'customer',
      phone: '+1 (555) 901-2345',
      address: '772 Horizon Way, Apt 4C, Portland, OR',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Sarah Chen',
      email: 'sarah@batchbite.com',
      password: hashedPassword,
      role: 'customer',
      phone: '+1 (555) 432-1098',
      address: '320 Pine Valley Rd, Portland, OR',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
    },
  ];

  return { users, plainPassword: 'password123' };
};

module.exports = { getSeedData };
