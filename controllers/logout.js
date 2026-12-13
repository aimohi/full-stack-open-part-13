const router = require('express').Router();
const tokenExtractor = require('../middleware/tokenExtractor');
const { Session } = require('../models');

router.delete('/', tokenExtractor, async (req, res, next) => {
    try {
        await Session.destroy({ where: { userId: req.decodedToken.id } });
        res.status(204).end();
    } catch (error) {
        next(error);
    }
});

module.exports = router;