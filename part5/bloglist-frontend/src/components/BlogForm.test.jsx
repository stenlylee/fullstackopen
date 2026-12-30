import { describe, test, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import BlogForm from './BlogForm'

describe('BlogForm', () => {
  test('calls createBlog with the right details when a new blog is created', async () => {
    const actor = userEvent.setup()
    const createBlog = vi.fn().mockResolvedValue(true)

    render(<BlogForm createBlog={createBlog} />)

    await actor.type(screen.getByLabelText('title'), 'Test title')
    await actor.type(screen.getByLabelText('author'), 'Test author')
    await actor.type(screen.getByLabelText('url'), 'http://example.com')

    await actor.click(screen.getByRole('button', { name: 'create' }))

    await waitFor(() => {
      expect(createBlog).toHaveBeenCalledWith({
        title: 'Test title',
        author: 'Test author',
        url: 'http://example.com',
      })
    })
  })
})
