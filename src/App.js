import {useEffect, useState} from 'react'
import './App.css'

const dishesApiUrl =
  'https://apis2.ccbp.in/restaurant-app/restaurant-menu-list-details'

const App = () => {
  const [restaurantName, setRestaurantName] = useState('')
  const [menuList, setMenuList] = useState([])
  const [activeTab, setActiveTab] = useState(0)
  const [dishCounts, setDishCounts] = useState({})

  useEffect(() => {
    const getData = async () => {
      const response = await fetch(dishesApiUrl)
      const data = await response.json()

      setRestaurantName(data[0].restaurant_name)
      setMenuList(data[0].table_menu_list)

      // 🔥 Initialize all dishes with 0 quantity
      const initialCounts = {}
      data[0].table_menu_list.forEach(category => {
        category.category_dishes.forEach(dish => {
          initialCounts[dish.dish_id] = 0
        })
      })

      setDishCounts(initialCounts)
    }

    getData()
  }, [])

  const increaseCount = id => {
    setDishCounts(prev => ({
      ...prev,
      [id]: prev[id] + 1,
    }))
  }

  const decreaseCount = id => {
    setDishCounts(prev => ({
      ...prev,
      [id]: prev[id] > 0 ? prev[id] - 1 : 0,
    }))
  }

  // 🔥 Derive cart count from dishCounts
  const cartCount = Object.values(dishCounts).reduce(
    (total, each) => total + each,
    0,
  )

  // 🔥 Prevent first empty render
  if (menuList.length === 0) {
    return <p>Loading...</p>
  }

  return (
    <div>
      {/* Header */}
      <div className="header">
        <h1>{restaurantName}</h1>
        <div className="cart-section">
          <p>My Orders</p>
          <div className="cart-icon">
            🛒
            <span className="cart-count">{cartCount}</span>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="tabs">
        {menuList.map((each, index) => (
          <button
            key={each.menu_category_id}
            type="button"
            className={activeTab === index ? 'active-tab' : 'tab-btn'}
            onClick={() => setActiveTab(index)}
          >
            {each.menu_category}
          </button>
        ))}
      </div>

      {/* Dishes */}
      <div className="dishes-container">
        {menuList[activeTab].category_dishes.map(dish => (
          <div key={dish.dish_id} className="dish-card">
            <div className="dish-details">
              <h3>{dish.dish_name}</h3>

              <p>
                {dish.dish_currency} {dish.dish_price}
              </p>

              <p>{dish.dish_description}</p>

              <p>{dish.dish_calories} calories</p>

              {!dish.dish_Availability && (
                <p className="not-available">Not available</p>
              )}

              {dish.addonCat.length > 0 && (
                <p className="custom-text">Customizations available</p>
              )}

              {dish.dish_Availability && (
                <div className="counter">
                  <button
                    type="button"
                    onClick={() => decreaseCount(dish.dish_id)}
                  >
                    -
                  </button>

                  {/* 🔥 Must be paragraph and must show "0" */}
                  <p>{String(dishCounts[dish.dish_id])}</p>

                  <button
                    type="button"
                    onClick={() => increaseCount(dish.dish_id)}
                  >
                    +
                  </button>
                </div>
              )}
            </div>

            <img
              src={dish.dish_image}
              alt={dish.dish_name}
              className="dish-image"
            />
          </div>
        ))}
      </div>
    </div>
  )
}

export default App
