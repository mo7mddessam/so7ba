import User from './user.js';
import Group from './group.js';
import Membership from './membership.js';
import JoinRequest from './joinRequest.js';

Group.belongsTo(User, { as: 'owner', foreignKey: 'owner_id' });
User.hasMany(Group, { as: 'ownedGroups', foreignKey: 'owner_id' });

User.belongsToMany(Group, { through: Membership, foreignKey: 'user_id', as: 'groups' });
Group.belongsToMany(User, { through: Membership, foreignKey: 'group_id', as: 'members' });

Membership.belongsTo(User, { foreignKey: 'user_id' });
Membership.belongsTo(Group, { foreignKey: 'group_id' });
User.hasMany(Membership, { foreignKey: 'user_id' });
Group.hasMany(Membership, { foreignKey: 'group_id' });

JoinRequest.belongsTo(User, { foreignKey: 'user_id' });
JoinRequest.belongsTo(Group, { foreignKey: 'group_id' });
User.hasMany(JoinRequest, { foreignKey: 'user_id' });
Group.hasMany(JoinRequest, { foreignKey: 'group_id' });
export { User, Group, Membership, JoinRequest };
