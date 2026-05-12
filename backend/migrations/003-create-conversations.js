"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("conversations", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id"
        },
        onDelete: "CASCADE"
      },
      title: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      summary: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP")
      },
      updated_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP")
      },
      is_archived: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      domain_topic: {
        type: Sequelize.STRING(100),
        defaultValue: "general_science"
      }
    });

    await queryInterface.addIndex("conversations", ["user_id"], {
      name: "idx_conversations_user_id"
    });
    await queryInterface.addIndex("conversations", ["created_at"], {
      name: "idx_conversations_created_at"
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("conversations");
  }
};
