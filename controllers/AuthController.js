//AuthController.js
import { getRepository } from 'typeorm';
import { Request, Response } from 'express';
import jwt from 'jsonwebtoken'; // Note: jwt is a default export
import Teacher from '../entity/Teacher.js'; // Ensure file extension is included

class AuthController {
  constructor() {}

  loginView = (req, res) => {
    res.render('teacher_login');
  };

  loginAuth = async (req, res) => {
    //Check if username and password are set
    const { username, password } = req.body;
    if (!(username && password)) {
      res.status(400).send();
      return;
    }

    const teacherRepository = getRepository(Teacher);
    let teacher;

    //Get teacher from database
    try {
      teacher = await teacherRepository.findOneOrFail({ where: { username } });
    } catch (error) {
      res.status(401).send();
      return;
    }

    //Check if encrypted password match
    if (!teacher.unencrypted_password_is_valid(password)) {
      res.status(401).send();
      return;
    }

    //Sing JWT, valid for 1 hour
    const jwtToken = jwt.sign(
      { id: teacher.id, username: teacher.username, roll: teacher.roll },
      process.env.JWT_TOKEN,
      { expiresIn: process.env.JWT_TOKEN_EXPIRES_IN_HOUR }
    );

    /// Creating Cookie for Auth
    res.cookie('jwt', jwtToken, {
      expires: new Date(Date.now() + process.env.JWT_TOKEN),
      // secure:true,
      httpOnly: true,
    });

    //Send the jwt in the response
    res.redirect('/index');
  };

  logout = (req, res) => {
    res.clearCookie('jwt');
    res.clearCookie('user');
    res.render('teacher_login');
  };
}

export default new AuthController();

