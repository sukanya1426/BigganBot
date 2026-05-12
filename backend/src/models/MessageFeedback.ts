import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
  Sequelize
} from "sequelize";

export class MessageFeedback extends Model<
  InferAttributes<MessageFeedback>,
  InferCreationAttributes<MessageFeedback>
> {
  declare id: CreationOptional<string>;
  declare messageId: string;
  declare rating: CreationOptional<number | null>;
  declare isHelpful: CreationOptional<boolean | null>;
  declare feedbackText: CreationOptional<string | null>;
  declare createdAt: CreationOptional<Date>;
}

export const initMessageFeedbackModel = (sequelize: Sequelize) => {
  MessageFeedback.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      messageId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: "message_id"
      },
      rating: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      isHelpful: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
        field: "is_helpful"
      },
      feedbackText: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: "feedback_text"
      },
      createdAt: {
        type: DataTypes.DATE,
        field: "created_at"
      }
    },
    {
      sequelize,
      tableName: "message_feedback",
      timestamps: false,
      underscored: true
    }
  );
};
