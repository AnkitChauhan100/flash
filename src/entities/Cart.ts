import {

Entity,
PrimaryGeneratedColumn,
OneToOne,
JoinColumn,
OneToMany,
Column,
CreateDateColumn,
UpdateDateColumn

} from "typeorm";


import {User} from "./User";
import {CartItem} from "./CartItem";


@Entity()

export class Cart{


@PrimaryGeneratedColumn("uuid")
id!:string;



@Column({
    default:"ACTIVE"
})
status!:string;



@OneToOne(
()=>User,
user=>user.cart
)

@JoinColumn()

user!:User;




@OneToMany(
()=>CartItem,
item=>item.cart,
{
    cascade:true
})

items!:CartItem[];



@CreateDateColumn()
createdAt!:Date;



@UpdateDateColumn()
updatedAt!:Date;



}