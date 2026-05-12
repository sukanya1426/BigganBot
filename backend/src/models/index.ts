import { sequelize } from "../config/database";
import { Conversation } from "./Conversation";
import { initConversationModel } from "./Conversation";
import { initMessageModel, Message } from "./Message";
import { initMessageFeedbackModel, MessageFeedback } from "./MessageFeedback";
import { initPasswordResetModel, PasswordReset } from "./PasswordReset";
import { initSessionModel, Session } from "./Session";
import { initUserModel, User } from "./User";

export const initModels = () => {
  initUserModel(sequelize);
  initSessionModel(sequelize);
  initConversationModel(sequelize);
  initMessageModel(sequelize);
  initMessageFeedbackModel(sequelize);
  initPasswordResetModel(sequelize);

  User.hasMany(Session, { foreignKey: "userId", as: "sessions" });
  User.hasMany(Conversation, { foreignKey: "userId", as: "conversations" });
  User.hasMany(Message, { foreignKey: "userId", as: "messages" });
  User.hasMany(PasswordReset, { foreignKey: "userId", as: "passwordResets" });

  Session.belongsTo(User, { foreignKey: "userId", as: "user" });
  Conversation.belongsTo(User, { foreignKey: "userId", as: "user" });

  Conversation.hasMany(Message, {
    foreignKey: "conversationId",
    as: "messages"
  });
  Message.belongsTo(Conversation, {
    foreignKey: "conversationId",
    as: "conversation"
  });
  Message.belongsTo(User, { foreignKey: "userId", as: "user" });

  MessageFeedback.belongsTo(Message, {
    foreignKey: "messageId",
    as: "message"
  });
  Message.hasMany(MessageFeedback, {
    foreignKey: "messageId",
    as: "feedback"
  });

  PasswordReset.belongsTo(User, { foreignKey: "userId", as: "user" });
};

export { Conversation, Message, MessageFeedback, PasswordReset, Session, User };
