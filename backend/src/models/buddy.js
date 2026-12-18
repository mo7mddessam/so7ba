import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

export default sequelize.define(
  'Buddy',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    group_id: { type: DataTypes.UUID, allowNull: false },
    requester_id: { type: DataTypes.UUID, allowNull: false },
    receiver_id: { type: DataTypes.UUID, allowNull: false },
    status: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'pending' },
  },
  { tableName: 'buddies', underscored: true, timestamps: true }
);
