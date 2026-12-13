const router = require('express').Router();
const { User, Blog } = require('../models');

router.get('/', async (req, res) => {
    const users = await User.findAll({
        include: {
            model: Blog,
            attributes: { exclude: ['userId'] }
        }
    });
    res.json(users);
});

router.post('/', async (req, res, next) => {
    try {
        const { username, name } = req.body;
        const user = await User.create({ username, name });
        res.status(201).json(user);
    } catch (error) {
        next(error);
    }
});

router.put('/:username', async (req, res, next) => {
    try {
        const user = await User.findOne({ where: { username: req.params.username } });
        if (!user) {
            return res.status(404).end();
        }
        user.name = req.body.name;
        await user.save();
        res.json(user);
    } catch (error) {
        next(error);
    }
});

router.get('/:id', async (req, res) => {
    const where = {};
    if (req.query.read === 'true') where.read = true;
    if (req.query.read === 'false') where.read = false;

    const user = await User.findByPk(req.params.id, {
        attributes: ['name', 'username'],
        include: {
            model: Blog,
            as: 'readings',
            attributes: { exclude: ['userId'] },
            through: {
                attributes: ['id', 'read'],
                where: Object.keys(where).length ? where : undefined
            }
        }
    });
    if (!user) {
        return res.status(404).end();
    }

    const readings = user.readings.map(reading => ({
        id: reading.id,
        url: reading.url,
        title: reading.title,
        author: reading.author,
        likes: reading.likes,
        year: reading.year,
        readingList: {
            id: reading.readingList.id,
            read: reading.readingList.read
        }
    }));
    res.json({
        name: user.name,
        username: user.username,
        readings
    });
});

module.exports = router;