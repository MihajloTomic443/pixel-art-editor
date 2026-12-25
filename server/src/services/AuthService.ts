import bcrypt from "bcrypt";
import { randomUUID } from "crypto";
import { UserRepository } from "../repositories/UserRepository";
import { User } from "../types/User";
import jwt from "jsonwebtoken";
import { jwtSecret } from "../configuration/jwt";

export class AuthService {

    private userRepository: UserRepository;

    constructor() {
        this.userRepository = new UserRepository();
    }


    async register(username: string, password: string): Promise<{ user_id: string }> {

        const existingUser = await this.userRepository.findByUsername(username);

        if (existingUser) {
            throw new Error("DUPLICATE_USERNAME");
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const newUser: User = {
            user_id: randomUUID(),
            username: username,
            password_hash: passwordHash
        };

        await this.userRepository.create(newUser);

        return {user_id: newUser.user_id};
    }


    async login(username: string, password: string) {

    const user = await this.userRepository.findByUsername(username);

    if (!user) {
        throw new Error("INCORRECT_CREDENTIALS");
    }

    const passwordMatches = await bcrypt.compare(
        password,
        user.password_hash
    );

    if (!passwordMatches) {
        throw new Error("INCORRECT_CREDENTIALS");
    }

    const token = jwt.sign(
        {
            user_id: user.user_id,
            username: user.username
        },
        jwtSecret,
        {
            expiresIn: "7d"
        }
    );

    return {
        token: token,
        user_id: user.user_id,
        username: user.username
    };
}


}
