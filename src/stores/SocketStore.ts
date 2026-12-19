import { defineStore } from "pinia";
import { io } from "socket.io-client";

export const useSocketStore = defineStore("socket", {

    state: () => ({
        socket: io("http://localhost:8080"),
        isConnected: false,
    }),

    actions: {
        bindEvents() {
            this.socket.on("connect", () => {
                this.isConnected = true;
            });

            this.socket.on("disconnect", () => {
                this.isConnected = false;
            });
        },

        connect() {
            this.socket.connect();
        }
    },
});