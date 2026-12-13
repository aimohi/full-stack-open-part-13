const jwt = require('jsonwebtoken');
const router = require('express').Router();
const { User, Session } = require('../models');
const { SECRET } = require('../util/config');

router.post('/', async (req, res, next) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ where: { username } });

        if (!user) {
            return res.status(401).json({ error: 'invalid username' });
        }
        if (user.disabled) {
            return res.status(403).json({ error: 'user disabled' });
        }
        const userForToken = {
            username: user.username,
            id: user.id,
        };
        const token = jwt.sign(userForToken, SECRET);
        await Session.create({ userId: user.id, token });
        res.status(200).send({ token, username: user.username, name: user.name });
    } catch (error) {
        next(error);
    }
});

module.exports = router;