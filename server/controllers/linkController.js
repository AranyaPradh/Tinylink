const validator = require("validator");
const {
  createLink,
  getAllLinks,
  getLinkByCode,
  deleteLink,
} = require("../models/linkModel");

const CODE_REGEX = /^[A-Za-z0-9]{6,8}$/;

function generateRandomCode() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

exports.create = async (req, res) => {
  try {
    const { url, code } = req.body;

    if (!url || !validator.isURL(url, { require_protocol: true })) {
      return res.status(400).json({ error: "Invalid URL. Must include http:// or https://" });
    }

    let finalCode = code ? code : generateRandomCode();

    if (!CODE_REGEX.test(finalCode)) {
      return res.status(400).json({ error: "Code must be 6–8 alphanumeric characters" });
    }

    const exists = await getLinkByCode(finalCode);
    if (exists) return res.status(409).json({ error: "Code already exists" });

    const newLink = await createLink({ code: finalCode, url });
    res.status(201).json(newLink);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.list = async (req, res) => {
  try {
    const links = await getAllLinks();
    res.json(links);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.get = async (req, res) => {
  try {
    const code = req.params.code;
    const link = await getLinkByCode(code);

    if (!link) return res.status(404).json({ error: "Not found" });

    res.json(link);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

exports.remove = async (req, res) => {
  try {
    const code = req.params.code;
    const link = await getLinkByCode(code);

    if (!link) return res.status(404).json({ error: "Not found" });

    await deleteLink(code);
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};
