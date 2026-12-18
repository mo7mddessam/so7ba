import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

export default sequelize.define(
  'Message',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    group_id: { type: DataTypes.UUID, allowNull: false },
    from_id: { type: DataTypes.UUID, allowNull: false },
    to_id: { type: DataTypes.UUID, allowNull: false },
    text: { type: DataTypes.STRING(280), allowNull: false },
    read_at: { type: DataTypes.DATE },
  },
  { tableName: 'messages', underscored: true, timestamps: true }
);
