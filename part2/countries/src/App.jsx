import { useEffect, useState } from 'react'
import axios from 'axios'

import CountryDetail from './components/CountryDetail'

const App = () => {
  const [countries, setCountries] = useState([])
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    axios
      .get('https://studies.cs.helsinki.fi/restcountries/api/all')
      .then((response) => {
        setCountries(response.data)
      })
  }, [])

  const handleQueryChange = (event) => {
    setQuery(event.target.value)
    setSelected(null)
  }

  const trimmedQuery = query.trim()
  const matches =
    trimmedQuery === ''
      ? []
      : countries.filter((country) =>
          country.name.common
            .toLowerCase()
            .includes(trimmedQuery.toLowerCase())
        )

  return (
    <div>
      <h1>Countries</h1>
      <label>
        find countries{' '}
        <input value={query} onChange={handleQueryChange} />
      </label>

      {selected ? (
        <CountryDetail country={selected} />
      ) : trimmedQuery === '' ? (
        <p>Type a country name</p>
      ) : matches.length > 10 ? (
        <p>Too many matches, specify another filter</p>
      ) : matches.length === 1 ? (
        <CountryDetail country={matches[0]} />
      ) : matches.length > 1 ? (
        <div>
          {matches.map((country) => (
            <div key={country.cca3}>
              {country.name.common}{' '}
              <button onClick={() => setSelected(country)}>show</button>
            </div>
          ))}
        </div>
      ) : (
        <p>No matches found</p>
      )}
    </div>
  )
}

export default App
