import { v2 as cloudinary } from 'cloudinary';
import { User, Group, Membership } from '../models/index.js';
import { httpError } from '../utils/httpError.js';

let configured = false;
function cld() {
  if (!configured) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    configured = true;
  }
  return cloudinary;
}

function checkImage(b) {
  const ok =
    b.subarray(0, 3).toString('hex') === 'ffd8ff' ||
    b.subarray(0, 4).toString('hex') === '89504e47' ||
    (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP');
  if (!ok) throw httpError(400, 'JPEG, PNG or WEBP only');
}

function upload(publicId, file) {
  if (!file) throw httpError(400, 'image is required');
  checkImage(file.buffer);

  return new Promise((resolve, reject) => {
    cld().uploader
      .upload_stream({ public_id: publicId, overwrite: true, invalidate: true }, (err, result) =>
        err ? reject(httpError(502, 'Image upload failed')) : resolve(result)
      )
      .end(file.buffer);
  });
}

const link = (key) => ({ url: key ? cld().url(key, { secure: true }) : null });

async function member(userId, groupId) {
  const m = await Membership.findOne({ where: { user_id: userId, group_id: groupId } });
  if (!m) throw httpError(404, 'Group not found');
  return m;
}

export async function setAvatar(userId, file) {
  const result = await upload(`so7ba/avatars/${userId}`, file);
  const key = `${result.public_id}.${result.format}?v=${result.version}`;
  await User.update({ avatar_key: result.secure_url }, { where: { id: userId } });
  return { url: result.secure_url, key };
}

export async function getAvatar(userId) {
  const user = await User.findByPk(userId);
  return { url: user?.avatar_key ?? null };
}

export async function setGroupImage(userId, groupId, file) {
  const m = await member(userId, groupId);
  if (m.role === 'member') throw httpError(403, 'Admins only');
  const result = await upload(`so7ba/groups/${groupId}`, file);
  await Group.update({ image_key: result.secure_url }, { where: { id: groupId } });
  return { url: result.secure_url };
}

export async function getGroupImage(userId, groupId) {
  await member(userId, groupId);
  const group = await Group.findByPk(groupId);
  return { url: group.image_key ?? null };
}
