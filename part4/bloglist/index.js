const mongoose = require('mongoose')
const app = require('./app')
const config = require('./utils/config')

const start = async () => {
  try {
    await mongoose.connect(config.MONGODB_URI)
    console.log('connected to MongoDB')

    app.listen(config.PORT, () => {
      console.log(`Server running on port ${config.PORT}`)
    })
  } catch (error) {
    console.error('error connecting to MongoDB:', error.message)
  }
}

start()
