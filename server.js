const express = require("express");
const bodyParser = require("body-parser");
const mysql = require("mysql2/promise");
const path = require("path");
const open = require("open");
const XLSX = require("xlsx");
const multer = require("multer");
const fs = require("fs");

// Set up multer for file uploads
const upload = multer({
  dest: "uploads/",
  fileFilter: (req, file, cb) => {
    const allowedTypes = [".xlsx", ".xls", ".csv"];
    const fileExtension = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(fileExtension)) {
      cb(null, true);
    } else {
      cb(new Error("Only Excel and CSV files are allowed!"), false);
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.use(express.static(path.join(__dirname, "public")));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// MySQL Database Configuration
const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "password",
  database: process.env.DB_NAME || "nilai_siswa",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

let pool;

// Initialize database connection
async function initializeDatabase() {
  try {
    // First connect without database to create it if not exists
    const tempPool = mysql.createPool({
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.user,
      password: dbConfig.password,
      waitForConnections: true,
    });

    await tempPool.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    );
    await tempPool.end();

    // Now connect to the database
    pool = mysql.createPool(dbConfig);

    console.log(`✅ Connected to MySQL database: ${dbConfig.database}`);

    // Create tables
    await createTables();

    return true;
  } catch (err) {
    console.error("❌ Error connecting to MySQL:", err.message);
    return false;
  }
}

// Create tables
async function createTables() {
  try {
    // Create mata_pelajaran table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS mata_pelajaran (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nama VARCHAR(100) NOT NULL UNIQUE,
        kode VARCHAR(20) UNIQUE,
        aktif TINYINT DEFAULT 1,
        tanggal_dibuat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ Table "mata_pelajaran" ready');

    // Create nilai table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS nilai (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nama_siswa VARCHAR(100) NOT NULL,
        mata_pelajaran_id INT DEFAULT NULL,
        mata_pelajaran VARCHAR(100) NOT NULL,
        nilai INT NOT NULL,
        keterangan TEXT,
        tanggal_input TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (mata_pelajaran_id) REFERENCES mata_pelajaran(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ Table "nilai" ready');

    // Insert default mata pelajaran
    await insertDefaultMataPelajaran();

    // Insert sample data
    await insertSampleData();
  } catch (err) {
    console.error("Error creating tables:", err.message);
  }
}

// Insert default mata pelajaran
async function insertDefaultMataPelajaran() {
  const defaultMapel = [
    ["Matematika", "MAT"],
    ["Bahasa Indonesia", "BIND"],
    ["Bahasa Inggris", "BING"],
    ["Fisika", "FIS"],
    ["Kimia", "KIM"],
    ["Biologi", "BIO"],
    ["Sejarah", "SEJ"],
    ["Geografi", "GEO"],
    ["Ekonomi", "EKO"],
    ["Sosiologi", "SOS"],
    ["Seni Budaya", "SBK"],
    ["Pendidikan Jasmani", "PENJAS"],
    ["TIK", "TIK"],
  ];

  try {
    const [rows] = await pool.query(
      "SELECT COUNT(*) as count FROM mata_pelajaran",
    );

    if (rows[0].count === 0) {
      for (const mapel of defaultMapel) {
        await pool.query(
          "INSERT INTO mata_pelajaran (nama, kode) VALUES (?, ?)",
          mapel,
        );
      }
      console.log("✅ Default mata pelajaran inserted");
    }
  } catch (err) {
    console.error("Error inserting default mata pelajaran:", err.message);
  }
}

// Insert sample data
async function insertSampleData() {
  try {
    const [rows] = await pool.query("SELECT COUNT(*) as count FROM nilai");

    if (rows[0].count === 0) {
      const [mapelRows] = await pool.query(
        "SELECT id, nama FROM mata_pelajaran LIMIT 5",
      );

      if (mapelRows.length > 0) {
        const sampleData = [
          ["Andi Pratama", 85, "Sangat Baik"],
          ["Sari Dewi", 92, "Excellent"],
          ["Budi Santoso", 78, "Baik"],
          ["Rini Kartika", 88, "Sangat Baik"],
          ["Dedi Kurniawan", 76, "Baik"],
        ];

        for (let i = 0; i < sampleData.length; i++) {
          const data = sampleData[i];
          const mapel = mapelRows[i % mapelRows.length];
          await pool.query(
            "INSERT INTO nilai (nama_siswa, mata_pelajaran_id, mata_pelajaran, nilai, keterangan) VALUES (?, ?, ?, ?, ?)",
            [data[0], mapel.id, mapel.nama, data[1], data[2]],
          );
        }
        console.log("✅ Sample data inserted");
      }
    }
  } catch (err) {
    console.error("Error inserting sample data:", err.message);
  }
}

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Routes
app.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM nilai ORDER BY tanggal_input DESC",
    );

    const [stats] = await pool.query(`
      SELECT 
        COUNT(*) as total_nilai,
        AVG(nilai) as rata_rata,
        MAX(nilai) as nilai_tertinggi,
        MIN(nilai) as nilai_terendah,
        COUNT(DISTINCT mata_pelajaran) as total_mapel,
        COUNT(DISTINCT nama_siswa) as total_siswa
      FROM nilai
    `);

    res.render("index", {
      title: "Sistem Manajemen Nilai Siswa",
      data: rows,
      stats: stats[0],
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Database error");
  }
});

app.get("/tambah", async (req, res) => {
  try {
    const [mapel] = await pool.query(
      "SELECT * FROM mata_pelajaran WHERE aktif = 1 ORDER BY nama",
    );

    res.render("tambah", {
      title: "Tambah Nilai",
      mapel: mapel,
    });
  } catch (err) {
    console.error(err.message);
    res.render("tambah", {
      title: "Tambah Nilai",
      mapel: [],
    });
  }
});

app.post("/tambah", async (req, res) => {
  const { nama_siswa, mata_pelajaran_id, mata_pelajaran, nilai, keterangan } =
    req.body;

  const selectedMataPelajaran = mata_pelajaran || mata_pelajaran_id;

  if (!nama_siswa || !selectedMataPelajaran || !nilai) {
    return res
      .status(400)
      .send("Nama siswa, mata pelajaran, dan nilai wajib diisi!");
  }

  if (nilai < 0 || nilai > 100) {
    return res.status(400).send("Nilai harus antara 0-100!");
  }

  try {
    if (mata_pelajaran_id && !mata_pelajaran) {
      const [mapelRows] = await pool.query(
        "SELECT nama FROM mata_pelajaran WHERE id = ?",
        [mata_pelajaran_id],
      );

      if (mapelRows.length === 0) {
        return res.status(400).send("Mata pelajaran tidak valid!");
      }

      await pool.query(
        "INSERT INTO nilai (nama_siswa, mata_pelajaran_id, mata_pelajaran, nilai, keterangan) VALUES (?, ?, ?, ?, ?)",
        [
          nama_siswa,
          mata_pelajaran_id,
          mapelRows[0].nama,
          parseInt(nilai),
          keterangan || "",
        ],
      );
    } else {
      await pool.query(
        "INSERT INTO nilai (nama_siswa, mata_pelajaran, nilai, keterangan) VALUES (?, ?, ?, ?)",
        [nama_siswa, selectedMataPelajaran, parseInt(nilai), keterangan || ""],
      );
    }

    res.redirect("/");
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Error menambah data");
  }
});

app.get("/edit/:id", async (req, res) => {
  const id = req.params.id;

  try {
    const [rows] = await pool.query("SELECT * FROM nilai WHERE id = ?", [id]);

    if (rows.length === 0) {
      return res.status(404).send("Data tidak ditemukan");
    }

    const [mapel] = await pool.query(
      "SELECT * FROM mata_pelajaran WHERE aktif = 1 ORDER BY nama",
    );

    res.render("edit", {
      title: "Edit Nilai",
      data: rows[0],
      mapel: mapel,
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Database error");
  }
});

app.post("/edit/:id", async (req, res) => {
  const id = req.params.id;
  const { nama_siswa, mata_pelajaran, nilai, keterangan } = req.body;

  if (!nama_siswa || !mata_pelajaran || !nilai) {
    return res.status(400).send("Semua field wajib diisi!");
  }

  if (nilai < 0 || nilai > 100) {
    return res.status(400).send("Nilai harus antara 0-100!");
  }

  try {
    await pool.query(
      "UPDATE nilai SET nama_siswa = ?, mata_pelajaran = ?, nilai = ?, keterangan = ? WHERE id = ?",
      [nama_siswa, mata_pelajaran, parseInt(nilai), keterangan || "", id],
    );

    res.redirect("/");
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Error mengupdate data");
  }
});

app.get("/hapus/:id", async (req, res) => {
  const id = req.params.id;

  try {
    const [rows] = await pool.query(
      "SELECT nama_siswa, mata_pelajaran FROM nilai WHERE id = ?",
      [id],
    );

    if (rows.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Data tidak ditemukan" });
    }

    const namaSiswa = rows[0].nama_siswa;
    const mataPelajaran = rows[0].mata_pelajaran;

    await pool.query("DELETE FROM nilai WHERE id = ?", [id]);

    // Check if request expects JSON (AJAX) or redirect (normal)
    if (
      req.xhr ||
      (req.headers.accept && req.headers.accept.indexOf("json") > -1)
    ) {
      res.json({
        success: true,
        message: `Data nilai "${namaSiswa}" (${mataPelajaran}) berhasil dihapus!`,
      });
    } else {
      res.redirect("/");
    }
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, message: "Error menghapus data" });
  }
});

// API routes
app.get("/api/nilai", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM nilai ORDER BY tanggal_input DESC",
    );
    res.json(rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Database error" });
  }
});

