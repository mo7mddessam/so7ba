import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const flag = { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false };

export default sequelize.define(
  'AdhkarLog',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    group_id: { type: DataTypes.UUID, allowNull: false },
    user_id: { type: DataTypes.UUID, allowNull: false },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    morning: flag,
    evening: flag,
  },
  { tableName: 'adhkar_logs', underscored: true, timestamps: true }
);
