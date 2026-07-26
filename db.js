// crete a function who will connect mongodb database and export it to other files
import mongoose from "mongoose";

const connectDB = async () => {
    try {
        await mongoose.connect("mongodb://localhost:27017/crud-in-node");
        console.log("MongoDB connected");
    } catch (error) {
        console.warn("MongoDB not available; continuing without database persistence.", error.message);
    }
};

export default connectDB;