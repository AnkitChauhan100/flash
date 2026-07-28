import { Router } from "express";
import { ProductController } from "../controllers/product.controller";

const router = Router();

router.post("/seed", ProductController.seedProduct);

export default router;
