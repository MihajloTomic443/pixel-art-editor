import { readFile, writeFile } from "fs/promises";
import path from "path";
import { Picture } from "../types/Picture";

const picturesFilePath = path.join(process.cwd(), "data", "pictures.json");

export class PictureRepository {

    async getAll(): Promise<Picture[]> {
        const data = await readFile(picturesFilePath, "utf-8");
        return JSON.parse(data) as Picture[];
    }

    async findById(pictureId: string): Promise<Picture | undefined> {
        const pictures = await this.getAll();

        return pictures.find(picture => picture.picture_id === pictureId);
    }

    async create(picture: Picture): Promise<void> {
        const pictures = await this.getAll();

        pictures.push(picture);

        await writeFile(picturesFilePath, JSON.stringify(pictures, null, 4));
    }

    async update(pictureId: string, updatedPicture: Picture): Promise<void> {
        const pictures = await this.getAll();

        const index = pictures.findIndex(
            picture => picture.picture_id === pictureId
        );

        if (index === -1) {
            return;
        }

        pictures[index] = updatedPicture;

        await writeFile(picturesFilePath, JSON.stringify(pictures, null, 4));
    }

    async delete(pictureId: string): Promise<void> {
        const pictures = await this.getAll();

        const filteredPictures = pictures.filter(
            picture => picture.picture_id !== pictureId
        );

        await writeFile(
            picturesFilePath,
            JSON.stringify(filteredPictures, null, 4)
        );
    }
}