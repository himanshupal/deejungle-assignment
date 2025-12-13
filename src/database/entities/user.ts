import {
  BaseEntity,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import type { Task } from "./task";

@Entity({ name: "users" })
export class User extends BaseEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "first_name" })
  firstName: string;

  @Column({ name: "last_name", nullable: true })
  lastName?: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @OneToMany("Task", (task: Task) => task.owner)
  tasks: Task[];

  @CreateDateColumn({ name: "created_at", utc: true })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", utc: true })
  updatedAt: Date;

  @DeleteDateColumn({ name: "deleted_at", utc: true })
  deletedAt: Date;
}