// Export to Excel route
app.get("/export/excel", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM nilai ORDER BY tanggal_input DESC",
    );

    // Prepare data for Excel
    const excelData = rows.map((row, index) => ({
      No: index + 1,
      "Nama Siswa": row.nama_siswa,
      "Mata Pelajaran": row.mata_pelajaran,
      Nilai: row.nilai,
      Grade:
        row.nilai >= 85
          ? "A"
          : row.nilai >= 75
            ? "B"
            : row.nilai >= 65
              ? "C"
              : "D",
      Keterangan: row.keterangan || "-",
      "Tanggal Input": new Date(row.tanggal_input).toLocaleDateString("id-ID"),
    }));

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(excelData);

    // Auto-size columns
    const range = XLSX.utils.decode_range(ws["!ref"]);
    const cols = [];
    for (let C = range.s.c; C <= range.e.c; ++C) {
      let max_width = 0;
      for (let R = range.s.r; R <= range.e.r; ++R) {
        const cell_address = XLSX.utils.encode_cell({ c: C, r: R });
        if (!ws[cell_address]) continue;
        const cell_value = ws[cell_address].v.toString();
        max_width = Math.max(max_width, cell_value.length);
      }
      cols.push({ width: Math.min(max_width + 2, 50) });
    }
    ws["!cols"] = cols;

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, "Daftar Nilai");

    // Generate filename with timestamp
    const timestamp = new Date()
      .toISOString()
      .slice(0, 19)
      .replace(/[T:]/g, "-");
    const filename = `Daftar-Nilai-${timestamp}.xlsx`;

    // Set headers for download
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

    // Write and send file
    const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
    res.send(buffer);
  } catch (err) {
    console.error("Error creating Excel file:", err);
    res.status(500).send("Error membuat file Excel");
  }
});

