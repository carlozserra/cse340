import { authenticateUser, createUser, getAllUsers } from '../models/users.js';
import { getVolunteerProjectsByUserId } from '../models/projects.js';
import bcrypt from 'bcrypt';
import { body, validationResult } from 'express-validator';

const requireLogin = (req, res, next) => {
    if (!req.session || !req.session.user) {
        req.flash('error', 'You must be logged in to access that page.');
        return res.redirect('/login');
    }

    next();
};

const requireRole = (role, redirectTo = '/') => {
    return (req, res, next) => {
        if (!req.session || !req.session.user) {
            req.flash('error', 'You must be logged in to access this page.');
            return res.redirect('/login');
        }

        if (req.session.user.role_name !== role) {
            req.flash('error', 'You do not have permission to access this page.');
            return res.redirect(redirectTo);
        }

        next();
    };
};

const userRegistrationValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Name is required')
        .bail()
        .isLength({ max: 100 })
        .withMessage('Name cannot exceed 100 characters'),
    body('email')
        .trim()
        .isEmail()
        .withMessage('Please provide a valid email address')
        .bail()
        .isLength({ max: 100 })
        .withMessage('Email cannot exceed 100 characters')
        .normalizeEmail(),
    body('password')
        .notEmpty()
        .withMessage('Password is required')
        .bail()
        .isLength({ max: 72 })
        .withMessage('Password cannot exceed 72 characters')
];

const showUserRegistrationForm = (req, res) => {
    res.render('register', { title: 'Register' });
};

const processUserRegistrationForm = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        errors.array().forEach((error) => req.flash('error', error.msg));
        return res.redirect('/register');
    }

    const { name, email, password } = req.body;

    try {
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);
        await createUser(name, email, passwordHash);

        req.flash('success', 'Registration successful! Please log in.');
        res.redirect('/');
    } catch (error) {
        console.error('Error registering user:', error);
        req.flash('error', 'An error occurred during registration. Please try again.');
        res.redirect('/register');
    }
};

const showLoginForm = (req, res) => {
    res.render('login', { title: 'Login' });
};

const showDashboard = async (req, res) => {
    const user = req.session.user;
    const volunteerProjects = await getVolunteerProjectsByUserId(user.user_id);
    res.render('dashboard', {
        title: 'Dashboard',
        name: user.name,
        email: user.email,
        volunteerProjects
    });
};

const showUsersPage = async (req, res) => {
    const users = await getAllUsers();
    res.render('users', {
        title: 'Registered Users',
        users
    });
};

const processLoginForm = async (req, res, next) => {
    const { email, password } = req.body;

    try {
        const user = await authenticateUser(email, password);
        if (!user) {
            req.flash('error', 'Invalid email or password.');
            return res.redirect('/login');
        }

        const session = req.session;
        session.regenerate((error) => {
            if (error) {
                return next(error);
            }

            req.session.user = user;
            req.flash('success', 'Login successful!');

            if (res.locals.NODE_ENV === 'development') {
                console.log('User logged in:', user);
            }

            res.redirect('/dashboard');
        });
    } catch (error) {
        console.error('Error during login:', error);
        req.flash('error', 'An error occurred during login. Please try again.');
        res.redirect('/login');
    }
};

const processLogout = (req, res, next) => {
    const session = req.session;

    session.destroy((error) => {
        if (error) {
            return next(error);
        }

        session.regenerate((regenerateError) => {
            if (regenerateError) {
                return next(regenerateError);
            }

            req.flash('success', 'Logout successful!');
            res.redirect('/login');
        });
    });
};

export {
    requireLogin,
    requireRole,
    showUserRegistrationForm,
    processUserRegistrationForm,
    userRegistrationValidation,
    showLoginForm,
    showDashboard,
    showUsersPage,
    processLoginForm,
    processLogout
};
