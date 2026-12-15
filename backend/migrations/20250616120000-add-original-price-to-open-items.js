"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("open_items", "originalPrice", {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
      after: "price",
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn("open_items", "originalPrice");
  },
};
