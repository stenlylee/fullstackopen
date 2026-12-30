import { useState } from 'react'
import { Button, Field, FormContainer, FormTitle, Input, Row, SecondaryButton } from './styled'

const BlogForm = ({ createBlog, onCancel }) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    const success = await createBlog({ title, author, url })

    if (success !== false) {
      setTitle('')
      setAuthor('')
      setUrl('')
    }
  }

  return (
    <FormContainer>
      <FormTitle>create a new blog</FormTitle>
      <form onSubmit={handleSubmit}>
        <Field>
          <label htmlFor="title">title</label>
          <Input
            id="title"
            name="title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </Field>
        <Field>
          <label htmlFor="author">author</label>
          <Input
            id="author"
            name="author"
            value={author}
            onChange={(event) => setAuthor(event.target.value)}
          />
        </Field>
        <Field>
          <label htmlFor="url">url</label>
          <Input
            id="url"
            name="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
          />
        </Field>
        <Row>
          <Button type="submit">create</Button>
          {onCancel && (
            <SecondaryButton type="button" onClick={onCancel}>
              cancel
            </SecondaryButton>
          )}
        </Row>
      </form>
    </FormContainer>
  )
}

export default BlogForm
