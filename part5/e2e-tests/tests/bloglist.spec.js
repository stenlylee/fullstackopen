const { test, expect } = require('@playwright/test')

const BACKEND = 'http://localhost:3003'

const user = {
  username: 'mluukkai',
  name: 'Matti Luukainen',
  password: 'salainen',
}

const otherUser = {
  username: 'otheruser',
  name: 'Other User',
  password: 'otherpassword',
}

const resetDatabase = async (request) => {
  await request.post(`${BACKEND}/api/testing/reset`)
  await request.post(`${BACKEND}/api/users`, { data: user })
  await request.post(`${BACKEND}/api/users`, { data: otherUser })
}

const login = async (page, username, password) => {
  await page.goto('/login')
  await page.getByLabel('username').fill(username)
  await page.getByLabel('password').fill(password)
  await page.getByRole('button', { name: 'login' }).click()
}

test.beforeEach(async ({ page, request }) => {
  await resetDatabase(request)
  await page.goto('/')
})

test('Login form is shown', async ({ page }) => {
  await page.goto('/login')
  await expect(page.getByRole('heading', { name: 'Log in to application' })).toBeVisible()
  await expect(page.getByLabel('username')).toBeVisible()
  await expect(page.getByLabel('password')).toBeVisible()
})

test.describe('Login', () => {
  test('succeeds with correct credentials', async ({ page }) => {
    await login(page, user.username, user.password)

    await expect(page.getByText(`${user.name} logged in`)).toBeVisible()
    await expect(page).toHaveURL('http://localhost:5173/')
  })

  test('fails with wrong credentials', async ({ page }) => {
    await login(page, user.username, 'wrongpassword')

    await expect(page.getByRole('alert')).toContainText('wrong username or password')
    await expect(page.getByRole('heading', { name: 'Log in to application' })).toBeVisible()
  })
})

test.describe('When logged in', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, user.username, user.password)
    await expect(page.getByText(`${user.name} logged in`)).toBeVisible()
  })

  test('a new blog can be created', async ({ page }) => {
    await page.getByRole('link', { name: 'create new' }).click()
    await page.getByLabel('title').fill('Playwright test blog')
    await page.getByLabel('author').fill('Test Author')
    await page.getByLabel('url').fill('https://example.com/playwright')
    await page.getByRole('button', { name: 'create' }).click()

    await expect(page.getByRole('link', { name: 'Playwright test blog' })).toBeVisible()
    await expect(page).toHaveURL('http://localhost:5173/')
  })

  test('a blog can be liked', async ({ page }) => {
    await page.getByRole('link', { name: 'create new' }).click()
    await page.getByLabel('title').fill('Likeable blog')
    await page.getByLabel('author').fill('Liker')
    await page.getByLabel('url').fill('https://example.com/like')
    await page.getByRole('button', { name: 'create' }).click()

    await page.getByRole('link', { name: 'Likeable blog' }).click()
    await page.getByRole('button', { name: 'like' }).click()
    await expect(page.getByText('likes 1')).toBeVisible()
  })

  test('a blog can be deleted by its creator', async ({ page }) => {
    await page.getByRole('link', { name: 'create new' }).click()
    await page.getByLabel('title').fill('Deletable blog')
    await page.getByLabel('author').fill('Deleter')
    await page.getByLabel('url').fill('https://example.com/delete')
    await page.getByRole('button', { name: 'create' }).click()

    await page.getByRole('link', { name: 'Deletable blog' }).click()
    page.once('dialog', (dialog) => dialog.accept())
    await page.getByRole('button', { name: 'delete' }).click()

    await expect(page).toHaveURL('http://localhost:5173/')
    await expect(page.getByRole('link', { name: 'Deletable blog' })).toHaveCount(0)
  })

  test('only the creator sees the delete button', async ({ page }) => {
    await page.getByRole('link', { name: 'create new' }).click()
    await page.getByLabel('title').fill('Creator only blog')
    await page.getByLabel('author').fill('Creator')
    await page.getByLabel('url').fill('https://example.com/creator')
    await page.getByRole('button', { name: 'create' }).click()
    await expect(page.getByRole('link', { name: 'Creator only blog' })).toBeVisible()

    await page.getByRole('button', { name: 'logout' }).click()
    await expect(page.getByRole('link', { name: 'login' })).toBeVisible()
    await login(page, otherUser.username, otherUser.password)
    await expect(page.getByText(`${otherUser.name} logged in`)).toBeVisible()

    await page.getByRole('link', { name: 'Creator only blog' }).click()
    await expect(page.getByRole('button', { name: 'like' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'delete' })).toHaveCount(0)
  })
})

test('blogs are ordered by likes', async ({ page, request }) => {
  const loginResponse = await request.post(`${BACKEND}/api/login`, {
    data: { username: user.username, password: user.password },
  })
  const { token } = await loginResponse.json()

  await request.post(`${BACKEND}/api/blogs`, {
    headers: { Authorization: `Bearer ${token}` },
    data: {
      title: 'Least liked',
      author: 'Author A',
      url: 'https://example.com/a',
      likes: 1,
    },
  })
  await request.post(`${BACKEND}/api/blogs`, {
    headers: { Authorization: `Bearer ${token}` },
    data: {
      title: 'Most liked',
      author: 'Author B',
      url: 'https://example.com/b',
      likes: 10,
    },
  })
  await request.post(`${BACKEND}/api/blogs`, {
    headers: { Authorization: `Bearer ${token}` },
    data: {
      title: 'Middle liked',
      author: 'Author C',
      url: 'https://example.com/c',
      likes: 5,
    },
  })

  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Most liked' })).toBeVisible()
  const titles = await page.locator('article[data-testid="blog"] a').allTextContents()
  expect(titles).toEqual(['Most liked', 'Middle liked', 'Least liked'])
})
