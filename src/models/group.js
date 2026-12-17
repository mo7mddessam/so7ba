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
    penalty_amount: { type: DataTypes.INTEGER },
    penalty_time: { type: DataTypes.STRING(5) },
    penalties_public: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    penalize_alone: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    penalize_unlogged: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    max_vacation_days: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 14 },
    monthly_prize: { type: DataTypes.STRING(200) },
    image_key: { type: DataTypes.STRING },
  },
  { tableName: 'groups', underscored: true, timestamps: true }
);

export default Group;
