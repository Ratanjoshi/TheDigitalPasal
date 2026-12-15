"use strict";

/**
 * Grant Inventory bulk-upload action to Super Admin & Admin
 * (missed in the original inventory menu seed).
 */
module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize;
    const now = new Date();

    const [menus] = await sequelize.query(
      `SELECT id FROM role_menus WHERE \`key\` = 'inventory' LIMIT 1`,
    );
    if (!menus.length) return;
    const menuId = menus[0].id;

    const [existing] = await sequelize.query(
      `SELECT id FROM role_menu_actions
       WHERE roleMenuId = :menuId AND serverPath = '/inventory/bulk-upload'
       LIMIT 1`,
      { replacements: { menuId } },
    );
    if (existing.length) return;

    await sequelize.query(
      `INSERT INTO role_menu_actions
        (title, \`key\`, clientPath, serverPath, requestMethod, list, roleMenuId, createdAt, updatedAt)
       VALUES
        ('Bulk Upload Stock', 'edit', '/inventory/bulk-upload', '/inventory/bulk-upload', 'POST', 'Inventory', :menuId, :now, :now)`,
      { replacements: { menuId, now } },
    );

    const [actions] = await sequelize.query(
      `SELECT id FROM role_menu_actions
       WHERE roleMenuId = :menuId AND serverPath = '/inventory/bulk-upload'
       LIMIT 1`,
      { replacements: { menuId } },
    );
    const actionId = actions[0]?.id;
    if (!actionId) return;

    const [roles] = await sequelize.query(
      `SELECT id FROM roles WHERE title IN ('Super Admin', 'Admin')`,
    );

    for (const role of roles) {
      await sequelize.query(
        `INSERT INTO role_actions (roleId, roleMenuActionId, createdAt, updatedAt)
         VALUES (:roleId, :roleMenuActionId, :now, :now)`,
        {
          replacements: {
            roleId: role.id,
            roleMenuActionId: actionId,
            now,
          },
        },
      );
    }
  },

  async down(queryInterface) {
    const sequelize = queryInterface.sequelize;
    const [actions] = await sequelize.query(
      `SELECT id FROM role_menu_actions WHERE serverPath = '/inventory/bulk-upload'`,
    );
    const actionIds = actions.map((row) => row.id);
    if (!actionIds.length) return;

    await sequelize.query(
      `DELETE FROM role_actions WHERE roleMenuActionId IN (:actionIds)`,
      { replacements: { actionIds } },
    );
    await sequelize.query(
      `DELETE FROM role_menu_actions WHERE id IN (:actionIds)`,
      { replacements: { actionIds } },
    );
  },
};
