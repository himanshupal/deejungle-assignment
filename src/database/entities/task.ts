import {
  BaseEntity,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import type { User } from "./user";

export enum TaskStatus {
  TODO,
  IN_PROGRESS,
  DONE,
}

@Entity({ name: "tasks" })
export class Task extends BaseEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ length: 64 })
  title: string;

  @Column({ nullable: true })
  description: string;

  @Column("enum", { enum: TaskStatus, default: TaskStatus.TODO })
  status: string;

  @Column({ name: "due_date", type: "datetime", utc: true })
  dueDate: Date;

  @ManyToOne("User", (user: User) => user.tasks, { nullable: false, onDelete: "CASCADE" })
  owner: User;

  @CreateDateColumn({ name: "created_at", utc: true })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", utc: true })
  updatedAt: Date;

  @DeleteDateColumn({ name: "deleted_at", utc: true })
  deletedAt: Date;
}
