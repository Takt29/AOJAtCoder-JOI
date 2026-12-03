import { useLocation } from 'react-router'

/** テストで現在の URL を確認するためのコンポーネント */
const LocationDisplay = () => {
  const location = useLocation()
  return (
    <div data-testid='location'>
      {location.pathname}
      {location.search}
    </div>
  )
}

export default LocationDisplay
