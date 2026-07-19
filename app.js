import express from "express";
import connectDB from "./db.js";

const app = express();

app.use(express.json());
connectDB();
console.log("Database connected");

app.listen(8080, () => {
    console.log("app listen in 8080")
})