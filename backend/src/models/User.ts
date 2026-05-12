import bcrypt from "bcryptjs";
import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
  Sequelize
} from "sequelize";

const SALT_ROUNDS = 10;

export class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
  declare id: CreationOptional<string>;
  declare email: string;
  declare username: string;
  declare passwordHash: string;
  declare fullName: CreationOptional<string | null>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
  declare lastLogin: CreationOptional<Date | null>;
  declare isActive: CreationOptional<boolean>;
  declare profilePictureUrl: CreationOptional<string | null>;
}

export const initUserModel = (sequelize: Sequelize) => {
  User.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: {
          isEmail: true
        }
      },
      username: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true
      },
      passwordHash: {
        type: DataTypes.STRING(255),
        allowNull: false,
        field: "password_hash"
      },
      fullName: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: "full_name"
      },
      createdAt: {
        type: DataTypes.DATE,
        field: "created_at"
      },
      updatedAt: {
        type: DataTypes.DATE,
        field: "updated_at"
      },
      lastLogin: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "last_login"
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: "is_active"
      },
      profilePictureUrl: {
        type: DataTypes.STRING(500),
        allowNull: true,
        field: "profile_picture_url"
      }
    },
    {
      sequelize,
      tableName: "users",
      timestamps: true,
      underscored: true,
      hooks: {
        beforeCreate: async (user) => {
          if (user.passwordHash && !user.passwordHash.startsWith("$2")) {
            user.passwordHash = await bcrypt.hash(user.passwordHash, SALT_ROUNDS);
          }
        },
        beforeUpdate: async (user) => {
          if (user.changed("passwordHash") && !user.passwordHash.startsWith("$2")) {
            user.passwordHash = await bcrypt.hash(user.passwordHash, SALT_ROUNDS);
          }
        }
      }
    }
  );
};
