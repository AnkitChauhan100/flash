import {
Router
}
from "express";


import {
CartController
}
from "../controllers/cart.controller";


const router = Router();



router.post(
"/reserve",
CartController.reserve
);



export default router;