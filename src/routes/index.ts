import { Router } from "express";
import cartRoutes from "./cart.routes";
import orderRoutes from "./order.routes";
import productRoutes from "./product.routes";

const router = Router();

router.use("/cart", cartRoutes);
router.use("/order", orderRoutes);
router.use("/product", productRoutes);

export default router;