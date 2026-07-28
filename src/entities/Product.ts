import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
    OneToMany
} from "typeorm";

import { CartItem } from "./CartItem";


@Entity()

@Index(["name"])

export class Product {


    @PrimaryGeneratedColumn("uuid")
    id!:string;



    @Column()
    name!:string;



    @Column("decimal")
    price!:number;



    @Column()
    stock!:number;



    @Column({
        default:0
    })
    reservedStock!:number;



    @Column({
        default:"ACTIVE"
    })
    status!:string;



    @OneToMany(
        ()=>CartItem,
        item=>item.product
    )
    cartItems!:CartItem;



    @CreateDateColumn()
    createdAt!:Date;



    @UpdateDateColumn()
    updatedAt!:Date;

}