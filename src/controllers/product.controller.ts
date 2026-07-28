import { Request, Response } from "express";
import { AppDataSource } from "../config/data-source";
import { Product } from "../entities/Product";
import RedisService from "../services/RedisServices";

export class ProductController {

    /**
     * Seeds product into PostgreSQL and syncs initial stock to Redis for Flash Sale testing
     */
    static async seedProduct(req: Request, res: Response) {
        try {
            const { productId, name, price, stock } = req.body;

            if (!productId || !name || !price || stock === undefined) {
                return res.status(400).json({
                    success: false,
                    message: "productId, name, price, and stock are required"
                });
            }

            const productRepo = AppDataSource.getRepository(Product);

            let product = await productRepo.findOne({ where: { id: productId } });

            if (product) {
                product.name = name;
                product.price = price;
                product.stock = stock;
            } else {
                product = productRepo.create({
                    id: productId,
                    name,
                    price,
                    stock,
                    status: "ACTIVE"
                });
            }

            await productRepo.save(product);

            // Seed stock directly into Redis for atomic Lua reservation
            await RedisService.seedStock(productId, stock);

            // Optional: Populate product cache
            await RedisService.setProductCache(productId, product);

            return res.status(200).json({
                success: true,
                message: "Product seeded successfully into DB and Redis",
                data: product
            });

        } catch (error: any) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
}
