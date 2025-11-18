import { connectDB } from "../config/connect.js";

const getSensorData = async (req, res) => {
    try {
        const [rows] = await connectDB.query(
            `SELECT
            id, temperature, humidity,
            DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') as created_at
            FROM dht_sensor
            WHERE created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
            ORDER BY created_at ASC`
        )

        res.json({
            success: true,
            count: rows.length,
            data: rows
        })
    } catch (error) {
        console.error('Database error:', error);
        res.json({
            success: false,
            message: error.message
        })

    }
}

const getLatestSensorData = async (req, res) => {
    try {
        const [rows] = await connectDB.query(
            `SELECT
                id, temperature, humidity,
                DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') as created_at
                FROM dht_sensor,
                ORDER BY created_at DESC
                LIMIT 1`
        )

        if (rows.length === 0) {
            return res.json({
                success: true,
                data: null
            })
        }

        res.json({
            success: true,
            data: rows[0]
        })
    } catch (error) {
        console.error('Database error:', error);
        res.json({
            success: false,
            mesage: error.message
        })

    }
}

export {
    getSensorData,
    getLatestSensorData
}