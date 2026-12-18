import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const User = sequelize.define(
  'User',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password_hash: { type: DataTypes.STRING, allowNull: false },
    display_name: { type: DataTypes.STRING(50), allowNull: false },
    gender: { type: DataTypes.STRING(6) },
    google_id: { type: DataTypes.STRING, unique: true },
    avatar_key: { type: DataTypes.STRING },
    email_verified_at: { type: DataTypes.DATE },
    verify_code_hash: { type: DataTypes.STRING },
    verify_expires_at: { type: DataTypes.DATE },
    verify_attempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  },
  { tableName: 'users', underscored: true, timestamps: true }
);

export default User;
