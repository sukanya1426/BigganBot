"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("messages", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      conversation_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "conversations",
          key: "id"
        },
        onDelete: "CASCADE"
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
      role: {
        type: Sequelize.ENUM("user", "assistant"),
        allowNull: false
      },
      content: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP")
      },
      tokens_used: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      is_edited: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      edited_at: {
        type: Sequelize.DATE,
        allowNull: true
      }
    });

    await queryInterface.addIndex("messages", ["conversation_id"], {
      name: "idx_messages_conversation_id"
    });
    await queryInterface.addIndex("messages", ["user_id"], {
      name: "idx_messages_user_id"
    });
    await queryInterface.addIndex("messages", ["created_at"], {
      name: "idx_messages_created_at"
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("messages");
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_messages_role";');
  }
};
