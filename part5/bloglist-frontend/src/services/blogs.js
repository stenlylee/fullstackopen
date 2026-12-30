import axios from 'axios'

const baseUrl = '/api/blogs'

const getAll = () => axios.get(baseUrl).then((response) => response.data)

const create = (newBlog, token) =>
  axios
    .post(baseUrl, newBlog, {
      headers: { Authorization: `Bearer ${token}` },
    })
    .then((response) => response.data)

const update = (id, updatedBlog) =>
  axios
    .put(`${baseUrl}/${id}`, updatedBlog)
    .then((response) => response.data)

const remove = (id, token) =>
  axios
    .delete(`${baseUrl}/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    .then((response) => response.data)

export default { getAll, create, update, remove }
