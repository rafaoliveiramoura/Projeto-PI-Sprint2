var express = require("express");
var router = express.Router();
var dashboardController = require("../controllers/kpitest");

router.get("/kpi-total", function (req, res) {
    dashboardController.obterKpi(req, res);
});

module.exports = router;