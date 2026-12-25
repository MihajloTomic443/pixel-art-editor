import { randomUUID } from "crypto";
import { Picture, BasePicture } from "../types/Picture";
import { PictureRepository } from "../repositories/PictureRepository";

export class PictureService {

    private pictureRepository: PictureRepository;

    constructor() {
        this.pictureRepository = new PictureRepository();
    }

    private validateName(name: unknown): asserts name is string {
    if (typeof name !== "string" || name.length < 1 || name.length > 40) {
        throw new Error("INVALID_DATA");
    }
    }

    private validatePictureData(pictureData: unknown): asserts pictureData is string[][] {

    if (
        !Array.isArray(pictureData) ||
        !pictureData.every(column =>
            Array.isArray(column) &&
            column.every(cell => typeof cell === "string")
        )
    ) {
        throw new Error("INVALID_DATA");
    }

    const size = pictureData.length;

    if (size < 1 || size > 24) {
        throw new Error("BAD_PICTURE_DATA");
    }

    for (const column of pictureData) {
        if (column.length !== size) {
            throw new Error("BAD_PICTURE_DATA");
        }

        for (const color of column) {
            if (!/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(color)) {
                throw new Error("BAD_PICTURE_DATA");
            }
        }
    }
    }

    async create(
        name: unknown,
        pictureData: unknown,
        userId: string,
        username: string
    ): Promise<Picture> {
        this.validateName(name);
        this.validatePictureData(pictureData);
        const now = new Date().toISOString();

        const newPicture: Picture = {
            picture_id: randomUUID(),
            name: name,
            picture_data: pictureData,
            author: {
                user_id: userId,
                username: username
            },
            created_at: now,
            updated_at: now
        };

        await this.pictureRepository.create(newPicture);

        return newPicture;
    }

    async getById(pictureId: string): Promise<Picture> {

    const picture = await this.pictureRepository.findById(pictureId);

    if (!picture) {
        throw new Error("NO_SUCH_ENTITY");
    }

    return picture;
    }


    async getAll(
        limit: number = 10,
        page: number = 1,
        author?: string,
        olderFirst: boolean = false
    ): Promise<{ pictures: Picture[], total: number }> {

    if (
        !Number.isInteger(limit) ||
        limit < 1 ||
        limit > 25 ||
        !Number.isInteger(page) ||
        page < 1
    ) {
        throw new Error("INVALID_DATA");
    }

    let pictures = await this.pictureRepository.getAll();

    if (author) {
        pictures = pictures.filter(
            picture => picture.author.user_id === author
        );
    }

    pictures.sort((a, b) => {
        const dateA = new Date(a.created_at).getTime();
        const dateB = new Date(b.created_at).getTime();

        return olderFirst ? dateA - dateB : dateB - dateA;
    });

    const total = pictures.length;
    const startIndex = (page - 1) * limit;
    const paginatedPictures = pictures.slice(
        startIndex,
        startIndex + limit
    );

    return {
        pictures: paginatedPictures,
        total: total
    };
    }

    async update(
        pictureId: string,
        updates: Partial<BasePicture>,
        userId: string
    ): Promise<Picture> {

    const picture = await this.pictureRepository.findById(pictureId);

    if (!picture) {
        throw new Error("NO_SUCH_ENTITY");
    }

    if (picture.author.user_id !== userId) {
        throw new Error("NOT_YOURS");
    }

    if (updates.name !== undefined) {
        this.validateName(updates.name);
        picture.name = updates.name;
    }

    if (updates.picture_data !== undefined) {
        this.validatePictureData(updates.picture_data);
        picture.picture_data = updates.picture_data;
    }

    picture.updated_at = new Date().toISOString();

    await this.pictureRepository.update(pictureId, picture);

    return picture;
    }

    async delete(pictureId: string, userId: string): Promise<void> {

    const picture = await this.pictureRepository.findById(pictureId);

    if (!picture) {
        throw new Error("NO_SUCH_ENTITY");
    }

    if (picture.author.user_id !== userId) {
        throw new Error("NOT_YOURS");
    }

    await this.pictureRepository.delete(pictureId);
    }


}