require('dotenv').config()

const {
  test,
  describe,
  before,
  beforeEach,
  after,
} = require('node:test')
const assert = require('node:assert')
const supertest = require('supertest')
const mongoose = require('mongoose')
const bcrypt = require('bcrypt')

const app = require('../app')
const Blog = require('../models/blog')
const User = require('../models/user')
const helper = require('./test_helper')

const api = supertest(app)

let token
let rootUser
let otherUser

before(async () => {
  await mongoose.connect(process.env.TEST_MONGODB_URI)
})

beforeEach(async () => {
  await Blog.deleteMany({})
  await User.deleteMany({})

  const passwordHash = await bcrypt.hash('secret', 10)

  rootUser = await new User({
    username: 'root',
    name: 'Superuser',
    passwordHash,
  }).save()

  otherUser = await new User({
    username: 'other',
    name: 'Other User',
    passwordHash,
  }).save()

  const blogObjects = helper.initialBlogs.map(
    (blog) =>
      new Blog({
        ...blog,
        user: rootUser._id,
      })
  )
  const savedBlogs = await Promise.all(blogObjects.map((blog) => blog.save()))
  rootUser.blogs = savedBlogs.map((blog) => blog._id)
  await rootUser.save()

  const loginResponse = await api
    .post('/api/login')
    .send({ username: 'root', password: 'secret' })
  token = loginResponse.body.token
})

after(async () => {
  await mongoose.connection.close()
})

describe('when there is initially some blogs saved', () => {
  test('blogs are returned as json', async () => {
    await api
      .get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/)
  })

  test('all blogs are returned', async () => {
    const response = await api.get('/api/blogs')
    assert.strictEqual(response.body.length, helper.initialBlogs.length)
  })

  test('the unique identifier of a blog is named id', async () => {
    const response = await api.get('/api/blogs')
    response.body.forEach((blog) => {
      assert.ok(blog.id)
      assert.strictEqual(blog._id, undefined)
    })
  })
})

describe('addition of a new blog', () => {
  test('succeeds with valid data and token', async () => {
    const newBlog = {
      title: 'async/await simplifies making async calls',
      author: 'Test Author',
      url: 'https://example.com/async',
      likes: 3,
    }

    const response = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(response.body.title, newBlog.title)
    assert.strictEqual(response.body.likes, newBlog.likes)
    assert.ok(response.body.user)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length + 1)
  })

  test('likes default to zero', async () => {
    const newBlog = {
      title: 'Blog without likes',
      author: 'Test Author',
      url: 'https://example.com/no-likes',
    }

    const response = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)

    assert.strictEqual(response.body.likes, 0)
  })

  test('fails with 400 if title is missing', async () => {
    const newBlog = {
      author: 'Test Author',
      url: 'https://example.com/no-title',
    }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(400)
  })

  test('fails with 400 if url is missing', async () => {
    const newBlog = {
      title: 'Blog without url',
      author: 'Test Author',
    }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(400)
  })

  test('fails with 401 if token is not provided', async () => {
    const newBlog = {
      title: 'Blog without token',
      author: 'Test Author',
      url: 'https://example.com/no-token',
    }

    await api.post('/api/blogs').send(newBlog).expect(401)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
  })
})

describe('deletion of a blog', () => {
  test('succeeds with status 204 if the creator deletes it', async () => {
    const blogsAtStart = await helper.blogsInDb()
    const blogToDelete = blogsAtStart[0]

    await api
      .delete(`/api/blogs/${blogToDelete.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length - 1)
    assert.ok(!blogsAtEnd.some((blog) => blog.id === blogToDelete.id))
  })

  test('fails with 401 if token is not provided', async () => {
    const blogsAtStart = await helper.blogsInDb()
    const blogToDelete = blogsAtStart[0]

    await api.delete(`/api/blogs/${blogToDelete.id}`).expect(401)
  })

  test('fails with 403 if another user tries to delete it', async () => {
    const blog = await new Blog({
      title: 'Other user blog',
      author: 'Other User',
      url: 'https://example.com/other',
      likes: 1,
      user: otherUser._id,
    }).save()

    await api
      .delete(`/api/blogs/${blog._id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(403)
  })
})

describe('updating a blog', () => {
  test('succeeds with a valid id and likes', async () => {
    const blogsAtStart = await helper.blogsInDb()
    const blogToUpdate = blogsAtStart[0]

    const response = await api
      .put(`/api/blogs/${blogToUpdate.id}`)
      .send({ ...blogToUpdate, likes: blogToUpdate.likes + 5 })
      .expect(200)

    assert.strictEqual(response.body.likes, blogToUpdate.likes + 5)
  })

  test('fails with 400 if id is malformatted', async () => {
    await api
      .put('/api/blogs/not-a-valid-id')
      .send({ likes: 5 })
      .expect(400)
  })
})

describe('user administration', () => {
  test('creates a new user', async () => {
    const newUser = {
      username: 'newuser',
      password: 'password123',
      name: 'New User',
    }

    const response = await api
      .post('/api/users')
      .send(newUser)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(response.body.username, newUser.username)
    assert.strictEqual(response.body.name, newUser.name)
    assert.strictEqual(response.body.passwordHash, undefined)
  })

  test('fails if username is too short', async () => {
    const response = await api
      .post('/api/users')
      .send({ username: 'ab', password: 'password123' })
      .expect(400)

    assert.match(response.body.error, /at least 3 characters/)
  })

  test('fails if password is too short', async () => {
    const response = await api
      .post('/api/users')
      .send({ username: 'validuser', password: 'ab' })
      .expect(400)

    assert.match(response.body.error, /at least 3 characters/)
  })

  test('fails if username or password is missing', async () => {
    await api
      .post('/api/users')
      .send({ username: 'validuser' })
      .expect(400)
    await api
      .post('/api/users')
      .send({ password: 'password123' })
      .expect(400)
  })

  test('fails if username already exists', async () => {
    const response = await api
      .post('/api/users')
      .send({ username: 'root', password: 'password123' })
      .expect(400)

    assert.strictEqual(response.body.error, 'username must be unique')
  })
})

describe('login', () => {
  test('succeeds with correct credentials', async () => {
    const response = await api
      .post('/api/login')
      .send({ username: 'root', password: 'secret' })
      .expect(200)

    assert.ok(response.body.token)
    assert.strictEqual(response.body.username, 'root')
  })

  test('fails with 401 with wrong password', async () => {
    await api
      .post('/api/login')
      .send({ username: 'root', password: 'wrong' })
      .expect(401)
  })
})
