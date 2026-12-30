import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom'

import Notification from './components/Notification'
import LoginForm from './components/LoginForm'
import BlogForm from './components/BlogForm'
import Blog from './components/Blog'
import BlogView from './components/BlogView'
import { Button, NavBar, NavLink, Page } from './components/styled'
import blogService from './services/blogs'
import loginService from './services/login'

const sortBlogs = (blogs) =>
  [...blogs].sort((first, second) => second.likes - first.likes)

const BlogPage = ({ blogs, user, onLike, onDelete }) => {
  const { id } = useParams()
  const blog = blogs.find((item) => item.id === id)
  return (
    <BlogView
      blog={blog}
      user={user}
      onLike={onLike}
      onDelete={onDelete}
    />
  )
}

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('loggedBlogappUser')
    return storedUser ? JSON.parse(storedUser) : null
  })
  const [notification, setNotification] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    blogService.getAll().then((initialBlogs) => {
      setBlogs(sortBlogs(initialBlogs))
    })
  }, [])

  useEffect(() => {
    if (!notification) {
      return undefined
    }

    const timer = setTimeout(() => {
      setNotification(null)
    }, 5000)

    return () => clearTimeout(timer)
  }, [notification])

  const notify = (message, type = 'success') => {
    setNotification({ message, type })
  }

  const handleLogin = async (username, password) => {
    try {
      const loggedUser = await loginService.login(username, password)
      setUser(loggedUser)
      localStorage.setItem('loggedBlogappUser', JSON.stringify(loggedUser))
      notify(`welcome ${loggedUser.name}`)
      navigate('/')
      return true
    } catch {
      notify('wrong username or password', 'error')
      return false
    }
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem('loggedBlogappUser')
    notify('logged out')
    navigate('/')
  }

  const handleCreate = async (newBlog) => {
    try {
      const createdBlog = await blogService.create(newBlog, user.token)
      setBlogs((currentBlogs) =>
        sortBlogs(currentBlogs.concat(createdBlog))
      )
      notify(`a new blog ${createdBlog.title} added`)
      navigate('/')
      return true
    } catch (error) {
      notify(
        error.response?.data?.error || 'failed to create blog',
        'error'
      )
      return false
    }
  }

  const handleLike = async (blog) => {
    try {
      const updatedBlog = await blogService.update(blog.id, {
        ...blog,
        likes: blog.likes + 1,
      })
      setBlogs((currentBlogs) =>
        sortBlogs(
          currentBlogs.map((item) =>
            item.id === updatedBlog.id ? updatedBlog : item
          )
        )
      )
      notify(`liked ${updatedBlog.title}`)
    } catch (error) {
      notify(
        error.response?.data?.error || 'failed to like blog',
        'error'
      )
    }
  }

  const handleDelete = async (blog) => {
    if (!window.confirm(`Delete ${blog.title}?`)) {
      return
    }

    try {
      await blogService.remove(blog.id, user.token)
      setBlogs((currentBlogs) =>
        currentBlogs.filter((item) => item.id !== blog.id)
      )
      notify(`deleted ${blog.title}`)
      navigate('/')
    } catch (error) {
      notify(
        error.response?.data?.error || 'failed to delete blog',
        'error'
      )
    }
  }

  return (
    <Page>
      <NavBar>
        <NavLink to="/">blogs</NavLink>
        {user ? (
          <>
            <NavLink to="/create">create new</NavLink>
            <span>{user.name} logged in</span>
            <Button type="button" onClick={handleLogout}>
              logout
            </Button>
          </>
        ) : (
          <NavLink to="/login">login</NavLink>
        )}
      </NavBar>
      <Notification notification={notification} />
      <Routes>
        <Route
          path="/"
          element={
            <div>
              <h2>blogs</h2>
              {blogs.map((blog) => (
                <Blog
                  key={blog.id}
                  blog={blog}
                  user={user}
                  onLike={handleLike}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          }
        />
        <Route
          path="/login"
          element={<LoginForm onLogin={handleLogin} />}
        />
        <Route
          path="/blogs/:id"
          element={
            <BlogPage
              blogs={blogs}
              user={user}
              onLike={handleLike}
              onDelete={handleDelete}
            />
          }
        />
        <Route
          path="/create"
          element={
            user ? (
              <BlogForm
                createBlog={handleCreate}
                onCancel={() => navigate('/')}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Page>
  )
}

export default App
