const router = require('express').Router();
const tokenExtractor = require('../middleware/tokenExtractor');
const { ReadingList, User, Blog } = require('../models');

router.post('/', async (req, res, next) => {
    try {
        const { userId, blogId } = req.body;
        if (!userId || !blogId) {
            return res.status(400).json({ error: 'userId and blogId are required' });
        }
        const user = await User.findByPk(userId);
        const blog = await Blog.findByPk(blogId);

        if (!user || !blog) {
            return res.status(404).json({ error: 'User or Blog not found' });
        }

        const existingEntry = await ReadingList.findOne({ where: { userId, blogId } });
        if (existingEntry) {
            return res.status(400).json({ error: 'ReadingList entry already exists' });
        }

        const entry = await ReadingList.create({ userId, blogId });
        res.status(201).json(entry);
    } catch (error) {
        next(error);
    }
});

router.put('/:id', tokenExtractor, async (req, res, next) => {
    try {
        const entry = await ReadingList.findByPk(req.params.id);
        if (!entry) {
            return res.status(404).json({ error: 'ReadingList entry not found' });
        }
        if (entry.userId !== req.decodedToken.id) {
            return res.status(401).json({ error: 'forbidden' });
        }
        entry.read = req.body.read;
        await entry.save();
        res.json(entry);
    } catch (error) {
        next(error);
    }
});

module.exports = router;