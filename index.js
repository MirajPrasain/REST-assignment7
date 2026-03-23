const express = require('express');
const nedb = require("nedb-promises");

const app = express();
const db = nedb.create('users.jsonl');

app.use(express.static('public'));
app.use(express.json());

app.get('/users', (req, res) => {
    db.find({})
        .then(docs => res.send(docs))
        .catch(error => res.send({ error }));
});

app.get('/users/:username', (req, res) => {
    db.findOne({ username: req.params.username })
        .then(doc => {
            if (!doc) return res.send({ error: 'Username not found.' });
            res.send(doc);
        })
        .catch(error => res.send({ error }));
});

app.post('/users', (req, res) => {
    if (!req.body.username || !req.body.password || !req.body.email || !req.body.name)
        return res.send({ error: 'Missing fields.' });
    db.findOne({ username: req.body.username })
        .then(doc => {
            if (doc) return res.send({ error: 'Username already exists.' });
            return db.insert(req.body)
                .then(newDoc => res.send(newDoc));
        })
        .catch(error => res.send({ error }));
});

app.patch('/users/:username', (req, res) => {
    db.update({ username: req.params.username }, { $set: req.body })
        .then(numUpdated => {
            if (!numUpdated) return res.send({ error: 'Something went wrong.' });
            res.send({ ok: true });
        })
        .catch(error => res.send({ error }));
});

app.delete('/users/:username', (req, res) => {
    db.remove({ username: req.params.username })
        .then(numDeleted => {
            if (!numDeleted) return res.send({ error: 'Something went wrong.' });
            res.send({ ok: true });
        })
        .catch(error => res.send({ error }));
});

app.all('/{*path}', (req, res) => { res.status(404).send('Invalid URL.') });

app.listen(3000, () => console.log("Server started on http://localhost:3000"));