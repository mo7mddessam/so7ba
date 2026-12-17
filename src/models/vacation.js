import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Vacation = sequelize.define(
  'Vacation',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    user_id: { type: DataTypes.UUID, allowNull: false },
    group_id: { type: DataTypes.UUID, allowNull: false },
    start_date: { type: DataTypes.DATEONLY, allowNull: false },
    end_date: { type: DataTypes.DATEONLY, allowNull: false },
  },
  { tableName: 'vacations', underscored: true, timestamps: true }
);

export default Vacation;
