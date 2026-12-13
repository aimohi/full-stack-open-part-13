const jwt = require('jsonwebtoken');
const { SECRET } = require('../util/config');
const { User, Session } = require('../models');

const tokenExtractor = async (req, res, next) => {
    const authorization = req.get('authorization');
    if (authorization && authorization.toLowerCase().startsWith('bearer ')) {
        req.token = authorization.substring(7);
        try {
            req.decodedToken = jwt.verify(req.token, SECRET);

            const session = await Session.findOne({ where: { token: req.token } });
            if (!session) {
                return res.status(401).json({ error: 'session expired' });
            }
            const user = await User.findByPk(req.decodedToken.id);
            if (!user || user.disabled) {
                return res.status(401).json({ error: 'user disabled' });
            }
        } catch (error) {
            return res.status(401).json({ error: 'token invalid' });
        }
    } else {
        return res.status(401).json({ error: 'token missing' });
    }
    next();
}

module.exports = tokenExtractor;