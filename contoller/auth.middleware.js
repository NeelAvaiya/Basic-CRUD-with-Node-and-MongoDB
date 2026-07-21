import USER from "../models/user.js";
import jwt from "jsonwebtoken";

export const authenticateUser = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Authorization token required" });
    }

    const token = authHeader.split(" ")[1];
    const secret = process.env.JWT_SECRET || "secretKey";

    try {
        const decoded = jwt.verify(token, secret);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ error: "Invalid or expired token" });
    }
};

export const signupUser = async (req, res, next) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ error: "name, email, password needed" });
    }

    try {
        const secret = process.env.JWT_SECRET || "secretKey";
        const hashedPassword = jwt.sign({ password }, secret);

        const newUser = new USER({
            name,
            email,
            password: hashedPassword
        });

        await newUser.save();

        const token = jwt.sign({ id: newUser._id, email: newUser.email }, secret, { expiresIn: "1h" });

        return res.status(201).json({ message: "User created successfully!", token });
    } catch (error) {
        return res.status(500).json({ message: "Failed to create USER" });
    }
};

export const loginUser = async (req, res, next) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: "email & password is needed" });
    }

    try {
        const user = await USER.findOne({ email });

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        const secret = process.env.JWT_SECRET || "secretKey";
        const decoded = jwt.verify(user.password, secret);

        if (decoded.password !== password) {
            return res.status(401).json({ error: "Invalid password" });
        }

        const token = jwt.sign({ id: user._id, email: user.email }, secret, { expiresIn: "1h" });

        return res.status(200).json({ message: "Login successful", token });
    } catch (error) {
        return res.status(401).json({ error: "Invalid credentials" });
    }
};