"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize;

    // Simple products: barcode = productCode when missing
    await sequelize.query(`
      UPDATE products
      SET barcode = UPPER(TRIM(productCode))
      WHERE (hasVariant = false OR hasVariant IS NULL)
        AND productCode IS NOT NULL
        AND TRIM(productCode) <> ''
        AND (barcode IS NULL OR TRIM(barcode) = '')
    `);

    // Sized products: clear parent barcode (codes live on sizes)
    await sequelize.query(`
      UPDATE products
      SET barcode = NULL
      WHERE hasVariant = true
        AND barcode IS NOT NULL
    `);

    // Size rows: barcode = PRODUCTCODE-SIZE when missing
    await sequelize.query(`
      UPDATE product_variants AS v
      INNER JOIN products AS p ON p.id = v.productId
      SET v.barcode = CONCAT(
        UPPER(TRIM(p.productCode)),
        '-',
        UPPER(REPLACE(TRIM(v.name), ' ', '-'))
      )
      WHERE p.productCode IS NOT NULL
        AND TRIM(p.productCode) <> ''
        AND v.name IS NOT NULL
        AND TRIM(v.name) <> ''
        AND (v.barcode IS NULL OR TRIM(v.barcode) = '')
    `);
  },

  async down() {
    // Irreversible data backfill
  },
};
