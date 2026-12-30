import { describe, test, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import BlogView from './BlogView'

const blog = {
  id: '1',
  title: 'View title',
  author: 'View author',
  url: 'http://example.com/view',
  likes: 7,
  user: {
    id: 'creator-1',
    username: 'creator',
    name: 'Creator',
  },
}

const renderView = (user) =>
  render(
    <MemoryRouter>
      <BlogView
        blog={blog}
        user={user}
        onLike={vi.fn()}
        onDelete={vi.fn()}
      />
    </MemoryRouter>
  )

describe('BlogView', () => {
  test('shows blog information and likes to unauthenticated users without buttons', () => {
    renderView(null)

    expect(screen.getByText('View title')).toBeInTheDocument()
    expect(screen.getByText('http://example.com/view')).toBeInTheDocument()
    expect(screen.getByText('likes 7')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'like' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'delete' })).not.toBeInTheDocument()
  })

  test('shows only the like button to authenticated non-creators', () => {
    renderView({ id: 'other-1', username: 'other', name: 'Other' })

    expect(screen.getByRole('button', { name: 'like' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'delete' })).not.toBeInTheDocument()
  })

  test('shows like and delete buttons to the creator', () => {
    renderView({ id: 'creator-1', username: 'creator', name: 'Creator' })

    expect(screen.getByRole('button', { name: 'like' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'delete' })).toBeInTheDocument()
  })
})
