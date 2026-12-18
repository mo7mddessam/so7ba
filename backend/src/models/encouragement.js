import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

export default sequelize.define(
  'Encouragement',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    group_id: { type: DataTypes.UUID, allowNull: false },
    from_id: { type: DataTypes.UUID, allowNull: false },
    to_id: { type: DataTypes.UUID, allowNull: false },
    emoji: { type: DataTypes.STRING(10), allowNull: false },
    date: { type: DataTypes.DATEONLY, allowNull: false },
  },
  { tableName: 'encouragements', underscored: true, timestamps: true }
);
