require('dotenv').config()

const mongoose = require('mongoose')
const Person = require('./models/person')

const [name, number] = process.argv.slice(2)
const uri = process.env.MONGODB_URI

if (!uri) {
  console.log('MONGODB_URI is not set')
  process.exit(1)
}

const run = async () => {
  try {
    await mongoose.connect(uri)

    if (name && number) {
      const person = new Person({ name, number })
      await person.save()
      console.log(`added ${name} number ${number} to phonebook`)
    }

    const persons = await Person.find({})
    console.log('phonebook:')
    persons.forEach((person) => {
      console.log(`${person.name} ${person.number}`)
    })

    await mongoose.connection.close()
  } catch (error) {
    console.error(error.message)
    await mongoose.connection.close()
  }
}

run()
