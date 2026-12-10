import {
    getUpcomingProjects,
    getProjectDetails,
    createProject,
    updateProject,
    isProjectVolunteer,
    addProjectVolunteer,
    removeProjectVolunteer
} from '../models/projects.js';
import { getAllOrganizations } from '../models/organizations.js';
import { body, validationResult } from 'express-validator';

const projectValidation = [
    body('title')
        .trim()
        .notEmpty()
        .withMessage('Project title is required')
        .bail()
        .isLength({ min: 3, max: 200 })
        .withMessage('Project title must be between 3 and 200 characters'),
    body('description')
        .trim()
        .notEmpty()
        .withMessage('Project description is required')
        .bail()
        .isLength({ max: 999 })
        .withMessage('Project description must be less than 1000 characters'),
    body('location')
        .trim()
        .notEmpty()
        .withMessage('Project location is required')
        .bail()
        .isLength({ max: 199 })
        .withMessage('Project location must be less than 200 characters'),
    body('date')
        .trim()
        .notEmpty()
        .withMessage('Project date is required')
        .bail()
        .isISO8601()
        .withMessage('Please provide a valid date'),
    body('organizationId')
        .trim()
        .notEmpty()
        .withMessage('Organization is required')
        .bail()
        .isInt({ min: 1 })
        .withMessage('Please select a valid organization')
];

const NUMBER_OF_UPCOMING_PROJECTS = 5; // Adjust this number as needed  

const showUpcomingProjectsPage = async (req, res) => {
    const upcomingProjects = await getUpcomingProjects(NUMBER_OF_UPCOMING_PROJECTS);
    const title = 'Upcoming Service Projects';
    res.render('projects', { title, projects: upcomingProjects });
}

const showProjectDetailsPage = async (req, res) => {
    const projectId = req.params.id;
    const projectDetails = await getProjectDetails(projectId);
    if (!projectDetails) {
        const error = new Error('Project Not Found');
        error.status = 404;
        throw error;
    }

    const user = req.session.user;
    const isVolunteer = user
        ? await isProjectVolunteer(user.user_id, projectId)
        : false;
    const title = 'Project Details';
    res.render('project', { title, projectDetails, isVolunteer });
};

const processProjectVolunteerSignup = async (req, res) => {
    const projectId = req.params.id;
    const projectDetails = await getProjectDetails(projectId);
    if (!projectDetails) {
        const error = new Error('Project Not Found');
        error.status = 404;
        throw error;
    }

    await addProjectVolunteer(req.session.user.user_id, projectId);
    req.flash('success', 'You are now volunteering for this project.');
    res.redirect(`/project/${projectId}`);
};

const processProjectVolunteerRemoval = async (req, res) => {
    const projectId = req.params.id;
    await removeProjectVolunteer(req.session.user.user_id, projectId);
    req.flash('success', 'You are no longer volunteering for this project.');
    res.redirect(`/project/${projectId}`);
};

const processDashboardVolunteerRemoval = async (req, res) => {
    const projectId = req.params.projectId;
    await removeProjectVolunteer(req.session.user.user_id, projectId);
    req.flash('success', 'You are no longer volunteering for this project.');
    res.redirect('/dashboard');
};

const showNewProjectForm = async (req, res) => {
    const organizations = await getAllOrganizations();
    const title = 'Add New Service Project';

    res.render('new-project', { title, organizations });
};

const processNewProjectForm = async (req, res) => {
    const results = validationResult(req);
    if (!results.isEmpty()) {
        results.array().forEach((error) => {
            req.flash('error', error.msg);
        });
        return res.redirect('/new-project');
    }

    const { title, description, location, date, organizationId } = req.body;

    try {
        await createProject(title, description, location, date, organizationId);
        req.flash('success', 'New service project created successfully!');
        res.redirect('/projects');
    } catch (error) {
        console.error('Error creating new project:', error);
        req.flash('error', 'There was an error creating the service project.');
        res.redirect('/new-project');
    }
};

const showEditProjectForm = async (req, res) => {
    const projectId = req.params.id;
    const projectDetails = await getProjectDetails(projectId);

    if (!projectDetails) {
        const error = new Error('Project Not Found');
        error.status = 404;
        throw error;
    }

    const organizations = await getAllOrganizations();
    const title = 'Edit Service Project';
    res.render('edit-project', { title, projectDetails, organizations });
};

const processEditProjectForm = async (req, res) => {
    const projectId = req.params.id;
    const results = validationResult(req);

    if (!results.isEmpty()) {
        results.array().forEach((error) => {
            req.flash('error', error.msg);
        });
        return res.redirect(`/edit-project/${projectId}`);
    }

    const { title, description, location, date, organizationId } = req.body;

    try {
        await updateProject(projectId, title, description, location, date, organizationId);
        req.flash('success', 'Service project updated successfully!');
        res.redirect(`/project/${projectId}`);
    } catch (error) {
        console.error('Error updating service project:', error);
        req.flash('error', 'There was an error updating the service project.');
        res.redirect(`/edit-project/${projectId}`);
    }
};

export {
    showUpcomingProjectsPage,
    showProjectDetailsPage,
    showNewProjectForm,
    processNewProjectForm,
    projectValidation,
    showEditProjectForm,
    processEditProjectForm,
    processProjectVolunteerSignup,
    processProjectVolunteerRemoval,
    processDashboardVolunteerRemoval
};