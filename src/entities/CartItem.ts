import {

Entity,
PrimaryGeneratedColumn,
ManyToOne,
Column,
CreateDateColumn,
UpdateDateColumn

} from "typeorm";


import {Cart} from "./Cart";
import {Product} from "./Product";


@Entity()

export class CartItem{


@PrimaryGeneratedColumn("uuid")
id!:string;



@ManyToOne(
()=>Cart,
cart=>cart.items,
{
    onDelete:"CASCADE"
})

cart!:Cart;




@ManyToOne(
()=>Product,
product=>product.cartItems
)

product!:Product;




@Column()
quantity!:number;




@Column({
default:"ACTIVE"
})

status!:string;




@Column({
nullable:true
})

reservationExpiry!:Date;




@CreateDateColumn()
createdAt!:Date;



@UpdateDateColumn()
updatedAt!:Date;



}