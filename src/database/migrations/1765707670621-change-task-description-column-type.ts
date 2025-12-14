import { MigrationInterface, QueryRunner } from "typeorm";

export class ChangeTaskDescriptionColumnType1765707670621 implements MigrationInterface {
    name = 'ChangeTaskDescriptionColumnType1765707670621'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE \`tasks\` DROP COLUMN \`title\`
        `);
        await queryRunner.query(`
            ALTER TABLE \`tasks\`
            ADD \`title\` varchar(255) NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE \`tasks\` DROP COLUMN \`description\`
        `);
        await queryRunner.query(`
            ALTER TABLE \`tasks\`
            ADD \`description\` text NULL
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE \`tasks\` DROP COLUMN \`description\`
        `);
        await queryRunner.query(`
            ALTER TABLE \`tasks\`
            ADD \`description\` varchar(255) NULL
        `);
        await queryRunner.query(`
            ALTER TABLE \`tasks\` DROP COLUMN \`title\`
        `);
        await queryRunner.query(`
            ALTER TABLE \`tasks\`
            ADD \`title\` varchar(64) NOT NULL
        `);
    }

}
