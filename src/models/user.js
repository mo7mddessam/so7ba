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
  },
  { tableName: 'users', underscored: true, timestamps: true }
);

export default User;
