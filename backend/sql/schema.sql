-- DB objects for Student + Marks (normalized)
CREATE TABLE IF NOT EXISTS students (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(50),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS marks (
  id SERIAL PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  subject VARCHAR(150) NOT NULL,
  marks INTEGER NOT NULL CHECK (marks >= 0),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- optional: sample data
INSERT INTO students (name, email, phone) VALUES
('Alice','alice@example.com','+911234567890'),
('Bob','bob@example.com','+911234567891');

INSERT INTO marks (student_id, subject, marks) VALUES
(1,'Math',95),(1,'Physics',88),(2,'Math',76);
