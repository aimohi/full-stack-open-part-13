const jwt = require('jsonwebtoken');
const router = require('express').Router();
const { User } = require('../models');
const { SECRET } = require('../util/config');

router.post('/', async (req, res, next) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ where: { username } });

        if (!user) {
            return res.status(401).json({ error: 'invalid username' });
        }
        const userForToken = {
            username: user.username,
            id: user.id,
        };
        const token = jwt.sign(userForToken, SECRET);
        res.status(200).send({ token, username: user.username, name: user.name });
    } catch (error) {
        next(error);
    }
});

module.exports = router;