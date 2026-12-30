import styled from 'styled-components'
import { Link } from 'react-router-dom'

export const Page = styled.div`
  max-width: 920px;
  margin: 0 auto;
  padding: 20px;
  font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
  color: #222;
`

export const NavBar = styled.nav`
  display: flex;
  align-items: center;
  gap: 14px;
  padding-bottom: 12px;
  margin-bottom: 20px;
  border-bottom: 1px solid #ddd;
`

export const NavLink = styled(Link)`
  color: #1565c0;
  text-decoration: none;
  font-weight: 600;

  &:hover {
    text-decoration: underline;
  }
`

export const Button = styled.button`
  padding: 7px 14px;
  border: 1px solid #1565c0;
  border-radius: 4px;
  background: #1565c0;
  color: white;
  cursor: pointer;
  font-size: 14px;

  &:hover {
    background: #0d47a1;
  }

  &:disabled {
    opacity: 0.6;
    cursor: default;
  }
`

export const SecondaryButton = styled(Button)`
  background: white;
  color: #1565c0;

  &:hover {
    background: #e3f2fd;
  }
`

export const Input = styled.input`
  padding: 7px 9px;
  border: 1px solid #bbb;
  border-radius: 4px;
  font-size: 14px;
  box-sizing: border-box;
  width: 100%;
`

export const FormContainer = styled.section`
  max-width: 380px;
  padding: 18px;
  margin: 20px 0;
  border: 1px solid #ddd;
  border-radius: 8px;
  background: #fafafa;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
`

export const FormTitle = styled.h2`
  margin-top: 0;
  font-size: 20px;
`

export const Field = styled.div`
  margin-bottom: 12px;

  label {
    display: block;
    margin-bottom: 4px;
    font-weight: 600;
    font-size: 14px;
  }
`

export const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
`

export const BlogCard = styled.article`
  padding: 12px 14px;
  margin-bottom: 10px;
  border: 1px solid #ccc;
  border-radius: 6px;
  background: #fff;
`

export const DetailCard = styled.article`
  max-width: 680px;
  padding: 20px;
  margin: 20px 0;
  border: 1px solid #ccc;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
`

export const NotificationBox = styled.div`
  padding: 10px 12px;
  margin-bottom: 14px;
  border-radius: 4px;
  border: 1px solid ${(props) => (props.$error ? '#c62828' : '#2e7d32')};
  color: ${(props) => (props.$error ? '#b71c1c' : '#1b5e20')};
  background: ${(props) => (props.$error ? '#ffebee' : '#e8f5e9')};
`
