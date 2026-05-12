"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("message_feedback", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      message_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "messages",
          key: "id"
        },
        onDelete: "CASCADE"
      },
      rating: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      is_helpful: {
        type: Sequelize.BOOLEAN,
        allowNull: true
      },
      feedback_text: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP")
      }
    });

    await queryInterface.addIndex("message_feedback", ["message_id"], {
      name: "idx_message_feedback_message_id"
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("message_feedback");
  }
};
