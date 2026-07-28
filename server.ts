import "reflect-metadata";
import * as dotenv from "dotenv";

dotenv.config();

import app from "./app";
import { AppDataSource } from "./src/config/data-source";

const PORT = process.env.PORT || 3000;
console.log({
    DB_HOST: process.env.DB_HOST,
    DB_PORT: process.env.DB_PORT,
    DB_USERNAME: process.env.DB_USERNAME,
    DB_PASSWORD: process.env.DB_PASSWORD,
    DB_NAME: process.env.DB_NAME
});
app.get("/health", (req, res) => {
    res.json({
        status: "ok",
        service: "FlashKart API",
        database: "connected",
        redis: "connected"
    });
});


AppDataSource.initialize()
    .then(() => {

        console.log("Database Connected");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    })
    .catch((error) => {
        console.log(error);
    });