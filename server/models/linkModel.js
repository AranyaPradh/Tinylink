const pool = require("../db");

async function createLink({ code, url }) {
  const q = `INSERT INTO links (code, url) VALUES ($1, $2) RETURNING *`;
  const result = await pool.query(q, [code, url]);
  return result.rows[0];
}

async function getAllLinks() {
  const result = await pool.query("SELECT * FROM links ORDER BY last_clicked DESC NULLS LAST");
  return result.rows;
}

async function getLinkByCode(code) {
  const result = await pool.query("SELECT * FROM links WHERE code=$1", [code]);
  return result.rows[0];
}

async function incrementClicks(code) {
  const q = `
      UPDATE links
      SET clicks = clicks + 1,
          last_clicked = NOW()
      WHERE code=$1 RETURNING *
  `;
  const result = await pool.query(q, [code]);
  return result.rows[0];
}

async function deleteLink(code) {
  await pool.query("DELETE FROM links WHERE code=$1", [code]);
}

module.exports = {
  createLink,
  getAllLinks,
  getLinkByCode,
  incrementClicks,
  deleteLink,
};
