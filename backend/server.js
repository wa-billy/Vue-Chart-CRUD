import express from 'express'
import 'dotenv/config'
import cors from 'cors'
import sensorRouter from './routes/sensorRoute.js'
import { connectDB, testConnection } from './config/connect.js'
import initDB from './config/create.js'

const port = process.env.PORT
const app = express()

app.use(cors())
app.use(express.json())

app.use('/api', sensorRouter)


// app.all('*', (req, res) => {
//     res.status(404).json({
//         success: false,
//         message: 'Endpoint Not Found!!?',
//         requestedUrl: req.originalUrl
//     })
// })

process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully!');
    server.close(() => {
        console.log('Process terminated');
        
    })
})

process.on('SIGINT', () => {
    console.log('SIGINT received shutting down gracefully!');
    server.close(() => {
        console.log('Process terminated');
        
    })
})

const startServer = async () => {
    try {
        const connectionDB = await testConnection()
        if (!connectionDB) {
            console.error('Failed to connect to Database!!?');
            process.exit(1)
            
        }
            
        const createDBandTB = await initDB()
        if (!createDBandTB) {
            console.error('Failed to create Database and Tables!?');
            
        }

        const server = app.listen(port, () => {
            console.log(`Server started!!`);
            console.log(`Server running on port:${port}`);
            console.log(`URL: http://localhost:${port}`);
            console.log(`GET: http://localhost:${port}/api/sensor-data`);
            console.log(`GET: http://localhost:${port}/api/sensor-data/latest`);
            
        })

        global.server = server

    } catch (error) {
        console.error('Failed to connect Server:', error);
        process.exit(1)
                
    }
}

const connectWithRetry = async () => {
    try {
        const connection = await connectDB.getConnection()
        console.log('Connected to MYSQL');
        startServer()
        
    } catch (error) {
        console.log(`Database connection failed:`, error.message);
        console.log('Retry in 3s');
        setTimeout(connectWithRetry, 3000)
        
    }
}

connectWithRetry()
