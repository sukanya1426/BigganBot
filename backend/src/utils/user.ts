import { User } from "../models/User";

export const toSafeUser = (user: User) => {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    fullName: user.fullName,
    createdAt: user.createdAt,
    lastLogin: user.lastLogin,
    isActive: user.isActive,
    profilePictureUrl: user.profilePictureUrl
  };
};
