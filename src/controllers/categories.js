import { getAllCategories, getCategoryDetails } from '../models/categories.js';

const showCategoriesPage = async (req, res) => {
    const title = 'Service Categories';
    const categories = await getAllCategories();
    res.render('categories', { title, categories });
};

const showCategoryDetailsPage = async (req, res) => {
    const categoryId = req.params.id;
    const category = await getCategoryDetails(categoryId);
    if (!category) {
        const error = new Error('Category Not Found');
        error.status = 404;
        throw error;
    }

    const title = category.name;
    res.render('category-details', { title, category });
};

export { showCategoriesPage, showCategoryDetailsPage };