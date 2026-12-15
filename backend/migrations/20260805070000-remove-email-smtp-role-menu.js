"use strict";

/**
 * Remove Email SMTP from role menus — not exposed in clothing admin settings.
 */
module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize;

    const [menus] = await sequelize.query(
      `SELECT id FROM role_menus WHERE \`key\` = 'smtp' OR title = 'Email SMTP'`,
    );
    const menuIds = menus.map((row) => row.id);
    if (menuIds.length === 0) return;

    const [actions] = await sequelize.query(
      `SELECT id FROM role_menu_actions WHERE roleMenuId IN (:menuIds)`,
      { replacements: { menuIds } },
    );
    const actionIds = actions.map((row) => row.id);

    if (actionIds.length > 0) {
      await sequelize.query(
        `DELETE FROM role_actions WHERE roleMenuActionId IN (:actionIds)`,
        { replacements: { actionIds } },
      );
      await sequelize.query(
        `DELETE FROM role_menu_actions WHERE id IN (:actionIds)`,
        { replacements: { actionIds } },
      );
    }

    await sequelize.query(`DELETE FROM role_menus WHERE id IN (:menuIds)`, {
      replacements: { menuIds },
    });
  },

  async down() {
    // Irreversible without re-seeding from setup.json
  },
};
