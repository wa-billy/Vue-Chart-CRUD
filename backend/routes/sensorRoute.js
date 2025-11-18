import express from 'express'
import { connectDB } from '../config/connect.js'
import { getLatestSensorData, getSensorData } from '../controllers/sensorController.js'

const sensorRouter = express.Router()

sensorRouter.get('/sensor-data', getSensorData)
sensorRouter.get('/sensor-data/latest', getLatestSensorData)

export default sensorRouter