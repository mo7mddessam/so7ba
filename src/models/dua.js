import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Dua = sequelize.define(
  'Dua',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    group_id: { type: DataTypes.UUID, allowNull: false },
    user_id: { type: DataTypes.UUID, allowNull: false },
    text: { type: DataTypes.STRING(300), allowNull: false },
  },
  { tableName: 'duas', underscored: true, timestamps: true }
);

export default Dua;
