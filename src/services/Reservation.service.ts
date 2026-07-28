import RedisService from "./RedisServices";
import { AppDataSource } from "../config/data-source";
import { Cart } from "../entities/Cart";
import { CartItem } from "../entities/CartItem";
import { Product } from "../entities/Product";
import { User } from "../entities/User";

class ReservationService {

    async reserve(
        userId: string,
        cartId: string,
        productId: string,
        quantity: number
    ) {
        // Step 1: Perform atomic reservation in Redis
        const result = await RedisService.reserveStock(
            productId,
            userId,
            cartId,
            quantity,
            300 // 5 minutes
        );

        if (result === -1) {
            throw new Error("Product not found or stock uninitialized");
        }

        if (result === 0) {
            throw new Error("Insufficient stock");
        }

        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

        // Step 2: Persist / Update Cart and CartItem record in database
        try {
            const cartRepo = AppDataSource.getRepository(Cart);
            const cartItemRepo = AppDataSource.getRepository(CartItem);
            const productRepo = AppDataSource.getRepository(Product);
            const userRepo = AppDataSource.getRepository(User);

            let cart = await cartRepo.findOne({
                where: { id: cartId },
                relations: ["items", "user"]
            });

            if (!cart) {
                const user = await userRepo.findOne({ where: { id: userId } });
                cart = cartRepo.create({
                    id: cartId,
                    user: user || undefined,
                    status: "ACTIVE"
                });
                await cartRepo.save(cart);
            }

            const product = await productRepo.findOne({ where: { id: productId } });

            let cartItem = await cartItemRepo.findOne({
                where: { cart: { id: cartId }, product: { id: productId } }
            });

            if (cartItem) {
                cartItem.quantity = quantity;
                cartItem.reservationExpiry = expiresAt;
                cartItem.status = "RESERVED";
            } else if (product) {
                cartItem = cartItemRepo.create({
                    cart: cart,
                    product: product,
                    quantity: quantity,
                    reservationExpiry: expiresAt,
                    status: "RESERVED"
                });
            }

            if (cartItem) {
                await cartItemRepo.save(cartItem);
            }
        } catch (dbError) {
            // Log DB sync failure; Redis holding remaining in memory guarantees concurrency safety
            console.error("Failed to sync reservation to database:", dbError);
        }

        return {
            success: true,
            message: "Stock reserved for 5 minutes",
            data: {
                userId,
                cartId,
                productId,
                quantity,
                expiresAt
            }
        };
    }
}

export default new ReservationService();