import { Request, Response } from "express";
import ReservationService from "../services/Reservation.service";

export class CartController {

    static async reserve(req: Request, res: Response) {
        try {
            const { userId, cartId, productId, quantity } = req.body;

            if (!userId || !cartId || !productId || !quantity) {
                return res.status(400).json({
                    success: false,
                    message: "userId, cartId, productId, and quantity are required"
                });
            }

            const result = await ReservationService.reserve(
                userId,
                cartId,
                productId,
                quantity
            );

            return res.status(200).json(result);

        } catch (error: any) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }
}