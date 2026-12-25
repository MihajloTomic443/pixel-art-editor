
import { Request, Response, NextFunction } from "express";
import { PictureService } from "../services/PictureService";
export type AuthenticatedRequest = Request & {
    user: {
        user_id: string;
        username: string;
    };
};

export class PictureController {

    private pictureService: PictureService;
    constructor() {
        this.pictureService = new PictureService();
    }

    async create(
        req: AuthenticatedRequest,
        res: Response,
        next: NextFunction
    ) {
    try {
        const { name, picture_data } = req.body;

        const userId = req.user.user_id;
        const username = req.user.username;

        const picture = await this.pictureService.create(
            name,
            picture_data,
            userId,
            username
        );

        res.json({
            failed: false,
            picture_id: picture.picture_id
        });

    } catch (error) {
        next(error);
    }
}
    async getAll(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
    try {
        const limit = Number(req.query.limit ?? 10);
        const page = Number(req.query.page ?? 1);
        const author = req.query.author as string | undefined;
        const olderFirst = req.query.older_first === "true";

        const result = await this.pictureService.getAll(
            limit,
            page,
            author,
            olderFirst
        );

        res.json({
            failed: false,
            pictures: result.pictures,
            total: result.total
        });

    } catch (error) {
        next(error);
    }
}
    async getById(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
    try {
        const pictureId = String(req.params.pictureId);
        const picture = await this.pictureService.getById(pictureId);

        res.json({
            failed: false,
            picture: picture
        });

    } catch (error) {
        next(error);
    }
}

    async update(
        req: AuthenticatedRequest,
        res: Response,
        next: NextFunction
    ) {
    try {
        const pictureId = String(req.params.pictureId);

        const userId = req.user.user_id;

        await this.pictureService.update(
            pictureId,
            req.body,
            userId
        );

        res.json({
            failed: false
        });

    } catch (error) {
        next(error);
    }
}

    async delete(
        req: AuthenticatedRequest,
        res: Response,
        next: NextFunction
    ) {
    try {
        const pictureId = String(req.params.pictureId);

        const userId = req.user.user_id;

        await this.pictureService.delete(
            pictureId,
            userId
        );

        res.json({
            failed: false
        });

    } catch (error) {
        next(error);
    }
}
}