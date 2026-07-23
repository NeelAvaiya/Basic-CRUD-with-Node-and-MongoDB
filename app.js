import express from "express";
import connectDB from "./db.js";
import todo from "./routes/todo.routes.js";

const app = express();

app.use(express.json());
connectDB();
console.log("Database connected");

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// add all route here 
app.use('/todo', todo);

app.listen(8080, () => {
    console.log("app listen in 8080")
})