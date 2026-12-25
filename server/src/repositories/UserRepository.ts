import { readFile, writeFile } from "fs/promises";
import path from "path";
import { User } from "../types/User";

const usersFilePath = path.join(process.cwd(), "data", "users.json");

export class UserRepository {

    async getAll(): Promise<User[]> {
        const data = await readFile(usersFilePath, "utf-8");
        return JSON.parse(data) as User[];
    }

    async findByUsername(username: string): Promise<User | undefined> {
        const users = await this.getAll();

        return users.find(user => user.username === username);
    }

    async create(user: User): Promise<void> {
        const users = await this.getAll();

        users.push(user);

        await writeFile(usersFilePath, JSON.stringify(users, null, 4));
    }
}