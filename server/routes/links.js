const express = require("express");
const router = express.Router();
const controller = require("../controllers/linkController");

router.post("/", controller.create);
router.get("/", controller.list);
router.get("/:code", controller.get);
router.delete("/:code", controller.remove);

module.exports = router;
