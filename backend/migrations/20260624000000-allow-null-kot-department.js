"use strict";

/**
 * Allow KOTs to have no department.
 *
 * Products without an assigned department legitimately produce order items with
 * no department, so the KOT they roll up into must allow a NULL departmentId.
 * The original FK was NOT NULL with ON DELETE RESTRICT; switch the column to
 * nullable and the FK to ON DELETE SET NULL (matching the Sequelize model).
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    // The FK is auto-named by MySQL (e.g. kots_ibfk_2); look it up so this works
    // regardless of how the constraint was named in a given environment.
    const [fks] = await queryInterface.sequelize.query(
      `SELECT CONSTRAINT_NAME FROM information_schema.KEY_COLUMN_USAGE
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME = 'kots'
         AND COLUMN_NAME = 'departmentId'
         AND REFERENCED_TABLE_NAME = 'departments'`,
    );

    for (const { CONSTRAINT_NAME } of fks) {
      await queryInterface.removeConstraint("kots", CONSTRAINT_NAME);
    }

    await queryInterface.changeColumn("kots", "departmentId", {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    await queryInterface.addConstraint("kots", {
      fields: ["departmentId"],
      type: "foreign key",
      name: "kots_departmentId_fkey",
      references: { table: "departments", field: "id" },
      onDelete: "SET NULL",
      onUpdate: "CASCADE",
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeConstraint("kots", "kots_departmentId_fkey");

    // NOTE: this will fail if any KOT rows have a NULL departmentId.
    await queryInterface.changeColumn("kots", "departmentId", {
      type: Sequelize.INTEGER,
      allowNull: false,
    });

    await queryInterface.addConstraint("kots", {
      fields: ["departmentId"],
      type: "foreign key",
      name: "kots_ibfk_2",
      references: { table: "departments", field: "id" },
      onDelete: "RESTRICT",
      onUpdate: "CASCADE",
    });
  },
};
