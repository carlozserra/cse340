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
export { getAllCategories, getCategoryDetails, getCategoryById };