import * as service from '../services/passwordService.js';

export async function forgot(req, res, next) {
  try {
    res.json(await service.forgot(req.body.email));
  } catch (err) {
    next(err);
  }
}

export async function reset(req, res, next) {
  try {
    const { email, code, password } = req.body;
    res.json(await service.reset(email, code, password));
  } catch (err) {
    next(err);
  }
}
