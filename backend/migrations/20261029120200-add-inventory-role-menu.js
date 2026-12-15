"use strict";

/**
 * Seed Inventory role menu + actions and grant to Super Admin & Admin.
 */
module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize;
    const now = new Date();

    const [existing] = await sequelize.query(
      `SELECT id FROM role_menus WHERE \`key\` = 'inventory' LIMIT 1`,
    );
    if (existing.length) return;

    await sequelize.query(
      `INSERT INTO role_menus (title, \`key\`, createdAt, updatedAt)
       VALUES ('Inventory', 'inventory', :now, :now)`,
      { replacements: { now } },
    );

    const [menus] = await sequelize.query(
      `SELECT id FROM role_menus WHERE \`key\` = 'inventory' LIMIT 1`,
    );
    const menuId = menus[0].id;

    const actions = [
      {
        title: "View Inventory",
        key: "view",
        clientPath: "/inventory/list",
        serverPath: "/inventory/list",
        requestMethod: "GET",
        list: "Inventory",
      },
      {
        title: "View Inventory Summary",
        key: "view",
        clientPath: "/inventory/summary",
        serverPath: "/inventory/summary",
        requestMethod: "GET",
        list: "Inventory",
      },
      {
        title: "View Stock Movements",
        key: "view",
        clientPath: "/inventory/movements",
        serverPath: "/inventory/movements",
        requestMethod: "GET",
        list: "Inventory",
      },
      {
        title: "Adjust Stock",
        key: "edit",
        clientPath: "/inventory/adjust",
        serverPath: "/inventory/adjust",
        requestMethod: "POST",
        list: "Inventory",
      },
    ];

    for (const action of actions) {
      await sequelize.query(
        `INSERT INTO role_menu_actions
          (title, \`key\`, clientPath, serverPath, requestMethod, list, roleMenuId, createdAt, updatedAt)
         VALUES
          (:title, :key, :clientPath, :serverPath, :requestMethod, :list, :roleMenuId, :now, :now)`,
        {
          replacements: {
            ...action,
            roleMenuId: menuId,
            now,
          },
        },
      );
    }

    const [actionRows] = await sequelize.query(
      `SELECT id FROM role_menu_actions WHERE roleMenuId = :menuId`,
      { replacements: { menuId } },
    );

    const [roles] = await sequelize.query(
      `SELECT id FROM roles WHERE title IN ('Super Admin', 'Admin')`,
    );

    for (const role of roles) {
      for (const action of actionRows) {
        await sequelize.query(
          `INSERT INTO role_actions (roleId, roleMenuActionId, createdAt, updatedAt)
           VALUES (:roleId, :roleMenuActionId, :now, :now)`,
          {
            replacements: {
              roleId: role.id,
              roleMenuActionId: action.id,
              now,
            },
          },
        );
      }
    }
  },

  async down(queryInterface) {
    const sequelize = queryInterface.sequelize;
    const [menus] = await sequelize.query(
      `SELECT id FROM role_menus WHERE \`key\` = 'inventory'`,
    );
    const menuIds = menus.map((row) => row.id);
    if (!menuIds.length) return;

    const [actions] = await sequelize.query(
      `SELECT id FROM role_menu_actions WHERE roleMenuId IN (:menuIds)`,
      { replacements: { menuIds } },
    );
    const actionIds = actions.map((row) => row.id);

    if (actionIds.length) {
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
};
