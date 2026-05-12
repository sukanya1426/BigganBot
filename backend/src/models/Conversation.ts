import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
  Sequelize
} from "sequelize";

export class Conversation extends Model<
  InferAttributes<Conversation>,
  InferCreationAttributes<Conversation>
> {
  declare id: CreationOptional<string>;
  declare userId: string;
  declare title: CreationOptional<string | null>;
  declare summary: CreationOptional<string | null>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
  declare isArchived: CreationOptional<boolean>;
  declare domainTopic: CreationOptional<string>;
}

export const initConversationModel = (sequelize: Sequelize) => {
  Conversation.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: "user_id"
      },
      title: {
        type: DataTypes.STRING(255),
        allowNull: true
      },
      summary: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      createdAt: {
        type: DataTypes.DATE,
        field: "created_at"
      },
      updatedAt: {
        type: DataTypes.DATE,
        field: "updated_at"
      },
      isArchived: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: "is_archived"
      },
      domainTopic: {
        type: DataTypes.STRING(100),
        defaultValue: "general_science",
        field: "domain_topic"
      }
    },
    {
      sequelize,
      tableName: "conversations",
      timestamps: true,
      underscored: true
    }
  );
};
