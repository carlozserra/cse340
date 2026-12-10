
import Express from 'express';
import {showOrganizationsPage,
        showOrganizationDetailsPage,
        showNewOrganizationForm,
        processNewOrganizationForm,
        showEditOrganizationForm,
        processEditOrganizationForm,
        organizationValidation } from './controllers/organizations.js';
import {  } from './controllers/organizations.js';
import {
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
} from './controllers/projects.js';
import {
    showCategoriesPage,
    showCategoryDetailsPage,
    showNewCategoryForm,
    processNewCategoryForm,
    showEditCategoryForm,
    processEditCategoryForm,
    categoryValidation,
    showAssignCategoriesForm,
    processAssignCategoriesForm
} from './controllers/categories.js';
import {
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
} from './controllers/users.js';
import {showHomePage} from './controllers/index.js';
import { test500Error } from './controllers/errors.js';

const router = Express.Router();

router.get('/', showHomePage);
router.get('/register', showUserRegistrationForm);
router.post('/register', userRegistrationValidation, processUserRegistrationForm);
router.get('/login', showLoginForm);
router.post('/login', processLoginForm);
router.get('/logout', processLogout);
router.get('/dashboard', requireLogin, showDashboard);
router.get('/users', requireRole('admin', '/dashboard'), showUsersPage);
router.post('/dashboard/volunteers/:projectId/remove', requireLogin, processDashboardVolunteerRemoval);
router.get('/organizations', showOrganizationsPage);
router.get('/projects', showUpcomingProjectsPage);
router.get('/new-project', requireRole('admin'), showNewProjectForm);
router.post('/new-project', requireRole('admin'), projectValidation, processNewProjectForm);
router.get('/project/:id', showProjectDetailsPage);
router.post('/project/:id/volunteer', requireLogin, processProjectVolunteerSignup);
router.post('/project/:id/unvolunteer', requireLogin, processProjectVolunteerRemoval);
router.get('/edit-project/:id', requireRole('admin'), showEditProjectForm);
router.post('/edit-project/:id', requireRole('admin'), projectValidation, processEditProjectForm);
router.get('/projects/:id', showProjectDetailsPage);
router.get('/categories', showCategoriesPage);
router.get('/new-category', requireRole('admin'), showNewCategoryForm);
router.post('/new-category', requireRole('admin'), categoryValidation, processNewCategoryForm);
router.get('/category/:id', showCategoryDetailsPage);
router.get('/edit-category/:id', requireRole('admin'), showEditCategoryForm);
router.post('/edit-category/:id', requireRole('admin'), categoryValidation, processEditCategoryForm);
router.get('/assign-categories/:projectId', requireRole('admin'), showAssignCategoriesForm);
router.post('/assign-categories/:projectId', requireRole('admin'), processAssignCategoriesForm);

//error handling route for testing 500 errors
router.get('/test-error', test500Error);
// Route for organization details page
router.get('/organization/:id', showOrganizationDetailsPage);
router.get('/edit-organization/:id', requireRole('admin'), showEditOrganizationForm);
router.post('/edit-organization/:id', requireRole('admin'), organizationValidation, processEditOrganizationForm);
// Route for new organization page
router.get('/new-organization', requireRole('admin'), showNewOrganizationForm);
// Route to handle new organization form submission
router.post('/new-organization', requireRole('admin'), organizationValidation, processNewOrganizationForm);
export default router;
