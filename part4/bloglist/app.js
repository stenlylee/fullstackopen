const express = require('express')

const blogsRouter = require('./controllers/blogs')
const usersRouter = require('./controllers/users')
const loginRouter = require('./controllers/login')
const { tokenExtractor } = require('./middleware/auth')

const app = express()

app.use(express.json())
app.use(tokenExtractor)

app.use('/api/blogs', blogsRouter)
app.use('/api/users', usersRouter)
app.use('/api/login', loginRouter)

if (process.env.NODE_ENV === 'test') {
  const testingRouter = require('./controllers/testing')
  app.use('/api/testing', testingRouter)
}

const unknownEndpoint = (request, response) => {
  response.status(404).json({ error: 'unknown endpoint' })
}

app.use(unknownEndpoint)

const errorHandler = (error, request, response, next) => {
  console.error(error.message)

  if (error.name === 'CastError') {
    response.status(400).json({ error: 'malformatted id' })
    return
  }

  if (error.name === 'ValidationError') {
    response.status(400).json({ error: error.message })
    return
  }

  if (error.code === 11000) {
    response.status(400).json({ error: 'username must be unique' })
    return
  }

  if (error.name === 'JsonWebTokenError') {
    response.status(401).json({ error: 'invalid token' })
    return
  }

  if (error.name === 'TokenExpiredError') {
    response.status(401).json({ error: 'token expired' })
    return
  }

  next(error)
}

app.use(errorHandler)

module.exports = app
