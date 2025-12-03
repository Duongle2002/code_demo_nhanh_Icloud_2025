const express = require('express');
const { Pool } = require('pg');
const app = express();

// Sử dụng port do Render cung cấp hoặc 3000 nếu chạy local
const port = process.env.PORT || 3000;

// Cấu hình kết nối Database lấy từ biến môi trường DATABASE_URL
// Tham khảo Bảng 3.1-1 trong báo cáo [cite: 148]
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false
});

app.get('/', (req, res) => {
  res.send(`
    <h1>Demo Kết Nối Render + PostgreSQL</h1>
    <p>Server đang chạy!</p>
    <a href="/db-test">Click vào đây để test Database</a>
  `);
});

app.get('/db-test', async (req, res) => {
  try {
    const client = await pool.connect();
    
    // 1. Tạo bảng demo nếu chưa có (Demo tính năng Migration đơn giản)
    await client.query(`
      CREATE TABLE IF NOT EXISTS demo_visitors (
        id SERIAL PRIMARY KEY,
        visit_time TIMESTAMP DEFAULT NOW()
      );
    `);

    // 2. Insert dữ liệu mới (Demo tính năng Ghi)
    await client.query('INSERT INTO demo_visitors DEFAULT VALUES');

    // 3. Lấy dữ liệu ra (Demo tính năng Đọc)
    const result = await client.query('SELECT * FROM demo_visitors ORDER BY id DESC LIMIT 10');
    
    const results = { 'results': (result) ? result.rows : null };
    
    res.send(`
      <h2>Kết nối Database Thành Công!</h2>
      <p>Đã ghi nhận lượt truy cập mới vào bảng 'demo_visitors'.</p>
      <pre>${JSON.stringify(results, null, 2)}</pre>
      <br>
      <a href="/">Quay lại</a>
    `);
    
    client.release();
  } catch (err) {
    console.error(err);
    res.send("Lỗi kết nối Database: " + err);
  }
});

app.listen(port, () => {
  console.log(`App đang chạy tại port ${port}`);
});