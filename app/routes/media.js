
// const express = require('express');
// const path = require('path');

// const router = express.Router();

// module.exports = function (app) {
//   router.get('/media/:name', function (req, res) {
//     const name = req.params.name;
//     const __dirname = path.resolve(); // Gets current working directory

//     res.sendFile(path.join(__dirname, 'uploads', name));
//   });

//   app.use('/', router);
// };

var router = require('express').Router()
const path = require("path")

module.exports = app => {
    router.get('/media/:name', (req, res) => {
        const { type, name } = req.params
        
        res.sendFile(path.join(__dirname, `../uploads/${name}`,))
    })

    app.use('/', router)
};

