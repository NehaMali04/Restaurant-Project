import RestaurantList from '../components/RestaurantList'
import TopRestaurantsWidget from '../components/TopRestaurantsWidget'

export default function HomePage() {
  return (
    <div className="flex flex-col gap-8">
      <TopRestaurantsWidget />
      <RestaurantList />
    </div>
  )
}
