import { Link } from 'react-router-dom'
import { DetailCard, Button, Row, SecondaryButton } from './styled'

const BlogView = ({ blog, user, onLike, onDelete }) => {
  if (!blog) {
    return <p>Blog not found</p>
  }

  const isCreator =
    user &&
    blog.user &&
    (blog.user.username === user.username || blog.user.id === user.id)

  return (
    <DetailCard data-testid="blog-detail">
      <h2>{blog.title}</h2>
      <p>{blog.author}</p>
      <p>
        <a href={blog.url} target="_blank" rel="noreferrer">
          {blog.url}
        </a>
      </p>
      <p>likes {blog.likes}</p>
      {blog.user && <p>added by {blog.user.name}</p>}
      <Row>
        {user && (
          <Button type="button" onClick={() => onLike(blog)}>
            like
          </Button>
        )}
        {isCreator && (
          <SecondaryButton type="button" onClick={() => onDelete(blog)}>
            delete
          </SecondaryButton>
        )}
        <Link to="/">back to blogs</Link>
      </Row>
    </DetailCard>
  )
}

export default BlogView
