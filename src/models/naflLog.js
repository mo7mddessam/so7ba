import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const NaflLog = sequelize.define(
  'NaflLog',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: { type: DataTypes.UUID, allowNull: false },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    type: { type: DataTypes.STRING(30), allowNull: false },
  },
  {
    tableName: 'nafl_logs',
    underscored: true,
    timestamps: true,
  }
);

export default NaflLog;
