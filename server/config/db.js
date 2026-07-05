const mongoose = require("mongoose");

// Connects to MongoDB using the URI stored in the environment variables.
// Called once from server.js when the app starts.
const connectToDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectToDB;
