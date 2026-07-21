import USER from "../models/user";
import jwt from "jsonwebtoken";

export const signupUser = async (req, res, next) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ error: "name, email, password needed" });
    }

    try {
        const hashedPassword = jwt.sign({ password }, process.env.JWT_SECRET);

        const newUser = new USER({
            name,
            email,
            password: hashedPassword
        });

        await newUser.save();
        return res.status(201).json({ message: "User created successfully!" });
    } catch (error) {
        return res.status(500).json({ message: "Failed to create USER" });
    }
};
