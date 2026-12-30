import { describe, test, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'

import Blog from './Blog'

const blog = {
  id: '1',
  title: 'Test title',
  author: 'Test author',
  url: 'http://example.com/test',
  likes: 5,
  user: {
    id: 'user-1',
    username: 'root',
    name: 'Root User',
  },
}

const user = {
  id: 'user-1',
  username: 'root',
  name: 'Root User',
}

const renderBlog = (props = {}) =>
  render(
    <MemoryRouter>
      <Blog
        blog={blog}
        user={user}
        onLike={vi.fn()}
        onDelete={vi.fn()}
        {...props}
      />
    </MemoryRouter>
  )

describe('Blog', () => {
  test('renders title and author but not url or likes by default', () => {
    renderBlog()

    expect(screen.getByText('Test title')).toBeInTheDocument()
    expect(screen.getByText('Test author')).toBeInTheDocument()
    expect(screen.queryByText('http://example.com/test')).not.toBeInTheDocument()
    expect(screen.queryByText(/likes/)).not.toBeInTheDocument()
  })

  test('shows url and likes when the details button is clicked', async () => {
    const actor = userEvent.setup()
    renderBlog()

    await actor.click(screen.getByRole('button', { name: 'view' }))

    expect(screen.getByText('http://example.com/test')).toBeInTheDocument()
    expect(screen.getByText('likes 5')).toBeInTheDocument()
  })

  test('calls the like handler twice when the like button is clicked twice', async () => {
    const actor = userEvent.setup()
    const onLike = vi.fn()
    renderBlog({ onLike })

    await actor.click(screen.getByRole('button', { name: 'view' }))
    await actor.click(screen.getByRole('button', { name: 'like' }))
    await actor.click(screen.getByRole('button', { name: 'like' }))

    expect(onLike).toHaveBeenCalledTimes(2)
  })
})
