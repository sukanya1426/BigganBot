import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
  Sequelize
} from "sequelize";

export type MessageRole = "user" | "assistant";

export class Message extends Model<
  InferAttributes<Message>,
  InferCreationAttributes<Message>
> {
  declare id: CreationOptional<string>;
  declare conversationId: string;
  declare userId: string;
  declare role: MessageRole;
  declare content: string;
  declare createdAt: CreationOptional<Date>;
  declare tokensUsed: CreationOptional<number | null>;
  declare isEdited: CreationOptional<boolean>;
  declare editedAt: CreationOptional<Date | null>;
}

export const initMessageModel = (sequelize: Sequelize) => {
  Message.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      conversationId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: "conversation_id"
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: "user_id"
      },
      role: {
        type: DataTypes.ENUM("user", "assistant"),
        allowNull: false
      },
      content: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      createdAt: {
        type: DataTypes.DATE,
        field: "created_at"
      },
      tokensUsed: {
        type: DataTypes.INTEGER,
        allowNull: true,
        field: "tokens_used"
      },
      isEdited: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: "is_edited"
      },
      editedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "edited_at"
      }
    },
    {
      sequelize,
      tableName: "messages",
      timestamps: false,
      underscored: true
    }
  );
};