// Routes for mata pelajaran management
app.get("/mata-pelajaran", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM mata_pelajaran ORDER BY nama",
    );

    res.render("mata_pelajaran", {
      title: "Kelola Mata Pelajaran",
      data: rows,
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Database error");
  }
});

app.post("/mata-pelajaran/tambah", async (req, res) => {
  const { nama, kode } = req.body;

  if (!nama || !kode) {
    return res.status(400).send("Nama dan kode mata pelajaran wajib diisi!");
  }

  try {
    await pool.query("INSERT INTO mata_pelajaran (nama, kode) VALUES (?, ?)", [
      nama.trim(),
      kode.trim().toUpperCase(),
    ]);
    res.redirect("/mata-pelajaran");
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      res.status(400).send("Nama atau kode mata pelajaran sudah ada!");
    } else {
      console.error(err.message);
      res.status(500).send("Error menambah mata pelajaran");
    }
  }
});

app.post("/mata-pelajaran/hapus/:id", async (req, res) => {
  const id = req.params.id;

  try {
    // First get the mata pelajaran name
    const [mapelRows] = await pool.query(
      "SELECT nama FROM mata_pelajaran WHERE id = ?",
      [id],
    );

    if (mapelRows.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Mata pelajaran tidak ditemukan" });
    }

    const mapelNama = mapelRows[0].nama;

    // Check if mata pelajaran is used in nilai table
    const [countRows] = await pool.query(
      "SELECT COUNT(*) as count FROM nilai WHERE mata_pelajaran = ?",
      [mapelNama],
    );

    if (countRows[0].count > 0) {
      return res.status(400).json({
        success: false,
        message: `Mata pelajaran "${mapelNama}" tidak dapat dihapus karena masih ada ${countRows[0].count} data nilai!`,
      });
    }

    await pool.query("DELETE FROM mata_pelajaran WHERE id = ?", [id]);

    res.json({
      success: true,
      message: `Mata pelajaran "${mapelNama}" berhasil dihapus!`,
    });
  } catch (err) {
    console.error(err.message);
    res
      .status(500)
      .json({ success: false, message: "Error menghapus mata pelajaran" });
  }
});

