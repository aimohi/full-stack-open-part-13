require('dotenv').config();
console.log(process.env.DATABASE_URL);
const { Sequelize, QueryTypes } = require('sequelize');

const sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres',
    dialectOptions: {
        ssl: {
            require: true,
            rejectUnauthorized: false
        }
    }
});

const main = async () => {
    try {
        await sequelize.authenticate();
        const blogs = await sequelize.query('SELECT * FROM blogs', { type: QueryTypes.SELECT });
        for (const blog of blogs) {
            const likes = blog.likes ?? 0;
            console.log(`Blog ID: ${blog.id}, Title: ${blog.title}, Likes: ${likes}`);
        }
        await sequelize.close();
    } catch (error) {
        console.error('Error connecting to the database:', error);
    }
}

main();