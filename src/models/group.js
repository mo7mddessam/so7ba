import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Group = sequelize.define(
  'Group',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    name: { type: DataTypes.STRING(80), allowNull: false },
    invite_code: { type: DataTypes.STRING(12), allowNull: false, unique: true },
    owner_id: { type: DataTypes.UUID, allowNull: false },
    description: { type: DataTypes.STRING(300) },
    gender: { type: DataTypes.STRING(6) },
  },
  { tableName: 'groups', underscored: true, timestamps: true }
);

export default Group;
