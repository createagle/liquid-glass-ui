CREATE TABLE preview_formats (
  id INTEGER PRIMARY KEY,
  extension TEXT NOT NULL UNIQUE,
  plugin TEXT NOT NULL,
  lazy_loaded BOOLEAN DEFAULT TRUE
);

INSERT INTO preview_formats (extension, plugin) VALUES
  ('pdf', 'pdfPlugin'),
  ('docx', 'officePlugin'),
  ('glb', 'model3dPlugin'),
  ('dxf', 'cadPlugin');
