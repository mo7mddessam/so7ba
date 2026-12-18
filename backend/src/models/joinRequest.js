import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const JoinRequest = sequelize.define(
  'JoinRequest',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: { type: DataTypes.UUID, allowNull: false },
    group_id: { type: DataTypes.UUID, allowNull: false },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'pending',
    },
  },
  {
    tableName: 'join_requests',
    underscored: true,
    timestamps: true,
  }
);

export default JoinRequest;
