const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Conecta o crea la base de datos SQLite en ./usuarios.db
const db = new sqlite3.Database("./usuarios.db", (err) => {
  if (err) {
    console.error("Error al conectar con SQLite:", err.message);
  } else {
    console.log("Conectado a SQLite.");
  }
});

// Inicializa la tabla y el usuario de prueba mediante SQL
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre_usuario TEXT UNIQUE NOT NULL,
      contrasena TEXT NOT NULL
    )
  `);

  db.run(
    `INSERT OR IGNORE INTO usuarios (nombre_usuario, contrasena) VALUES (?, ?)`,
    ["aunar", "12345"]
  );
});

// Endpoint de validación con consulta SQL
app.post("/api/validar-usuario", (req, res) => {
  const { usuario, contrasena } = req.body;

  if (!usuario || !contrasena) {
    return res.status(400).json({ valido: false, mensaje: "Faltan datos" });
  }

  const sql = `
    SELECT id, nombre_usuario
    FROM usuarios
    WHERE nombre_usuario = ? AND contrasena = ?
  `;

  db.get(sql, [usuario, contrasena], (err, fila) => {
    if (err) {
      console.error("Error en la consulta SQL:", err.message);
      return res.status(500).json({ valido: false });
    }

    return res.json({ valido: Boolean(fila) });
  });
});

app.listen(PORT, () => {
  console.log(`Backend escuchando en http://localhost:${PORT}`);
});