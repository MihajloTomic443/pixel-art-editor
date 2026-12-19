import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";

const app = express();

const server = createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*"
    }
});

app.get("/", (req, res) => {
    res.send("Pixel Art Editor Backend radi!");
});

io.on("connection", (socket) => {
    console.log("Novi korisnik povezan!");

    socket.on("disconnect", () => {
        console.log("Korisnik se diskonektovao!");
    });
});

server.listen(8080, () => {
    console.log("Server pokrenut na portu 8080");
});