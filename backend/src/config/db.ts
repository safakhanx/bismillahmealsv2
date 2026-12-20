import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }
  const uri = process.env["MONGODB_URI"];
  if (!uri) {
    throw new Error(
      "MONGODB_URI environment secret is required to connect to MongoDB.",
    );
  }
  await mongoose
    .connect(uri)
    .then((data) =>
      console.log(`Connected to Mongodb: ${data.connection.host}`),
    );
}
