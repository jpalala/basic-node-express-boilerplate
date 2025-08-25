import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

const _checkJwt = async (req, res, next) => {
  let jwtCookieToken = req.cookies.jwt;
  let jwtPayload;

  try {
    jwtPayload = jwt.verify(jwtCookieToken, process.env.JWT_TOKEN);
    res.locals.jwtPayload = jwtPayload;
  } catch (err) {
    if (next === 'redirect') {
      return res.redirect('/'); // Or a different login page path
    }
    res.status(401).render('teacher_login', { error: '401 (unauthorized), Please log in first' });
    return;
  }

  const { id, username, roll } = jwtPayload;
  const jwtToken = jwt.sign({ id, username, roll }, process.env.JWT_TOKEN, {
    expiresIn: process.env.JWT_TOKEN_EXPIRES_IN_HOUR,
  });

  res.cookie('jwt', jwtToken, {
    expires: new Date(Date.now() + parseInt(process.env.JWT_TOKEN)),
    httpOnly: true,
  });

  res.cookie('user', jwtPayload, {
    expires: new Date(Date.now() + parseInt(process.env.JWT_TOKEN)),
  });

  if (next === 'redirect') {
    res.redirect('index');
  } else {
    next();
  }
};

export const checkJwt = (req, res, next) => {
  _checkJwt(req, res, next);
};

export const isLogged = (req, res, next) => {
  _checkJwt(req, res, 'redirect');
};


