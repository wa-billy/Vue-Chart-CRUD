import mysql from 'mysql2/promise'

const connectDB = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true
})

const testConnection = async () => {
    try {
        const connection = await connectDB.getConnection()
        console.log('Database connected success!');
        connection.release()
        return true
        
    } catch (error) {
        console.error(`Connection Failed!?`);
        return false
        
    }
}

export {
    connectDB,
    testConnection
}

