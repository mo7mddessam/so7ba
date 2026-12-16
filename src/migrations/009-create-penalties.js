import { DataTypes, literal } from 'sequelize';

const uuidRef = (model) => ({
  type: DataTypes.UUID,
  allowNull: false,
  references: { model, key: 'id' },
  onDelete: 'CASCADE',
});

const timestamp = {
  type: DataTypes.DATE,
  allowNull: false,
  defaultValue: literal('now()'),
};

export async function up({ context: q }) {
  await q.addColumn('groups', 'penalty_amount', { type: DataTypes.INTEGER });
  await q.addColumn('groups', 'penalty_time', { type: DataTypes.STRING(5) });
  await q.addColumn('groups', 'penalties_public', {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  });

  await q.createTable('penalties', {
    id: {
      type: DataTypes.UUID,
      defaultValue: literal('gen_random_uuid()'),
      primaryKey: true,
    },
    group_id: uuidRef('groups'),
    user_id: uuidRef('users'),
    date: { type: DataTypes.DATEONLY, allowNull: false },
    prayer: { type: DataTypes.STRING(10), allowNull: false },
    amount: { type: DataTypes.INTEGER, allowNull: false },
    status: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'pending' },
    created_at: timestamp,
    updated_at: timestamp,
  });

  await q.addConstraint('penalties', {
    fields: ['group_id', 'user_id', 'date', 'prayer'],
    type: 'unique',
    name: 'penalties_unique',
  });
  await q.addColumn('groups', 'penalize_alone', {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  });
  await q.addColumn('groups', 'penalize_unlogged', {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  });
}

export async function down({ context: q }) {
  await q.dropTable('penalties');
  await q.removeColumn('groups', 'penalties_public');
  await q.removeColumn('groups', 'penalty_time');
  await q.removeColumn('groups', 'penalty_amount');
  await q.removeColumn('groups', 'penalize_unlogged');
  await q.removeColumn('groups', 'penalize_alone');
}
