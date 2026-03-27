import Database from 'better-sqlite3';
import path from 'path';
import bcrypt from 'bcryptjs';

const dbPath = path.join(process.cwd(), 'database.sqlite');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    role TEXT DEFAULT 'user'
  );

  CREATE TABLE IF NOT EXISTS greenhouses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    area REAL,
    location TEXT,
    description TEXT,
    status TEXT DEFAULT '正常'
  );

  CREATE TABLE IF NOT EXISTS environment_data (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    greenhouse_id INTEGER NOT NULL,
    temperature REAL,
    humidity REAL,
    soil_moisture REAL,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (greenhouse_id) REFERENCES greenhouses(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS equipment (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT,
    greenhouse_id INTEGER NOT NULL,
    location TEXT,
    status TEXT DEFAULT '正常',
    description TEXT,
    FOREIGN KEY (greenhouse_id) REFERENCES greenhouses(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS crops (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    greenhouse_id INTEGER NOT NULL,
    plant_date DATE,
    expected_harvest_date DATE,
    description TEXT,
    status TEXT DEFAULT '生长中',
    FOREIGN KEY (greenhouse_id) REFERENCES greenhouses(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS forum_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

// Seed initial data if empty
const { count } = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
if (count === 0) {
  const adminHash = bcrypt.hashSync('admin123', 10);
  const userHash = bcrypt.hashSync('123456', 10);
  
  db.exec(`
    INSERT INTO users (username, password, name, role) VALUES ('admin', '${adminHash}', '系统管理员', 'admin');
    INSERT INTO users (username, password, name, role) VALUES ('user1', '${userHash}', '张三', 'user');
    
    INSERT INTO greenhouses (name, area, location, description, status) VALUES ('A区一号棚', 500, '北区', '主要种植番茄', '运行中');
    INSERT INTO greenhouses (name, area, location, description, status) VALUES ('B区二号棚', 300, '南区', '主要种植黄瓜', '维护中');
    
    INSERT INTO environment_data (greenhouse_id, temperature, humidity, soil_moisture) VALUES (1, 25.5, 60.2, 45.0);
    INSERT INTO environment_data (greenhouse_id, temperature, humidity, soil_moisture) VALUES (1, 26.0, 58.5, 44.5);
    INSERT INTO environment_data (greenhouse_id, temperature, humidity, soil_moisture) VALUES (2, 22.1, 70.0, 50.2);
    
    INSERT INTO equipment (name, type, greenhouse_id, location, status, description) VALUES ('主控温度计', '传感器', 1, '中心位置', '正常', '高精度温度传感器');
    INSERT INTO equipment (name, type, greenhouse_id, location, status, description) VALUES ('自动喷淋系统', '执行器', 1, '顶部', '正常', '定时喷淋');
    
    INSERT INTO crops (name, greenhouse_id, plant_date, expected_harvest_date, description, status) VALUES ('樱桃番茄', 1, '2026-01-15', '2026-04-15', '抗病品种', '生长中');
    
    INSERT INTO forum_posts (user_id, title, content) VALUES (1, '欢迎来到大棚管理论坛', '大家可以在这里交流种植经验！');
    INSERT INTO forum_posts (user_id, title, content) VALUES (2, '请问番茄叶子发黄怎么办？', '最近发现A区一号棚的番茄叶片有发黄现象，求助。');
  `);
}

export default db;
