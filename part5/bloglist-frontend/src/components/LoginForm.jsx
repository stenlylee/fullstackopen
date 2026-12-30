import { useState } from 'react'
import { Button, Field, FormContainer, FormTitle, Input } from './styled'

const LoginForm = ({ onLogin }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    const success = await onLogin(username, password)

    if (success) {
      setUsername('')
      setPassword('')
    }
  }

  return (
    <FormContainer>
      <FormTitle>Log in to application</FormTitle>
      <form onSubmit={handleSubmit}>
        <Field>
          <label htmlFor="username">username</label>
          <Input
            id="username"
            name="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
        </Field>
        <Field>
          <label htmlFor="password">password</label>
          <Input
            id="password"
            name="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>
        <Button type="submit">login</Button>
      </form>
    </FormContainer>
  )
}

export default LoginForm
