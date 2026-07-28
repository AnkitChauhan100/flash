import { Request, Response } from "express";
import { OrderService } from "../services/order.services";

export class OrderController {

    static async checkout(req: Request, res: Response) {
        try {
            const { userId, cartId, idempotencyKey } = req.body;

            if (!userId || !cartId || !idempotencyKey) {
                return res.status(400).json({
                    success: false,
                    message: "userId, cartId, and idempotencyKey are required"
                });
            }

            const result = await OrderService.checkout(userId, cartId, idempotencyKey);

            return res.status(200).json(result);

        } catch (error: any) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }
}
