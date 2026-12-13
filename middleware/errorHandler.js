const ErrorHandler = (err, req, res, next) => {
    if (err.name === 'SequelizeValidationError') {
        return res.status(400).json({ error: err.errors.map(e => e.message) });
    }
    if (err.name === 'SequelizeUniqueConstraintError') {
        return res.status(400).json({ error: err.errors.map(e => e.message) });
    }
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
}

module.exports = ErrorHandler;