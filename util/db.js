const { Sequelize } = require('sequelize');
const { DATABASE_URL, TEST_DATABASE_URL } = require('./config');

const isTesting = process.env.TESTING === 'true';
const sequelize = new Sequelize(
    isTesting ? TEST_DATABASE_URL : DATABASE_URL,
    {
    dialect: 'postgres',
    dialectOptions: {
        ssl: {
            require: true,
            rejectUnauthorized: false,
        },
    },
});

const connectToDatabase = async () => {
    try {
        await sequelize.authenticate();
        console.log('connected to the database');
    } catch (err) {
        console.log('failed to connect to the database');
        process.exit(1);
    }
};

module.exports = { sequelize, connectToDatabase };