import {
    Entity,
    PrimaryGeneratedColumn,
    ManyToOne,
    OneToMany,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    Index
} from "typeorm";

import { User } from "./User";
import { OrderItem } from "./OrderItem";

@Entity()
@Index(["orderNumber"], { unique: true })
@Index(["idempotencyKey"], { unique: true })
export class Order {

    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column()
    orderNumber!: string;

    @ManyToOne(
        () => User,
        user => user.orders
    )
    user!: User;

    @OneToMany(
        () => OrderItem,
        item => item.order,
        { cascade: true }
    )
    items!: OrderItem[];

    @Column("decimal", { precision: 10, scale: 2 })
    totalAmount!: number;

    @Column({
        default: "PENDING"
    })
    status!: string;

    @Column({
        nullable: true
    })
    paymentStatus!: string;

    @Column({
        unique: true
    })
    idempotencyKey!: string;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}