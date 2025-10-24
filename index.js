require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const dns = require('dns');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');

mongoose.connect(process.env.DB_URI);

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function (req, res) {
    res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function (req, res) {
    res.json({greeting: 'hello API'});
});

const shortURLSchema = new mongoose.Schema({
    url: {type: String, required: true},
});

const ShortURL = mongoose.model('ShortURL', shortURLSchema);

app.use(bodyParser.urlencoded());

app.get('/api/shorturl/:id', function (req, res) {

    const id = req.params.id;

    ShortURL.findById(id).then(function (result) {
        res.writeHead(302, {
            Location: result.url
        });
        res.end();
    }).catch(function (err) {
        return console.error(err);
    });
});

app.post('/api/shorturl', function (req, res) {

    const url = new URL(req.body.url);

    dns.lookup(url.host, function (err) {
        if (err) {
            res.json({
                error: 'invalid url'
            });
        } else {
            let shortURL = new ShortURL({
                url: url.href
            });
            shortURL.save().then(function (result) {
                res.json({
                    original_url: url.href,
                    short_url: result._id
                });
            }).catch(function (err) {
                return console.error(err);
            });
        }
    });
});

app.listen(port, function () {
    console.log(`Listening on port ${port}`);
});
