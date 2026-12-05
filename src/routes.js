
import Express from 'express';
import { showOrganizationDetailsPage } from './controllers/organizations.js';
import {showOrganizationsPage} from './controllers/organizations.js';
import {showUpcomingProjectsPage, showProjectDetailsPage} from './controllers/projects.js';
import { showCategoriesPage, showCategoryDetailsPage } from './controllers/categories.js';
import {showHomePage} from './controllers/index.js';
import { test500Error } from './controllers/errors.js';

const router = Express.Router();

router.get('/', showHomePage);
router.get('/organizations', showOrganizationsPage);
router.get('/projects', showUpcomingProjectsPage);
router.get('/project/:id', showProjectDetailsPage);
router.get('/projects/:id', showProjectDetailsPage);
router.get('/categories', showCategoriesPage);
router.get('/category/:id', showCategoryDetailsPage);

//error handling route for testing 500 errors
router.get('/test-error', test500Error);
// Route for organization details page
router.get('/organization/:id', showOrganizationDetailsPage);
export default router;