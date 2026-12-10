import db from './db.js'

const getAllCategories = async() => {
    const query = `SELECT category_id, name FROM public.category;`;

    const result = await db.query(query);

    return result.rows;
}

const getCategoryById = async (categoryId) => {
    const query = `
      SELECT
        category_id,
        name
      FROM public.category
      WHERE category_id = $1;
    `;

    const result = await db.query(query, [categoryId]);

    return result.rows[0];
}

const createCategory = async (name) => {
    const query = `
      INSERT INTO public.category (name)
      VALUES ($1)
      RETURNING category_id;
    `;

    const result = await db.query(query, [name]);
    if (result.rows.length === 0) {
        throw new Error('Failed to create category');
    }

    return result.rows[0].category_id;
};

const updateCategory = async (categoryId, name) => {
    const query = `
      UPDATE public.category
      SET name = $1
      WHERE category_id = $2
      RETURNING category_id;
    `;

    const result = await db.query(query, [name, categoryId]);
    if (result.rows.length === 0) {
        throw new Error('Failed to update category');
    }

    return result.rows[0].category_id;
};

const getCategoryDetails = async (categoryId) => {
    const query = `
      SELECT
        c.category_id,
        c.name,
        COALESCE(
          json_agg(
            json_build_object(
              'project_id', p.project_id,
              'title', p.title
            )
            ORDER BY p.date
          ) FILTER (WHERE p.project_id IS NOT NULL),
          '[]'::json
        ) AS projects
      FROM public.category c
      LEFT JOIN project_categories pc
        ON c.category_id = pc.category_id
      LEFT JOIN project p
        ON pc.project_id = p.project_id
      WHERE c.category_id = $1
      GROUP BY c.category_id, c.name;
    `;

    const result = await db.query(query, [categoryId]);

    return result.rows[0];
}

const getCategoriesByServiceProjectId = async (projectId) => {
    const query = `
      SELECT c.category_id, c.name
      FROM public.category c
      JOIN project_categories pc
        ON pc.category_id = c.category_id
      WHERE pc.project_id = $1
      ORDER BY c.name;
    `;

    const result = await db.query(query, [projectId]);
    return result.rows;
};

const assignCategoryToProject = async (projectId, categoryId) => {
    const query = `
      INSERT INTO project_categories (project_id, category_id)
      VALUES ($1, $2);
    `;

    await db.query(query, [projectId, categoryId]);
};

const updateCategoryAssignments = async (projectId, categoryIds) => {
    const deleteQuery = `
      DELETE FROM project_categories
      WHERE project_id = $1;
    `;

    await db.query(deleteQuery, [projectId]);

    for (const categoryId of categoryIds) {
        await assignCategoryToProject(projectId, categoryId);
    }
};

export {
    getAllCategories,
    getCategoryDetails,
    getCategoryById,
    createCategory,
    updateCategory,
    getCategoriesByServiceProjectId,
    updateCategoryAssignments
};