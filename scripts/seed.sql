-- Create parts table
CREATE TABLE IF NOT EXISTS parts (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  min_required INTEGER NOT NULL DEFAULT 1,
  unit TEXT NOT NULL DEFAULT 'pcs',
  compatible_models TEXT[] DEFAULT '{}'
);

-- Create tools table
CREATE TABLE IF NOT EXISTS tools (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  is_available BOOLEAN NOT NULL DEFAULT true,
  condition TEXT NOT NULL DEFAULT 'good',
  required_for_models TEXT[] DEFAULT '{}'
);

-- Seed parts
INSERT INTO parts (name, category, stock, min_required, unit, compatible_models) VALUES
  ('BNC connector (50Ω)',        'connectors',  8, 4, 'pcs', '{"DSOX1204G","DSOX3054T","EDUX1052A","DSOX1102G","MSOX3034T"}'),
  ('ADC module 12-bit',          'modules',     3, 1, 'pcs', '{"DSOX1204G","DSOX3054T","DSOX1102G","MSOX3034T"}'),
  ('Display 7" TFT',             'display',     2, 1, 'pcs', '{"DSOX1204G","EDUX1052A","DSOX1102G"}'),
  ('Power supply board',         'electrical',  5, 1, 'pcs', '{"DSOX1204G","DSOX3054T","EDUX1052A","DSOX1102G","MSOX3034T"}'),
  ('Front panel PCB',            'pcb',         4, 1, 'pcs', '{"DSOX1204G","DSOX3054T","MSOX3034T"}'),
  ('Probe ground clip',          'accessories', 1, 4, 'pcs', '{"DSOX1204G","EDUX1052A"}'),
  ('High-speed comparator IC',   'ic',          0, 2, 'pcs', '{"DSOX3054T","MSOX3034T"}'),
  ('RF shielding plate',         'mechanical',  3, 1, 'pcs', '{"DSOX3054T","MSOX3034T"}'),
  ('Logic analyzer module',      'modules',     1, 1, 'pcs', '{"MSOX3034T"}');

-- Seed tools
INSERT INTO tools (name, type, is_available, condition, required_for_models) VALUES
  ('Soldering station (Hakko)',  'soldering',    true,  'good',      '{"DSOX1204G","DSOX3054T","EDUX1052A","DSOX1102G","MSOX3034T"}'),
  ('ESD mat + wrist strap',      'safety',       true,  'good',      '{"DSOX1204G","DSOX3054T","EDUX1052A","DSOX1102G","MSOX3034T"}'),
  ('Oscilloscope calibrator',    'calibration',  true,  'good',      '{"DSOX1204G","DSOX3054T","DSOX1102G","MSOX3034T"}'),
  ('Torque screwdriver',         'assembly',     false, 'in use',    '{"DSOX1204G","DSOX3054T","MSOX3034T"}'),
  ('Multimeter (Fluke)',         'measurement',  true,  'good',      '{"DSOX3054T","EDUX1052A","MSOX3034T"}');