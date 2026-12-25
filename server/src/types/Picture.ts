export interface BasePicture {
    name: string;
    picture_data: string[][];
}

export interface PictureAuthor {
    user_id: string;
    username: string;
}

export interface Picture extends BasePicture {
    picture_id: string;
    author: PictureAuthor;
    created_at: string;
    updated_at: string;
}