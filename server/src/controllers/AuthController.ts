import { Request, Response, NextFunction } from "express";
import { AuthService } from "../services/AuthService";

export class AuthController {

    private authService: AuthService;

    constructor() {
        this.authService = new AuthService();
    }

    async register(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
    try {
        const { username, password } = req.body;

        const result = await this.authService.register(
            username,
            password
        );

        res.json({
            failed: false,
            user_id: result.user_id
        });

    } catch (error) {
        next(error);
    }
}

    async login(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
    try {
        const { username, password } = req.body;

        const result = await this.authService.login(
            username,
            password
        );

        res.json({
            failed: false,
            token: result.token,
            user_id: result.user_id,
            username: result.username
        });

    } catch (error) {
        next(error);
    }
}

}