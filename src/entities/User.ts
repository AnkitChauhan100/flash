import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    OneToOne,
    OneToMany,
    Index
} from "typeorm";

import { Cart } from "./Cart";
import { Order } from "./Order";


@Entity()
@Index(["email"], { unique: true })
export class User {

    @PrimaryGeneratedColumn("uuid")
    id!: string;


    @Column()
    name!: string;


    @Column()
    email!: string;


    @Column()
    password!: string;


    @Column({
        default: "ACTIVE"
    })
    status!: string;


    @OneToOne(
        () => Cart,
        cart => cart.user
    )
    cart!: Cart;



    @OneToMany(
        () => Order,
        order => order.user
    )
    orders!: Order;



    @CreateDateColumn()
    createdAt!: Date;


    @UpdateDateColumn()
    updatedAt!: Date;

}