app.post("/mata-pelajaran/toggle/:id", async (req, res) => {
  const id = req.params.id;

  try {
    await pool.query(
      "UPDATE mata_pelajaran SET aktif = IF(aktif = 1, 0, 1) WHERE id = ?",
      [id],
    );
    res.redirect("/mata-pelajaran");
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Error mengubah status mata pelajaran");
  }
});

// Routes for import data
app.get("/import", (req, res) => {
  res.render("import", {
    title: "Import Data Siswa",
  });
});

app.post("/import", upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res.status(400).send("File harus dipilih!");
  }

  try {
    const workbook = XLSX.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet);

    if (jsonData.length === 0) {
      fs.unlinkSync(req.file.path);
      return res
        .status(400)
        .send("File Excel kosong atau format tidak sesuai!");
    }

    // Validate required columns
    const requiredColumns = ["nama_siswa", "mata_pelajaran", "nilai"];
    const firstRow = jsonData[0];
    const hasRequiredColumns = requiredColumns.every((col) =>
      Object.keys(firstRow).some(
        (key) =>
          key.toLowerCase().replace(/\s+/g, "_") === col ||
          key.toLowerCase() === col.replace("_", " ") ||
          key.toLowerCase() === col,
      ),
    );

    if (!hasRequiredColumns) {
      fs.unlinkSync(req.file.path);
      return res
        .status(400)
        .send(`File harus memiliki kolom: ${requiredColumns.join(", ")}`);
    }

    let successCount = 0;
    let errorCount = 0;
    const errors = [];

    for (let i = 0; i < jsonData.length; i++) {
      const row = jsonData[i];

      // Normalize column names
      const normalizedRow = {};
      Object.keys(row).forEach((key) => {
        const normalizedKey = key.toLowerCase().replace(/\s+/g, "_");
        normalizedRow[normalizedKey] = row[key];
      });

      const namaSiswa = normalizedRow.nama_siswa || normalizedRow.nama;
      const mataPelajaran =
        normalizedRow.mata_pelajaran ||
        normalizedRow.mapel ||
        normalizedRow.subject;
      const nilai = normalizedRow.nilai || normalizedRow.score;
      const keterangan = normalizedRow.keterangan || "";

      // Validate data
      if (!namaSiswa || !mataPelajaran || nilai === undefined || nilai === "") {
        errors.push(`Baris ${i + 2}: Data tidak lengkap`);
        errorCount++;
        continue;
      }

      const nilaiNumber = parseInt(nilai);
      if (isNaN(nilaiNumber) || nilaiNumber < 0 || nilaiNumber > 100) {
        errors.push(`Baris ${i + 2}: Nilai harus angka 0-100`);
        errorCount++;
        continue;
      }

      try {
        // Find or create mata pelajaran
        const [mapelRows] = await pool.query(
          "SELECT id, nama FROM mata_pelajaran WHERE nama = ? OR kode = ?",
          [mataPelajaran, mataPelajaran.toUpperCase()],
        );

        let mapelId, mapelNama;

        if (mapelRows.length === 0) {
          // Create new mata pelajaran
          const kodeMapel = mataPelajaran
            .substring(0, 6)
            .toUpperCase()
            .replace(/\s+/g, "");

          try {
            const [result] = await pool.query(
              "INSERT INTO mata_pelajaran (nama, kode) VALUES (?, ?)",
              [mataPelajaran, kodeMapel],
            );
            mapelId = result.insertId;
            mapelNama = mataPelajaran;
          } catch (insertErr) {
            if (insertErr.code === "ER_DUP_ENTRY") {
              // Try to find existing
              const [existingRows] = await pool.query(
                "SELECT id, nama FROM mata_pelajaran WHERE nama = ?",
                [mataPelajaran],
              );
              if (existingRows.length > 0) {
                mapelId = existingRows[0].id;
                mapelNama = existingRows[0].nama;
              } else {
                errors.push(
                  `Baris ${i + 2}: Mata pelajaran tidak dapat dibuat/ditemukan`,
                );
                errorCount++;
                continue;
              }
            } else {
              throw insertErr;
            }
          }
        } else {
          mapelId = mapelRows[0].id;
          mapelNama = mapelRows[0].nama;
        }

        // Insert nilai
        await pool.query(
          "INSERT INTO nilai (nama_siswa, mata_pelajaran_id, mata_pelajaran, nilai, keterangan) VALUES (?, ?, ?, ?, ?)",
          [
            namaSiswa.trim(),
            mapelId,
            mapelNama,
            nilaiNumber,
            keterangan.toString().trim(),
          ],
        );
        successCount++;
      } catch (err) {
        errors.push(`Baris ${i + 2}: Error menyimpan nilai - ${err.message}`);
        errorCount++;
      }
    }

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    let message = `Import selesai! Berhasil: ${successCount}, Gagal: ${errorCount}`;
    if (errors.length > 0) {
      message += `\n\nError details:\n${errors.join("\n")}`;
    }

    res.send(
      `<html><body><pre>${message}</pre><br><a href="/">Kembali ke halaman utama</a> | <a href="/import">Import lagi</a></body></html>`,
    );
  } catch (error) {
    // Clean up uploaded file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    console.error("Error processing file:", error);
    res.status(500).send(`Error memproses file: ${error.message}`);
  }
});

