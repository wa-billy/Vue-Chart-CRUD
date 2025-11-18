import { connectDB } from "./connect.js";

const initDB = async () => {
    try {
        // Ceate Database
        const createDB = await connectDB.execute(
            `CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`
        )
        
        if (!createDB) {
            console.log('Database dosnt create?!');
            return
        }
        // Use Database
        await connectDB.execute(`USE ${process.env.DB_NAME}`)

        // Create Tables
        await connectDB.execute(
            `CREATE TABLE IF NOT EXISTS dht_sensor(
            id INT AUTO_INCREMENT PRIMARY KEY,
            temperature DECIMAL(5,2) NOT NULL,
            humidity DECIMAL(5,2) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ON UPDATE CURRENT_TIMESTAMP
            )`
        )
    } catch (error) {
        console.log(error.message);
        
    }
    
}

export default initDB