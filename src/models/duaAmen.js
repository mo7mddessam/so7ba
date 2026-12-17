import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const DuaAmen = sequelize.define(
  'DuaAmen',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    dua_id: { type: DataTypes.UUID, allowNull: false },
    user_id: { type: DataTypes.UUID, allowNull: false },
  },
  { tableName: 'dua_amens', underscored: true, timestamps: true }
);

export default DuaAmen;
