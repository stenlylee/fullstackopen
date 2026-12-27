import { useEffect, useState } from 'react'
import axios from 'axios'

const weatherDescriptions = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  56: 'Light freezing drizzle',
  57: 'Dense freezing drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  66: 'Light freezing rain',
  67: 'Heavy freezing rain',
  71: 'Slight snow fall',
  73: 'Moderate snow fall',
  75: 'Heavy snow fall',
  77: 'Snow grains',
  80: 'Slight rain showers',
  81: 'Moderate rain showers',
  82: 'Violent rain showers',
  85: 'Slight snow showers',
  86: 'Heavy snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with slight hail',
  99: 'Thunderstorm with heavy hail',
}

const getWeather = async (latitude, longitude) => {
  const apiKey = import.meta.env.VITE_WEATHER_API_KEY

  if (apiKey) {
    const response = await axios.get(
      'https://api.openweathermap.org/data/2.5/weather',
      {
        params: {
          lat: latitude,
          lon: longitude,
          appid: apiKey,
          units: 'metric',
        },
      }
    )

    const data = response.data

    return {
      temperature: data.main.temp,
      windSpeed: data.wind.speed,
      windUnit: 'm/s',
      description: data.weather[0].description,
      icon: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
    }
  }

  const response = await axios.get(
    'https://api.open-meteo.com/v1/forecast',
    {
      params: {
        latitude,
        longitude,
        current_weather: true,
      },
    }
  )

  const current = response.data.current_weather

  return {
    temperature: current.temperature,
    windSpeed: current.windspeed,
    windUnit: 'km/h',
    description:
      weatherDescriptions[current.weathercode] ?? 'Current weather',
    icon: null,
  }
}

const CountryDetail = ({ country }) => {
  const [weatherResult, setWeatherResult] = useState(null)

  const capital = country.capital?.[0] ?? 'N/A'
  const coordinates = country.capitalInfo?.latlng ?? country.latlng

  useEffect(() => {
    const capitalCoordinates =
      country.capitalInfo?.latlng ?? country.latlng

    if (!capitalCoordinates) {
      return undefined
    }

    let active = true

    getWeather(capitalCoordinates[0], capitalCoordinates[1])
      .then((data) => {
        if (active) {
          setWeatherResult({ key: country.cca3, data })
        }
      })
      .catch(() => {
        if (active) {
          setWeatherResult({ key: country.cca3, error: true })
        }
      })

    return () => {
      active = false
    }
  }, [country])

  const currentWeather =
    weatherResult?.key === country.cca3 ? weatherResult : null
  const weather = currentWeather?.data
  const weatherError = currentWeather?.error

  return (
    <div>
      <h2>{country.name.common}</h2>
      <img
        src={country.flags.png}
        alt={country.flags.alt || `Flag of ${country.name.common}`}
        width="150"
      />
      <p>Capital {capital}</p>
      <p>Area {country.area}</p>
      <h3>Languages</h3>
      <ul>
        {Object.entries(country.languages || {}).map(([code, language]) => (
          <li key={code}>{language}</li>
        ))}
      </ul>
      <h3>Weather in {capital}</h3>
      {!coordinates ? (
        <p>Weather data unavailable</p>
      ) : weather ? (
        <div>
          {weather.icon && (
            <img
              src={weather.icon}
              alt={weather.description}
              width="100"
            />
          )}
          <p>Temperature: {weather.temperature} °C</p>
          <p>
            Wind: {weather.windSpeed} {weather.windUnit}
          </p>
          <p>{weather.description}</p>
        </div>
      ) : weatherError ? (
        <p>Weather data unavailable</p>
      ) : (
        <p>Loading weather...</p>
      )}
    </div>
  )
}

export default CountryDetail
