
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
        WHERE p.project_id = $1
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

const createProject = async (title, description, location, date, organizationId) => {
    const query = `
        INSERT INTO project (title, description, location, date, organization_id)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING project_id;
    `;

    const queryParams = [title, description, location, date, organizationId];
    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error('Failed to create project');
    }

    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log('Created new project with ID:', result.rows[0].project_id);
    }

    return result.rows[0].project_id;
};

const updateProject = async (projectId, title, description, location, date, organizationId) => {
    const query = `
        UPDATE project
        SET title = $1,
            description = $2,
            location = $3,
            date = $4,
            organization_id = $5
        WHERE project_id = $6
        RETURNING project_id;
    `;

    const queryParams = [title, description, location, date, organizationId, projectId];
    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error('Failed to update project');
    }

    return result.rows[0].project_id;
};

const isProjectVolunteer = async (userId, projectId) => {
    const query = `
        SELECT EXISTS (
            SELECT 1
            FROM project_volunteers
            WHERE user_id = $1 AND project_id = $2
        ) AS is_volunteer;
    `;

    const result = await db.query(query, [userId, projectId]);
    return result.rows[0].is_volunteer;
};

const addProjectVolunteer = async (userId, projectId) => {
    const query = `
        INSERT INTO project_volunteers (user_id, project_id)
        VALUES ($1, $2)
        ON CONFLICT (user_id, project_id) DO NOTHING;
    `;

    await db.query(query, [userId, projectId]);
};

const removeProjectVolunteer = async (userId, projectId) => {
    const query = `
        DELETE FROM project_volunteers
        WHERE user_id = $1 AND project_id = $2;
    `;

    await db.query(query, [userId, projectId]);
};

const getVolunteerProjectsByUserId = async (userId) => {
    const query = `
        SELECT
            p.project_id,
            p.title,
            p.date,
            p.location,
            p.organization_id,
            o.name AS organization_name
        FROM project_volunteers pv
        JOIN project p
            ON pv.project_id = p.project_id
        JOIN organization o
            ON p.organization_id = o.organization_id
        WHERE pv.user_id = $1
        ORDER BY p.date, p.title;
    `;

    const result = await db.query(query, [userId]);
    return result.rows;
};

export {
    getProjectsByOrganizationId,
    getUpcomingProjects,
    getProjectDetails,
    createProject,
    updateProject,
    isProjectVolunteer,
    addProjectVolunteer,
    removeProjectVolunteer,
    getVolunteerProjectsByUserId
};