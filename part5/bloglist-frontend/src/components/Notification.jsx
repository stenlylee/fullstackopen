import { NotificationBox } from './styled'

const Notification = ({ notification }) => {
  if (!notification) {
    return null
  }

  return (
    <NotificationBox
      role="alert"
      $error={notification.type === 'error'}
    >
      {notification.message}
    </NotificationBox>
  )
}

export default Notification
