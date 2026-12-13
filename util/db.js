const { Sequelize } = require('sequelize');
const { DATABASE_URL, TEST_DATABASE_URL } = require('./config');
const { Umzug, SequelizeStorage } = require('umzug');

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

const runMigrations = async () => {
    const migrator = new Umzug({
        migrations: {
            glob: 'migrations/*.js',
        },
        context: sequelize.getQueryInterface(),
        storage: new SequelizeStorage({ sequelize, tableName: 'migrations' }),
        logger: console,
    });
    const migrations = await migrator.up();
    console.log('Migrations up to date', {
        files: migrations.map((mig) => mig.name),
    });
}

const rollbackMigration = async () => {
    const migrator = new Umzug({
        migrations: {
            glob: 'migrations/*.js',
        },
        context: sequelize.getQueryInterface(),
        storage: new SequelizeStorage({ sequelize, tableName: 'migrations' }),
        logger: console,
    });
    await migrator.down();
    console.log('Rolled back the last migration');
}

const connectToDatabase = async () => {
    try {
        await sequelize.authenticate();
        await runMigrations();
        console.log('connected to the database');
    } catch (err) {
        console.log('failed to connect to the database');
        process.exit(1);
    }
};

module.exports = { sequelize, connectToDatabase, rollbackMigration };