

import {
  registerUser,
  loginUser,
  getUserById,
  updateUser,
  deleteUser,
} from '../services/userservice.js';

import {
  verifyEmail,
  resendCode,
} from '../services/emailVerifyService.js';



export async function register(req, res, next) {
  try {
    const { display_name, email, password, gender } = req.body;
    const user = await registerUser({ display_name, email, password, gender });
    res.status(201).json(user);
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const result = await loginUser({ email, password });
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await getUserById(req.user.id);
    res.status(200).json(user);
  } catch (err) {
    next(err);
  }
}

export async function updateMe(req, res, next) {
  try {
    const { display_name, email, password, current_password, gender } = req.body;
    const user = await updateUser(req.user.id, {
      display_name,
      email,
      password,
      current_password,
      gender,
    });
    res.status(200).json(user);
  } catch (err) {
    next(err);
  }
}

export async function deleteMe(req, res, next) {
  try {
    const result = await deleteUser(req.user.id, req.body.password);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
export async function verify(req, res, next) {
  try {
    res.json(await verifyEmail(req.body.email, req.body.code));
  } catch (err) {
    next(err);
  }
}

export async function resend(req, res, next) {
  try {
    res.json(await resendCode(req.body.email));
  } catch (err) {
    next(err);
  }
}
