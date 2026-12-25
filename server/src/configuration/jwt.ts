import dotenv from "dotenv";

dotenv.config();

const secret = process.env.JWT_SECRET;

if (!secret) {
    throw new Error("JWT_SECRET nije definisan u .env fajlu");
}

export const jwtSecret: string = secret;