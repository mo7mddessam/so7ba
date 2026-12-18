
import User from './user.js';
import Group from './group.js';
import Membership from './membership.js';
import JoinRequest from './joinRequest.js';
import PrayerLog from './prayerLog.js';
import NaflLog from './naflLog.js';
import Penalty from './penalty.js';
import Vacation from './vacation.js';
import StreakShield from './streakShield.js';
import Dua from './dua.js';
import DuaAmen from './duaAmen.js';
import Encouragement from './encouragement.js';
import Notification from './notification.js';

Group.belongsTo(User, {
  as: 'owner',
  foreignKey: 'owner_id',
});
User.hasMany(Group, {
  as: 'ownedGroups',
  foreignKey: 'owner_id',
});

User.belongsToMany(Group, {
  through: Membership,
  foreignKey: 'user_id',
  as: 'groups',
});
Group.belongsToMany(User, {
  through: Membership,
  foreignKey: 'group_id',
  as: 'members',
});

Membership.belongsTo(User, { foreignKey: 'user_id' });
Membership.belongsTo(Group, { foreignKey: 'group_id' });
User.hasMany(Membership, { foreignKey: 'user_id' });
Group.hasMany(Membership, { foreignKey: 'group_id' });

JoinRequest.belongsTo(User, { foreignKey: 'user_id' });
JoinRequest.belongsTo(Group, { foreignKey: 'group_id' });
User.hasMany(JoinRequest, { foreignKey: 'user_id' });
Group.hasMany(JoinRequest, { foreignKey: 'group_id' });

PrayerLog.belongsTo(User, { foreignKey: 'user_id' });
User.hasMany(PrayerLog, { foreignKey: 'user_id' });

NaflLog.belongsTo(User, { foreignKey: 'user_id' });
User.hasMany(NaflLog, { foreignKey: 'user_id' });

Penalty.belongsTo(User, { foreignKey: 'user_id' });
Penalty.belongsTo(Group, { foreignKey: 'group_id' });

Vacation.belongsTo(User, { foreignKey: 'user_id' });
Vacation.belongsTo(Group, { foreignKey: 'group_id' });

StreakShield.belongsTo(User, { foreignKey: 'user_id' });

Dua.belongsTo(User, { foreignKey: 'user_id' });
Dua.hasMany(DuaAmen, { foreignKey: 'dua_id' });

Encouragement.belongsTo(User, {
  as: 'sender',
  foreignKey: 'from_id',
});

Notification.belongsTo(User, {
  foreignKey: 'user_id',
});
User.hasMany(Notification, {
  foreignKey: 'user_id',
});

export {
  User,
  Group,
  Membership,
  JoinRequest,
  PrayerLog,
  NaflLog,
  Penalty,
  Vacation,
  StreakShield,
  Dua,
  DuaAmen,
  Encouragement,
  Notification,
};
