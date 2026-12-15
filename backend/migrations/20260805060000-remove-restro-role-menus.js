"use strict";

/**
 * Clothing store cleanup: remove restaurant-only role menus
 * (Floor, Table, Department, Open Item, Kot, Table Report)
 * and the Daily Table Sessions report action.
 */
const RESTRO_MENU_KEYS = [
  "floor",
  "table",
  "department",
  "open-item",
  "kot",
  "table-report",
];

module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize;

    const [menus] = await sequelize.query(
      `SELECT id FROM role_menus WHERE \`key\` IN (:keys)`,
      { replacements: { keys: RESTRO_MENU_KEYS } },
    );

    const menuIds = menus.map((row) => row.id);

    if (menuIds.length > 0) {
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
    }

    // Remove restaurant-only report action if it still exists
    const [tableSessionActions] = await sequelize.query(
      `SELECT id FROM role_menu_actions
       WHERE clientPath = '/report/daily-table-sessions/:id'
          OR title = 'Daily Table Sessions'`,
    );
    const tableSessionIds = tableSessionActions.map((row) => row.id);
    if (tableSessionIds.length > 0) {
      await sequelize.query(
        `DELETE FROM role_actions WHERE roleMenuActionId IN (:ids)`,
        { replacements: { ids: tableSessionIds } },
      );
      await sequelize.query(
        `DELETE FROM role_menu_actions WHERE id IN (:ids)`,
        { replacements: { ids: tableSessionIds } },
      );
    }
  },

  async down() {
    // Irreversible without re-seeding from setup.json
  },
};
