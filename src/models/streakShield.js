import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const StreakShield = sequelize.define(
  'StreakShield',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    user_id: { type: DataTypes.UUID, allowNull: false },
    date: { type: DataTypes.DATEONLY, allowNull: false },
  },
  { tableName: 'streak_shields', underscored: true, timestamps: true }
);

export default StreakShield;
