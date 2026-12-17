import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { User, Group, Membership } from '../models/index.js';
import { httpError } from '../utils/httpError.js';

let client;
const s3 = () => (client ??= new S3Client({ region: process.env.AWS_REGION }));

function imageType(b) {
  if (b.subarray(0, 3).toString('hex') === 'ffd8ff') return 'image/jpeg';
  if (b.subarray(0, 4).toString('hex') === '89504e47') return 'image/png';
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  throw httpError(400, 'JPEG, PNG or WEBP only');
}

async function put(key, file) {
  if (!file) throw httpError(400, 'image is required');
  await s3().send(new PutObjectCommand({
    Bucket: process.env.AWS_BUCKET,
    Key: key,
    Body: file.buffer,
    ContentType: imageType(file.buffer),
  }));
}

async function link(key) {
  if (!key) return { url: null };
  const command = new GetObjectCommand({ Bucket: process.env.AWS_BUCKET, Key: key });
  return { url: await getSignedUrl(s3(), command, { expiresIn: 3600 }) };
}

async function member(userId, groupId) {
  const m = await Membership.findOne({ where: { user_id: userId, group_id: groupId } });
  if (!m) throw httpError(404, 'Group not found');
  return m;
}

export async function setAvatar(userId, file) {
  const key = `avatars/${userId}`;
  await put(key, file);
  await User.update({ avatar_key: key }, { where: { id: userId } });
  return link(key);
}

export async function getAvatar(userId) {
  const user = await User.findByPk(userId);
  return link(user?.avatar_key);
}

export async function setGroupImage(userId, groupId, file) {
  const m = await member(userId, groupId);
  if (m.role === 'member') throw httpError(403, 'Admins only');
  const key = `group-images/${groupId}`;
  await put(key, file);
  await Group.update({ image_key: key }, { where: { id: groupId } });
  return link(key);
}

export async function getGroupImage(userId, groupId) {
  await member(userId, groupId);
  const group = await Group.findByPk(groupId);
  return link(group.image_key);
}
