import mongoose from 'mongoose';
import {env} from './env.js';
import logger from './logger.js';

const connectDB = async () => {
    try{
        await mongoose.connect(env.MONGODB_URI);
        logger.info('MongoDB connected successfully', {database: mongoose.connection.name,});
    }catch(err){
        logger.error("MongoDB connection failed", {message:err.message});
        throw err;
    }
}
export default connectDB;