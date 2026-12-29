const { test, describe } = require('node:test')
const assert = require('node:assert')

const listHelper = require('../utils/list_helper')
const forTesting = require('../utils/for_testing')
const { initialBlogs } = require('./test_helper')

test('dummy returns one', () => {
  assert.strictEqual(listHelper.dummy([]), 1)
})

describe('total likes', () => {
  test('of empty list is zero', () => {
    assert.strictEqual(listHelper.totalLikes([]), 0)
  })

  test('when list has only one blog, equals the likes of that', () => {
    assert.strictEqual(listHelper.totalLikes([initialBlogs[0]]), 7)
  })

  test('of a bigger list is calculated right', () => {
    assert.strictEqual(listHelper.totalLikes(initialBlogs), 36)
  })
})

describe('favorite blog', () => {
  test('of empty list is null', () => {
    assert.strictEqual(listHelper.favoriteBlog([]), null)
  })

  test('when list has only one blog, equals that blog', () => {
    assert.deepStrictEqual(
      listHelper.favoriteBlog([initialBlogs[0]]),
      initialBlogs[0]
    )
  })

  test('of a bigger list is the one with most likes', () => {
    assert.deepStrictEqual(
      listHelper.favoriteBlog(initialBlogs),
      initialBlogs[2]
    )
  })
})

describe('most blogs', () => {
  test('of empty list is null', () => {
    assert.strictEqual(listHelper.mostBlogs([]), null)
  })

  test('of a bigger list is calculated right', () => {
    assert.deepStrictEqual(listHelper.mostBlogs(initialBlogs), {
      author: 'Robert C. Martin',
      blogs: 3,
    })
  })
})

describe('most likes', () => {
  test('of empty list is null', () => {
    assert.strictEqual(listHelper.mostLikes([]), null)
  })

  test('of a bigger list is calculated right', () => {
    assert.deepStrictEqual(listHelper.mostLikes(initialBlogs), {
      author: 'Edsger W. Dijkstra',
      likes: 17,
    })
  })
})

describe('for_testing helpers', () => {
  test('reverse works', () => {
    assert.strictEqual(forTesting.reverse('react'), 'tcaer')
  })

  test('average of an empty array is zero', () => {
    assert.strictEqual(forTesting.average([]), 0)
  })

  test('average is calculated right', () => {
    assert.strictEqual(forTesting.average([1, 2, 3, 4, 5, 6]), 3.5)
  })
})
