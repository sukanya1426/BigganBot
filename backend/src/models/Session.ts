import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
  Sequelize
} from "sequelize";

export class Session extends Model<
  InferAttributes<Session>,
  InferCreationAttributes<Session>
> {
  declare id: CreationOptional<string>;
  declare userId: string;
  declare token: string;
  declare expiresAt: Date;
  declare createdAt: CreationOptional<Date>;
  declare deviceInfo: CreationOptional<string | null>;
  declare ipAddress: CreationOptional<string | null>;
}

export const initSessionModel = (sequelize: Sequelize) => {
  Session.init(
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
      token: {
        type: DataTypes.STRING(500),
        allowNull: false,
        unique: true
      },
      expiresAt: {
        type: DataTypes.DATE,
        allowNull: false,
        field: "expires_at"
      },
      createdAt: {
        type: DataTypes.DATE,
        field: "created_at"
      },
      deviceInfo: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: "device_info"
      },
      ipAddress: {
        type: DataTypes.STRING(45),
        allowNull: true,
        field: "ip_address"
      }
    },
    {
      sequelize,
      tableName: "sessions",
      timestamps: false,
      underscored: true
    }
  );
};
