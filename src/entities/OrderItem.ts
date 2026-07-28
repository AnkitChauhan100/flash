import {
    Entity,
    PrimaryGeneratedColumn,
    ManyToOne,
    Column,
    CreateDateColumn,
    UpdateDateColumn
} from "typeorm";

import { Order } from "./Order";
import { Product } from "./Product";

@Entity()
export class OrderItem {

    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @ManyToOne(
        () => Order,
        order => order.items,
        { onDelete: "CASCADE" }
    )
    order!: Order;

    @ManyToOne(
        () => Product
    )
    product!: Product;

    @Column("int")
    quantity!: number;

    @Column("decimal", { precision: 10, scale: 2 })
    unitPrice!: number;

    @Column("decimal", { precision: 10, scale: 2 })
    subtotal!: number;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
