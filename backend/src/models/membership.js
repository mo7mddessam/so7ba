import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Membership = sequelize.define(
  'Membership',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: { type: DataTypes.UUID, allowNull: false },
    group_id: { type: DataTypes.UUID, allowNull: false },
    role: { type: DataTypes.STRING, allowNull: false, defaultValue: 'member' },
    nickname: { type: DataTypes.STRING(50) },
  },
  {
    tableName: 'memberships',
    underscored: true,
    timestamps: true,
  }
);

export default Membership;
