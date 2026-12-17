import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Penalty = sequelize.define(
  'Penalty',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    group_id: { type: DataTypes.UUID, allowNull: false },
    user_id: { type: DataTypes.UUID, allowNull: false },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    prayer: { type: DataTypes.STRING(10), allowNull: false },
    amount: { type: DataTypes.INTEGER, allowNull: false },
    status: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'pending' },
    excuse: { type: DataTypes.STRING(300) },
  },
  { tableName: 'penalties', underscored: true, timestamps: true }
);

export default Penalty;
