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

const id = {
  type: DataTypes.UUID,
  defaultValue: literal('gen_random_uuid()'),
  primaryKey: true,
};

export async function up({ context: q }) {
  await q.addColumn('groups', 'max_vacation_days', {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 14,
  });

  await q.createTable('vacations', {
    id,
    user_id: uuidRef('users'),
    group_id: uuidRef('groups'),
    start_date: { type: DataTypes.DATEONLY, allowNull: false },
    end_date: { type: DataTypes.DATEONLY, allowNull: false },
    created_at: timestamp,
    updated_at: timestamp,
  });

  await q.createTable('streak_shields', {
    id,
    user_id: uuidRef('users'),
    date: { type: DataTypes.DATEONLY, allowNull: false },
    created_at: timestamp,
    updated_at: timestamp,
  });

  await q.addConstraint('streak_shields', {
    fields: ['user_id', 'date'],
    type: 'unique',
    name: 'streak_shields_user_date_unique',
  });
}

export async function down({ context: q }) {
  await q.dropTable('streak_shields');
  await q.dropTable('vacations');
  await q.removeColumn('groups', 'max_vacation_days');
}
