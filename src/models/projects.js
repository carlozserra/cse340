
import db from "./db.js";

const getAllProjects = async () => {
    const query = `
        SELECT project_id, title, description
        FROM public.project;
    `;

    const result = await db.query(query);
    return result.rows;
};

const getProjectsByOrganizationId = async (organizationId) => {
    const query = `
        SELECT
            project_id,
            organization_id,
            title,
            description,
            location,
            date
        FROM project
        WHERE organization_id = $1
        ORDER BY date;
    `;

    const result = await db.query(query, [organizationId]);
    return result.rows;
};

const getUpcomingProjects = async (number_of_projects) => {
    const query = `
        SELECT
            p.project_id,
            p.title,
            p.description,
            p.date,
            p.location,
            p.organization_id,
            o.name AS organization_name
        FROM project p
        JOIN organization o
            ON p.organization_id = o.organization_id
        WHERE p.date >= CURRENT_DATE
        ORDER BY p.date ASC
        LIMIT $1;
    `;

    const result = await db.query(query, [number_of_projects]);
    return result.rows;
};

const getProjectDetails = async (id) => {
    const query = `
        SELECT
            p.project_id,
            p.title,
            p.description,
            p.date,
            p.location,
            p.organization_id,
            o.name AS organization_name,
            COALESCE(
                json_agg(
                    json_build_object(
                        'category_id', c.category_id,
                        'name', c.name
                    )
                    ORDER BY c.name
                ) FILTER (WHERE c.category_id IS NOT NULL),
                '[]'::json
            ) AS categories
        FROM project p
        JOIN organization o
            ON p.organization_id = o.organization_id
        LEFT JOIN project_categories pc
            ON p.project_id = pc.project_id
        LEFT JOIN category c
            ON pc.category_id = c.category_id
        WHERE p.project_id = $1;
        GROUP BY
            p.project_id,
            p.title,
            p.description,
            p.date,
            p.location,
            p.organization_id,
            o.name;
    `;

    const result = await db.query(query, [id]);
    return result.rows[0];
};

export {
    getProjectsByOrganizationId,
    getUpcomingProjects,
    getProjectDetails
};