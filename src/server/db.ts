import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { User } from './models/User';

let mongoServer: MongoMemoryServer | null = null;

export async function connectDB() {
  try {
    const uri = process.env.MONGODB_URI;
    if (uri) {
      await mongoose.connect(uri);
      console.log('Connected to MongoDB');
    } else {
      mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri);
      console.log('Connected to In-Memory MongoDB');
      
      // Create a default admin user if none exists
      const adminExists = await User.findOne({ role: 'Admin' });
      if (!adminExists) {
        await User.create({
          name: 'Admin User',
          workerId: 'admin',
          password: 'admin', // In a real app, hash this!
          role: 'Admin'
        });
        console.log('Default admin created: workerId "admin", password "admin"');
      }
    }
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
}
