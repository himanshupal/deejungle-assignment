import { MigrationInterface, QueryRunner } from "typeorm";

export class AddTasksTable1765610007139 implements MigrationInterface {
    name = 'AddTasksTable1765610007139'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE \`tasks\` (
                \`id\` varchar(36) NOT NULL,
                \`title\` varchar(64) NOT NULL,
                \`description\` varchar(255) NULL,
                \`status\` enum ('0', '1', '2') NOT NULL DEFAULT '0',
                \`due_date\` datetime NOT NULL,
                \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
                \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
                \`deleted_at\` datetime(6) NULL,
                \`ownerId\` varchar(36) NOT NULL,
                PRIMARY KEY (\`id\`)
            ) ENGINE = InnoDB
        `);
        await queryRunner.query(`
            ALTER TABLE \`tasks\`
            ADD CONSTRAINT \`FK_607de52438268ab19a406349427\` FOREIGN KEY (\`ownerId\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE \`tasks\` DROP FOREIGN KEY \`FK_607de52438268ab19a406349427\`
        `);
        await queryRunner.query(`
            DROP TABLE \`tasks\`
        `);
    }

}
