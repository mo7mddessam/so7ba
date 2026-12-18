import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const PrayerLog = sequelize.define(
  'PrayerLog',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: { type: DataTypes.UUID, allowNull: false },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    prayer: { type: DataTypes.STRING(10), allowNull: false },
    status: { type: DataTypes.STRING(10), allowNull: false },
    reason: { type: DataTypes.STRING(20) },
    reason_note: { type: DataTypes.STRING(300) },
  },
  {
    tableName: 'prayer_logs',
    underscored: true,
    timestamps: true,
  }
);

export default PrayerLog;
