import { useEffect, useState } from 'react'

import Notification from './components/Notification'
import Filter from './components/Filter'
import PersonForm from './components/PersonForm'
import Persons from './components/Persons'
import personService from './services/persons'

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [notification, setNotification] = useState(null)

  useEffect(() => {
    personService.getAll().then((initialPersons) => {
      setPersons(initialPersons)
    })
  }, [])

  useEffect(() => {
    if (!notification) {
      return undefined
    }

    const timer = setTimeout(() => {
      setNotification(null)
    }, 5000)

    return () => clearTimeout(timer)
  }, [notification])

  const notify = (message, type = 'success') => {
    setNotification({ message, type })
  }

  const addPerson = (event) => {
    event.preventDefault()

    const name = newName.trim()
    const number = newNumber.trim()

    if (!name || !number) {
      alert('name and number must be filled')
      return
    }

    const existing = persons.find(
      (person) => person.name.toLowerCase() === name.toLowerCase()
    )

    if (existing) {
      const confirmed = window.confirm(
        `${existing.name} is already added to phonebook, replace the old number with a new one?`
      )

      if (!confirmed) {
        return
      }

      const updatedPerson = { ...existing, number }

      personService
        .update(existing.id, updatedPerson)
        .then((returnedPerson) => {
          setPersons((currentPersons) =>
            currentPersons.map((person) =>
              person.id === existing.id ? returnedPerson : person
            )
          )
          setNewName('')
          setNewNumber('')
          notify(`Updated ${existing.name}'s number`)
        })
        .catch((error) => {
          if (error.response?.status === 404) {
            setPersons((currentPersons) =>
              currentPersons.filter((person) => person.id !== existing.id)
            )
            notify(
              `Information of ${existing.name} has already been removed from server`,
              'error'
            )
            return
          }

          notify(
            error.response?.data?.error ||
              `Failed to update ${existing.name}`,
            'error'
          )
        })

      return
    }

    personService
      .create({ name, number })
      .then((createdPerson) => {
        setPersons((currentPersons) => currentPersons.concat(createdPerson))
        setNewName('')
        setNewNumber('')
        notify(`Added ${createdPerson.name}`)
      })
      .catch((error) => {
        notify(
          error.response?.data?.error || `Failed to add ${name}`,
          'error'
        )
      })
  }

  const deletePerson = (id) => {
    const person = persons.find((item) => item.id === id)

    if (!person) {
      return
    }

    if (!window.confirm(`Delete ${person.name}?`)) {
      return
    }

    personService
      .remove(id)
      .then(() => {
        setPersons((currentPersons) =>
          currentPersons.filter((item) => item.id !== id)
        )
        notify(`Deleted ${person.name}`)
      })
      .catch((error) => {
        if (error.response?.status === 404) {
          setPersons((currentPersons) =>
            currentPersons.filter((item) => item.id !== id)
          )
          notify(
            `Information of ${person.name} has already been removed from server`,
            'error'
          )
          return
        }

        notify(
          error.response?.data?.error ||
            `Failed to delete ${person.name}`,
          'error'
        )
      })
  }

  const personsToShow = persons.filter((person) =>
    person.name.toLowerCase().includes(filter.trim().toLowerCase())
  )

  return (
    <div>
      <h2>Phonebook</h2>
      <Notification notification={notification} />
      <Filter value={filter} onChange={(event) => setFilter(event.target.value)} />
      <h3>Add a new</h3>
      <PersonForm
        onSubmit={addPerson}
        newName={newName}
        newNumber={newNumber}
        onNameChange={(event) => setNewName(event.target.value)}
        onNumberChange={(event) => setNewNumber(event.target.value)}
      />
      <h3>Numbers</h3>
      <Persons persons={personsToShow} onDelete={deletePerson} />
    </div>
  )
}

export default App
