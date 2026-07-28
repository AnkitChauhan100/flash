import { AppDataSource } from "../config/data-source";
import { Order } from "../entities/Order";
import { OrderItem } from "../entities/OrderItem";
import { Cart } from "../entities/Cart";
import { CartItem } from "../entities/CartItem";
import { Product } from "../entities/Product";
import { User } from "../entities/User";
import RedisService from "./RedisServices";
import { v4 as uuidv4 } from "uuid";

export class OrderService {

    /**
     * Executes idempotent checkout using TypeORM QueryRunner transaction
     */
    static async checkout(
        userId: string,
        cartId: string,
        idempotencyKey: string
    ) {
        const orderRepo = AppDataSource.getRepository(Order);

        // 1. Idempotency Check: Prevent duplicate order processing
        const existingOrder = await orderRepo.findOne({
            where: { idempotencyKey },
            relations: ["items", "items.product"]
        });

        if (existingOrder) {
            return {
                success: true,
                isDuplicate: true,
                message: "Order already processed (Idempotent response)",
                data: existingOrder
            };
        }

        // 2. Reservation Validation: Ensure Redis active reservation exists
        const reservation = await RedisService.getReservation(userId);

        if (!reservation) {
            throw new Error("Reservation expired or not found. Please reserve stock again.");
        }

        const { productId, quantity } = reservation;

        // 3. Initiate TypeORM Transaction
        const queryRunner = AppDataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // Lock Product row for update
            const product = await queryRunner.manager.findOne(Product, {
                where: { id: productId },
                lock: { mode: "pessimistic_write" }
            });

            if (!product) {
                throw new Error("Product not found in database");
            }

            if (product.stock < quantity) {
                throw new Error("Product stock unavailable in database");
            }

            // Deduct stock in DB
            product.stock -= quantity;
            await queryRunner.manager.save(product);

            // Fetch User
            const user = await queryRunner.manager.findOne(User, { where: { id: userId } });
            if (!user) {
                throw new Error("User not found");
            }

            // Create Order
            const unitPrice = Number(product.price);
            const totalAmount = unitPrice * quantity;

            const order = queryRunner.manager.create(Order, {
                orderNumber: `ORD-${Date.now()}-${uuidv4().substring(0, 5).toUpperCase()}`,
                user: user,
                totalAmount: totalAmount,
                status: "CONFIRMED",
                paymentStatus: "PAID",
                idempotencyKey: idempotencyKey
            });

            const savedOrder = await queryRunner.manager.save(Order, order);

            // Create OrderItem
            const orderItem = queryRunner.manager.create(OrderItem, {
                order: savedOrder,
                product: product,
                quantity: quantity,
                unitPrice: unitPrice,
                subtotal: totalAmount
            });

            await queryRunner.manager.save(OrderItem, orderItem);

            // Update Cart status
            const cart = await queryRunner.manager.findOne(Cart, { where: { id: cartId } });
            if (cart) {
                cart.status = "COMPLETED";
                await queryRunner.manager.save(Cart, cart);
            }

            // Commit Transaction
            await queryRunner.commitTransaction();

            // 4. Cleanup Redis Reservation
            await RedisService.deleteReservation(userId);

            return {
                success: true,
                message: "Order placed successfully",
                data: {
                    orderId: savedOrder.id,
                    orderNumber: savedOrder.orderNumber,
                    totalAmount: savedOrder.totalAmount,
                    status: savedOrder.status,
                    paymentStatus: savedOrder.paymentStatus,
                    items: [
                        {
                            productId: product.id,
                            productName: product.name,
                            quantity,
                            unitPrice,
                            subtotal: totalAmount
                        }
                    ]
                }
            };

        } catch (error: any) {
            // Rollback DB Transaction on error
            await queryRunner.rollbackTransaction();

            // Restore Redis stock on checkout failure
            await RedisService.releaseStock(productId, quantity);

            throw new Error(`Checkout failed: ${error.message}`);
        } finally {
            await queryRunner.release();
        }
    }
}
