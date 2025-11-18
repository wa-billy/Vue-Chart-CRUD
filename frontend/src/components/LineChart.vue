<template>
    <div>
        <Line :data="chartData" :options="chartOptions"/>
    </div>
</template>
<script setup>
import { ref, onMounted, computed } from 'vue'
import axios from 'axios'
import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  Tooltip,
  Legend,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  ArcElement,
  LineController,
  Filler,
  Title
} from 'chart.js'

ChartJS.register([
  Tooltip,
  Legend,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  ArcElement,
  LineController,
  Filler,
  Title
])

// State Management
const sensorData = ref([])
const isConnected = ref(false)
const lastUpdate = ref('')
const updateInterval = ref(null)

// computed Properties
const currentTemperature = computed(() => {
  if (sensorData.value.length === 0) return '--'
  const latest = sensorData.value[sensorData.value.length - 1]
  return latest.temperature.toFixed(2)
})

const currentHumidity = computed(() => {
  if (sensorData.value.length === 0) return '--'
  const latest = sensorData.value[sensorData.value.length - 1]
  return latest.humidity.toFixed(2)
})

// Chart Data
const chartData = computed(() => {
  const labels = sensorData.value.map(item => {
    const date = new Date(item.created_at)
    return date.toLocaleTimeString('th-TH', {
      hour: '2-digit',
      minute: '2-digit'
    })
  })

  return {
    labels: labels,
    datasets: [
      {
        label: 'Temperature (°C)',
        data: sensorData.value.map(item => item.temperature),
        borderColor: '#E82561',
        backgroundColor: '#E82561',
        tension: 0.4,
        borderWidth: 2,
        fill: true,
        pointRadius: 0,
        pointHoverRadius: 6,
        yAxisID: 'y'
      },
      {
        label: 'Humidity (%)',
        data: sensorData.value.map(item => item.humidity),
        borderColor: '#2593E8',
        backgroundColor: '#2593E8',
        tension: 0.4,
        borderWidth: 2,
        fill: true,
        pointRadius: 0,
        pointHoverRadius: 6,
        yAxisID: 'y1'
      },
    ]
  }
})

// Chart Options
const chartOptions = {
  responsive: true,
  maintainAspecRatio: false,
  animation: {
    duration: 1000,
    easing: 'linear',
    from: 1,
    to: 0,
    loop: false
  },
  interaction :{
    mode: 'index',
    intersect: false
  },
  plugins: {
    legend: {
      position: 'top',
      labels: {
        usePointStyle: true,
        padding: 20,
        font: {
          size: 14
        }
      }
    },
    tooltip: {
      backgroundColor: '#303030',
      padding: 12,
      titleFont: {
        size: 14
      },
      bodyFont: {
        size: 13
      },
      callbacks: {
        label: function(context) {
          let label = context.dataset.label || ''
          if (label) {
            label += ': '
          }
          if (context.parsed.y !== null) {
            label += context.parsed.y.toFixed(2)
            label += context.datasetIndex === 0 ? '°C' : '%'
          }
          return label
        }
      }
    }
  },
  scales: {
    x: {
      grid: {
        display: false
      },
      ticks: {
        maxRotation: 45,
        minRotation: 45,
        maxTicksLimit: 12
      }
    },
    y: {
      type: 'linear',
      display: true,
      position: 'left',
      title: {
        display: true,
        text: 'Temperature (°C)',
        color: '#FF6384',
        font: {
          size: 14,
          weight: 'bold'
        }
      },
      grid: {
        color: 'rgba(0,0,0,0.05)'
      }
    },
    y1: {
      type: 'linear',
      display: true,
      position: 'right',
      title: {
        display: true,
        text: 'Humidity (%)',
        color: '#36A2EB',
        font: {
          size: 14,
          weight: 'bold'
        }
      },
      grid: {
        drawOnChartArea: false
      }
    }
  }
}

// BASE URL
const URL = import.meta.env.VITE_BACKEND_URL

const fetchInitialData = async () => {
  try {
    const response = await axios.get(URL + '/sensor-data')
    if (response.data.success) {
      sensorData.value = response.data.data
      isConnected = true
      updateLastUpdateTime()
    }
  } catch (error) {
    console.error('Failed to fetch initial data:', error);
    isConnected = false
    
  }
}

const fetchLatestData = async () => {
  try {
    const response = await axios.get(URL + '/sensor-data/latest')
    if (response.data.success && response.data.data) {
      const latestData = response.data.data

      // Check New Data
      const lastId = sensorData.value.length > 0
      ? sensorData.value[sensorData.value.length - 1].id
      : 0

      if (latestData.id > lastId) {
        // IF have a data push In
        sensorData.value.push(latestData)

        // Data is limited to 24 hours (only 288 points are stored) 
        if (sensorData.value.length > 288) {
          sensorData.value.shift()
        }

        isConnected.value = true
        updateLastUpdateTime()
      }
    }
  } catch (error) {
    console.error('Failed to fetch latest data:', error);
    isConnected.value = false
    
  }
}

const updateLastUpdateTime = () => {
  const now = new Date()
  lastUpdate.value = now.toLocaleDateString('th-TH')
}

// Lifecycle Hooks
onMounted(async () => {
  // Load Data
  await fetchInitialData()

  // Setting interval for update data every 3s
  updateInterval.value = setInterval(() => {
    fetchLatestData()
  }, 3000)
})

onMounted(() => {
  // Cleanup Interval when component is destroy
  if (updateInterval.value) {
    clearInterval(updateInterval.value)
  }
})

</script>