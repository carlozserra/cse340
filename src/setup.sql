
-- ========================================
-- ORGANIZATION TABLE
-- ========================================

CREATE TABLE organization (
    organization_id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    contact_email VARCHAR(255) NOT NULL,
    logo_filename VARCHAR(255) NOT NULL
);

-- ========================================
-- ORGANIZATION DATA
-- ========================================

INSERT INTO organization (
    name,
    description,
    contact_email,
    logo_filename
)
VALUES
(
    'BrightFuture Builders',
    'A nonprofit focused on improving community infrastructure through sustainable construction projects.',
    'info@brightfuturebuilders.org',
    'brightfuture-logo.png'
),
(
    'GreenHarvest Growers',
    'An urban farming collective promoting food sustainability and education in local neighborhoods.',
    'contact@greenharvest.org',
    'greenharvest-logo.png'
),
(
    'UnityServe Volunteers',
    'A volunteer coordination group supporting local charities and service initiatives.',
    'hello@unityserve.org',
    'unityserve-logo.png'
);

-- ========================================
-- PROJECT TABLE
-- ========================================

CREATE TABLE project (
    project_id SERIAL PRIMARY KEY,
    organization_id INT NOT NULL
        REFERENCES organization(organization_id),
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    location VARCHAR(255) NOT NULL,
    date DATE NOT NULL
);

-- ========================================
-- PROJECT DATA
-- ========================================

INSERT INTO project (
    organization_id,
    title,
    description,
    location,
    date
)
VALUES
(1, 'Community Park Renovation', 'Volunteers will help renovate a local park, including landscaping and playground equipment installation.', '123 Main St, Hometown', '2024-07-15'),
(1, 'Neighborhood Clean-Up', 'Join us for a community clean-up event to beautify our streets and public spaces.', '456 Elm St, Hometown', '2024-08-10'),
(1, 'Habitat for Humanity Build', 'Assist in building homes for families in need as part of our ongoing partnership with Habitat for Humanity.', '789 Oak St, Hometown', '2024-09-05'),
(1, 'Sustainable Garden Workshop', 'Learn about sustainable gardening practices and help create a community garden.', '321 Pine St, Hometown', '2024-10-12'),
(1, 'Youth Mentorship Program', 'Volunteer to mentor local youth through educational and recreational activities.', '654 Maple St, Hometown', '2024-11-20'),

(2, 'Urban Farm Tour & Workshop', 'Participate in a guided tour of our urban farm and learn about sustainable agriculture.', '987 Cedar St, Hometown', '2024-07-22'),
(2, 'Community Composting Initiative', 'Help set up a community composting program to reduce waste and promote sustainability.', '543 Birch St, Hometown', '2024-08-18'),
(2, 'Farm-to-School Program Launch', 'Assist in launching our farm-to-school program to provide fresh produce to local schools.', '210 Spruce St, Hometown', '2024-09-15'),
(2, 'Seasonal Harvest Festival', 'Join us for a festival celebrating the harvest season with local food and activities.', '876 Willow St, Hometown', '2024-10-25'),
(2, 'Volunteer Training Session', 'Attend a training session to become a certified volunteer for our urban farming projects.', '432 Aspen St, Hometown', '2024-11-30'),

(3, 'Charity Fundraising Gala', 'Help organize and run our annual fundraising gala to support local charities.', '135 Chestnut St, Hometown', '2024-07-29'),
(3, 'Holiday Toy Drive', 'Collect and distribute toys to children in need during the holiday season.', '246 Walnut St, Hometown', '2024-08-25'),
(3, 'Senior Center Volunteer Day', 'Spend a day volunteering at the local senior center, assisting with activities and events.', '357 Poplar St, Hometown', '2024-09-20'),
(3, 'Community Health Fair', 'Participate in organizing a health fair to provide free screenings and health education.', '468 Fir St, Hometown', '2024-10-30'),
(3, 'Neighborhood Safety Workshop', 'Help conduct workshops on neighborhood safety and emergency preparedness.', '579 Hemlock St, Hometown', '2024-11-15');

-- ========================================
-- CATEGORY TABLE
-- ========================================

CREATE TABLE category (
    category_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

-- ========================================
-- CATEGORY DATA
-- ========================================

INSERT INTO category (name)
VALUES
    ('Educational'),
    ('Community Service'),
    ('Environmental'),
    ('Health and Wellness');

-- ========================================
-- PROJECT CATEGORIES TABLE
-- ========================================

CREATE TABLE project_categories (
    project_id INT NOT NULL
        REFERENCES project(project_id)
        ON DELETE CASCADE,
    category_id INT NOT NULL
        REFERENCES category(category_id)
        ON DELETE CASCADE,
    PRIMARY KEY (project_id, category_id)
);

-- ========================================
-- ASSIGN CATEGORIES TO PROJECTS
-- ========================================

INSERT INTO project_categories (project_id, category_id)
VALUES
    -- BrightFuture Builders
    (1, 2),
    (2, 3),
    (2, 2),
    (3, 2),
    (4, 3),
    (4, 1),
    (5, 1),

    -- GreenHarvest Growers
    (6, 3),
    (6, 1),
    (7, 3),
    (8, 1),
    (8, 3),
    (9, 2),
    (9, 3),
    (10, 1),

    -- UnityServe Volunteers
    (11, 2),
    (12, 2),
    (13, 4),
    (14, 4),
    (14, 1),
    (15, 4);

-- ROLES TABLE
    CREATE TABLE roles (
    role_id SERIAL PRIMARY KEY,
    role_name VARCHAR(50) UNIQUE NOT NULL,
    role_description TEXT
);
-- ROLES DATA
INSERT INTO roles (role_name, role_description) VALUES 
    ('user', 'Standard user with basic access'),
    ('admin', 'Administrator with full system access');

-- Verify the data was inserted
SELECT * FROM roles;


-- USERS TABLE
CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role_id INTEGER REFERENCES roles(role_id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Verify the users table was created
-- Insert a test user
INSERT INTO users (name, email, password_hash, role_id) 
VALUES ('testuser', 'test@example.com', 'placeholder_hash', 1);

-- Join users and roles to see complete information
SELECT u.user_id, u.name, u.email, r.role_name, r.role_description
FROM users u
JOIN roles r ON u.role_id = r.role_id;

-- Delete the test user
DELETE FROM users WHERE email = 'test@example.com';

-- Track user volunteer signups for service projects
CREATE TABLE project_volunteers (
    user_id INT NOT NULL
        REFERENCES users(user_id)
        ON DELETE CASCADE,
    project_id INT NOT NULL
        REFERENCES project(project_id)
        ON DELETE CASCADE,
    PRIMARY KEY (user_id, project_id)
);