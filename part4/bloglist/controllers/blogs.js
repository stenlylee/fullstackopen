const blogsRouter = require('express').Router()
const Blog = require('../models/blog')
const { userExtractor } = require('../middleware/auth')

blogsRouter.get('/', async (request, response) => {
  const blogs = await Blog.find({}).populate('user', {
    username: 1,
    name: 1,
  })
  response.json(blogs)
})

blogsRouter.get('/:id', async (request, response, next) => {
  try {
    const blog = await Blog.findById(request.params.id).populate('user', {
      username: 1,
      name: 1,
    })

    if (!blog) {
      response.status(404).json({ error: 'blog not found' })
      return
    }

    response.json(blog)
  } catch (error) {
    next(error)
  }
})

blogsRouter.post('/', userExtractor, async (request, response, next) => {
  try {
    if (!request.user) {
      response.status(401).json({ error: 'token missing or invalid' })
      return
    }

    const body = request.body || {}

    if (!body.title || !body.url) {
      response.status(400).json({ error: 'title and url are required' })
      return
    }

    const blog = new Blog({
      title: body.title,
      author: body.author,
      url: body.url,
      likes: body.likes ?? 0,
      user: request.user._id,
    })

    const savedBlog = await blog.save()
    request.user.blogs = request.user.blogs.concat(savedBlog._id)
    await request.user.save()

    const populatedBlog = await savedBlog.populate('user', {
      username: 1,
      name: 1,
    })

    response.status(201).json(populatedBlog)
  } catch (error) {
    next(error)
  }
})

blogsRouter.delete('/:id', userExtractor, async (request, response, next) => {
  try {
    if (!request.user) {
      response.status(401).json({ error: 'token missing or invalid' })
      return
    }

    const blog = await Blog.findById(request.params.id)

    if (!blog) {
      response.status(404).json({ error: 'blog not found' })
      return
    }

    if (
      !blog.user ||
      blog.user.toString() !== request.user._id.toString()
    ) {
      response
        .status(403)
        .json({ error: 'only the creator can delete this blog' })
      return
    }

    await Blog.findByIdAndDelete(request.params.id)
    request.user.blogs = request.user.blogs.filter(
      (id) => id.toString() !== request.params.id
    )
    await request.user.save()

    response.status(204).end()
  } catch (error) {
    next(error)
  }
})

blogsRouter.put('/:id', async (request, response, next) => {
  try {
    const blog = await Blog.findById(request.params.id)

    if (!blog) {
      response.status(404).json({ error: 'blog not found' })
      return
    }

    const body = request.body || {}

    if (body.title !== undefined) {
      blog.title = body.title
    }
    if (body.author !== undefined) {
      blog.author = body.author
    }
    if (body.url !== undefined) {
      blog.url = body.url
    }
    if (body.likes !== undefined) {
      blog.likes = body.likes
    }

    const updatedBlog = await blog.save()
    const populatedBlog = await updatedBlog.populate('user', {
      username: 1,
      name: 1,
    })

    response.json(populatedBlog)
  } catch (error) {
    next(error)
  }
})

module.exports = blogsRouter
