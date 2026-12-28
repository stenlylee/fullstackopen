const path = require('path')

const express = require('express')
const morgan = require('morgan')
const mongoose = require('mongoose')

const config = require('./utils/config')
const Person = require('./models/person')

const app = express()

app.use(express.static(path.join(__dirname, 'dist')))
app.use(express.json())

morgan.token('body', (request) =>
  request.method === 'POST' ? JSON.stringify(request.body || {}) : ''
)

app.use(
  morgan(':method :url :status :res[content-length] - :response-time ms :body')
)

app.get('/api/persons', async (request, response, next) => {
  try {
    const persons = await Person.find({})
    response.json(persons)
  } catch (error) {
    next(error)
  }
})

app.get('/info', async (request, response, next) => {
  try {
    const count = await Person.countDocuments({})
    response.send(
      `<div><p>Phonebook has info for ${count} people</p><p>${new Date()}</p></div>`
    )
  } catch (error) {
    next(error)
  }
})

app.get('/api/persons/:id', async (request, response, next) => {
  try {
    const person = await Person.findById(request.params.id)

    if (!person) {
      response.status(404).json({ error: 'person not found' })
      return
    }

    response.json(person)
  } catch (error) {
    next(error)
  }
})

app.post('/api/persons', async (request, response, next) => {
  try {
    const { name, number } = request.body

    if (!name || !number) {
      response.status(400).json({ error: 'name and number are required' })
      return
    }

    const existingPerson = await Person.findOne({ name })

    if (existingPerson) {
      response.status(400).json({ error: 'name must be unique' })
      return
    }

    const person = new Person({ name, number })
    const savedPerson = await person.save()
    response.status(201).json(savedPerson)
  } catch (error) {
    next(error)
  }
})

app.put('/api/persons/:id', async (request, response, next) => {
  try {
    const person = await Person.findById(request.params.id)

    if (!person) {
      response.status(404).json({ error: 'person not found' })
      return
    }

    person.name = request.body.name
    person.number = request.body.number

    const updatedPerson = await person.save()
    response.json(updatedPerson)
  } catch (error) {
    next(error)
  }
})

app.delete('/api/persons/:id', async (request, response, next) => {
  try {
    const deletedPerson = await Person.findByIdAndDelete(request.params.id)

    if (!deletedPerson) {
      response.status(404).json({ error: 'person not found' })
      return
    }

    response.status(204).end()
  } catch (error) {
    next(error)
  }
})

const unknownEndpoint = (request, response) => {
  response.status(404).send({ error: 'unknown endpoint' })
}

app.use(unknownEndpoint)

const errorHandler = (error, request, response, next) => {
  console.error(error.message)

  if (error.name === 'CastError') {
    response.status(400).send({ error: 'malformatted id' })
    return
  }

  if (error.name === 'ValidationError') {
    response.status(400).json({ error: error.message })
    return
  }

  next(error)
}

app.use(errorHandler)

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
