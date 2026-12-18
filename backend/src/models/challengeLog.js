import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

export default sequelize.define(
  'ChallengeLog',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    group_id: { type: DataTypes.UUID, allowNull: false },
    user_id: { type: DataTypes.UUID, allowNull: false },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    fasting: { type: DataTypes.STRING(10), allowNull: true },
    fasting_points: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    sadaqa: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  },
  { tableName: 'challenge_logs', underscored: true, timestamps: true }
);
