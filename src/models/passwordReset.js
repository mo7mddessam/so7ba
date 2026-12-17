import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

export default sequelize.define(
  'PasswordReset',
  {
    user_id: { type: DataTypes.UUID, primaryKey: true },
    code_hash: { type: DataTypes.STRING, allowNull: false },
    expires_at: { type: DataTypes.DATE, allowNull: false },
    attempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  },
  { tableName: 'password_resets', underscored: true, timestamps: false }
);
