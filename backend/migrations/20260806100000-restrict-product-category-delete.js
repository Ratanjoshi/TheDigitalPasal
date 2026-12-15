"use strict";

/**
 * Prevent deleting a product category while products still reference it.
 * The original products.productCategoryId FK used ON DELETE CASCADE, which
 * would wipe products when a category was removed. Switch to RESTRICT so the
 * database enforces the same rule as the API.
 */
module.exports = {
  async up(queryInterface) {
    const [fks] = await queryInterface.sequelize.query(
      `SELECT CONSTRAINT_NAME FROM information_schema.KEY_COLUMN_USAGE
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME = 'products'
         AND COLUMN_NAME = 'productCategoryId'
         AND REFERENCED_TABLE_NAME = 'product_categories'`,
    );

    for (const { CONSTRAINT_NAME } of fks) {
      await queryInterface.removeConstraint("products", CONSTRAINT_NAME);
    }

    await queryInterface.addConstraint("products", {
      fields: ["productCategoryId"],
      type: "foreign key",
      name: "products_productCategoryId_fkey",
      references: { table: "product_categories", field: "id" },
      onDelete: "RESTRICT",
      onUpdate: "CASCADE",
    });
  },

  async down(queryInterface) {
    await queryInterface.removeConstraint(
      "products",
      "products_productCategoryId_fkey",
    );

    await queryInterface.addConstraint("products", {
      fields: ["productCategoryId"],
      type: "foreign key",
      name: "products_productCategoryId_fkey",
      references: { table: "product_categories", field: "id" },
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });
  },
};
