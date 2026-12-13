const { Op } = require('sequelize');
const router = require('express').Router();
const { Blog } = require('../models');
const tokenExtractor = require('../middleware/tokenExtractor');
const User = require('../models/user');

const blogFinder = async (req, res, next) => {
    req.blog = await Blog.findByPk(req.params.id);
    if (!req.blog) {
        return res.status(404).end();
    }
    next();
};

router.get('/', async (req, res) => {
    const where = {};
    if (req.query.search) {
        where[Op.or] = [
            { title: { [Op.iLike]: `%${req.query.search}%` } },
            { author: { [Op.iLike]: `%${req.query.search}%` } }
        ];
    }
    const blogs = await Blog.findAll({
        include: {
            model: User,
            attributes: ['id', 'username', 'name', 'createdAt', 'updatedAt']
        },
        where,
        order: [['likes', 'DESC']]
    });
    res.json(blogs);
});

router.post('/', tokenExtractor, async (req, res, next) => {
    try {
        const user = await User.findByPk(req.decodedToken.id);
        const blog = await Blog.create({ ...req.body, userId: user.id });
        res.status(201).json(blog);
    } catch (error) {
        next(error);
    }
});

router.put('/:id', blogFinder, async (req, res, next) => {
    try {
        req.blog.likes = req.body.likes;
        await req.blog.save();
        res.json(req.blog);
    } catch (error) {
        next(error);
    }
});

router.delete('/:id', tokenExtractor, blogFinder, async (req, res, next) => {
    try {
        if (req.blog.userId !== req.decodedToken.id) {
            return res.status(403).json({ error: 'forbidden' });
        }
        await req.blog.destroy();
        res.status(204).end();
    } catch (error) {
        next(error);
    }
});

module.exports = router;