// Start server after database initialization
async function startServer() {
  const dbConnected = await initializeDatabase();

  if (!dbConnected) {
    console.error("❌ Failed to connect to database. Retrying in 5 seconds...");
    setTimeout(startServer, 5000);
    return;
  }

  const server = app.listen(PORT, () => {
    console.log(`\n🚀 Sistem Nilai Siswa berjalan di:`);
    console.log(`   Local:   http://localhost:${PORT}`);
    console.log(
      `\n📊 Database: MySQL (${dbConfig.host}:${dbConfig.port}/${dbConfig.database})`,
    );
    console.log(`\n⏰ ${new Date().toLocaleString("id-ID")}\n`);

    // Auto-open browser jika bukan production
    if (process.env.NODE_ENV !== "production" && !process.env.NO_OPEN) {
      setTimeout(() => {
        open(`http://localhost:${PORT}`).catch(() => {
          console.log(
            "Silakan buka browser dan kunjungi http://localhost:" + PORT,
          );
        });
      }, 1000);
    }
  });

  // Graceful shutdown
  process.on("SIGINT", async () => {
    console.log("\n🛑 Menutup aplikasi...");
    server.close(async () => {
      if (pool) {
        await pool.end();
        console.log("✅ Database connection closed.");
      }
      console.log("✅ Aplikasi ditutup dengan aman.");
      process.exit(0);
    });
  });
}

// Error handling
process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
  process.exit(1);
});

process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err);
  process.exit(1);
});

// Start the application
startServer();
