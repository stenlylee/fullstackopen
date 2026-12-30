import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BlogCard, Button, Row, SecondaryButton } from './styled'

const Blog = ({ blog, user, onLike, onDelete }) => {
  const [visible, setVisible] = useState(false)

  const isCreator =
    user &&
    blog.user &&
    (blog.user.username === user.username || blog.user.id === user.id)

  return (
    <BlogCard data-testid="blog">
      <Row>
        <Link to={`/blogs/${blog.id}`}>{blog.title}</Link>
        <span>{blog.author}</span>
        <SecondaryButton
          type="button"
          onClick={() => setVisible(!visible)}
        >
          {visible ? 'hide' : 'view'}
        </SecondaryButton>
      </Row>
      {visible && (
        <div className="blog-details">
          <p>{blog.url}</p>
          <p>likes {blog.likes}</p>
          {blog.user && <p>added by {blog.user.name}</p>}
          <Row>
            {user && (
              <Button type="button" onClick={() => onLike(blog)}>
                like
              </Button>
            )}
            {isCreator && (
              <SecondaryButton
                type="button"
                onClick={() => onDelete(blog)}
              >
                remove
              </SecondaryButton>
            )}
          </Row>
        </div>
      )}
    </BlogCard>
  )
}

export default Blog
