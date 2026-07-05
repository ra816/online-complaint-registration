// One-off script to create the first admin account, since /api/auth/register
// only allows self-registration as "user" or "agent".
//
// Usage:
//   node seedAdmin.js "Admin Name" admin@example.com yourpassword

const dotenv = require("dotenv");
dotenv.config();

const connectToDB = require("./config/db");
const User = require("./models/User");

const run = async () => {
  const [, , name, email, password] = process.argv;

  if (!name || !email || !password) {
    console.log('Usage: node seedAdmin.js "Admin Name" admin@example.com yourpassword');
    process.exit(1);
  }

  await connectToDB();

  const existing = await User.findOne({ email });
  if (existing) {
    console.log("A user with this email already exists.");
    process.exit(1);
  }

  const admin = await User.create({
    name,
    email,
    password,
    role: "admin",
    isApproved: true,
  });

  console.log(`Admin account created: ${admin.email}`);
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
