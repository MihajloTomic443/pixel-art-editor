import { Router } from "express";
import { PictureController, AuthenticatedRequest } from "../controllers/PictureController";
const router = Router();

const pictureController = new PictureController();

router.post("/", (req, res, next) =>
    pictureController.create(req as AuthenticatedRequest, res, next)
);

router.get("/", (req, res, next) =>
    pictureController.getAll(req, res, next)
);

router.get("/:pictureId", (req, res, next) =>
    pictureController.getById(req, res, next)
);

router.patch("/:pictureId", (req, res, next) =>
    pictureController.update(req as unknown as  AuthenticatedRequest, res, next)
); 

router.delete("/:pictureId", (req, res, next) =>
    pictureController.delete(req as unknown as AuthenticatedRequest, res, next)
);

export default router;