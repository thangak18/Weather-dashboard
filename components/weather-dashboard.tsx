"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, MapPin, Sun, Cloud, CloudRain, CloudSnow, Wind, Eye, Droplets, Thermometer } from "lucide-react"

interface WeatherData {
  location: string
  current: {
    temp: number
    condition: string
    description: string
    humidity: number
    windSpeed: number
    visibility: number
    feelsLike: number
    icon: string
  }
  forecast: Array<{
    date: string
    day: string
    high: number
    low: number
    condition: string
    icon: string
  }>
}

const WeatherIcon = ({ condition, className = "w-8 h-8" }: { condition: string; className?: string }) => {
  const iconProps = { className: `${className} text-primary` }

  switch (condition.toLowerCase()) {
    case "clear":
    case "sunny":
      return <Sun {...iconProps} className={`${iconProps.className} animate-sun-rays`} />
    case "clouds":
    case "cloudy":
      return <Cloud {...iconProps} className={`${iconProps.className} animate-cloud-drift`} />
    case "rain":
    case "drizzle":
      return <CloudRain {...iconProps} className={`${iconProps.className} animate-float`} />
    case "snow":
      return <CloudSnow {...iconProps} className={`${iconProps.className} animate-float`} />
    default:
      return <Sun {...iconProps} />
  }
}

const RainAnimation = () => (
  <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
    {[...Array(50)].map((_, i) => (
      <div
        key={i}
        className="absolute w-0.5 h-12 bg-blue-400/30 animate-rain"
        style={{
          left: `${Math.random() * 100}%`,
          animationDelay: `${Math.random() * 2}s`,
          animationDuration: `${0.5 + Math.random() * 0.5}s`,
        }}
      />
    ))}
  </div>
)

export default function WeatherDashboard() {
  const [searchQuery, setSearchQuery] = useState("")
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Mock weather data for demonstration
  const mockWeatherData: WeatherData = {
    location: "Ho Chi Minh City, Vietnam",
    current: {
      temp: 32,
      condition: "Clear",
      description: "Sunny with clear skies",
      humidity: 65,
      windSpeed: 12,
      visibility: 10,
      feelsLike: 35,
      icon: "clear",
    },
    forecast: [
      { date: "2024-01-15", day: "Today", high: 32, low: 24, condition: "Clear", icon: "clear" },
      { date: "2024-01-16", day: "Tomorrow", high: 30, low: 23, condition: "Clouds", icon: "clouds" },
      { date: "2024-01-17", day: "Wed", high: 28, low: 22, condition: "Rain", icon: "rain" },
      { date: "2024-01-18", day: "Thu", high: 29, low: 23, condition: "Clouds", icon: "clouds" },
      { date: "2024-01-19", day: "Fri", high: 31, low: 24, condition: "Clear", icon: "clear" },
    ],
  }

  useEffect(() => {
    // Initialize with mock data
    setWeatherData(mockWeatherData)
  }, [])

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchQuery.trim()) return

    setLoading(true)
    setError("")

    try {
      // OpenWeatherMap API call
      const API_KEY = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY ?? ""
      if (!API_KEY) {
        throw new Error("Missing OpenWeather API key")
      }
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(searchQuery)}&appid=${API_KEY}&units=metric&lang=vi`
      )

      if (!response.ok) {
        throw new Error("City not found or API error")
      }

      const data = await response.json()
      
      // Get 5-day forecast
      const forecastResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(searchQuery)}&appid=${API_KEY}&units=metric&lang=vi`
      )
      const forecastData = await forecastResponse.json()

      // Transform API data to our format
      const weatherResponse: WeatherData = {
        location: `${data.name}, ${data.sys.country}`,
        current: {
          temp: Math.round(data.main.temp),
          condition: data.weather[0].main,
          description: data.weather[0].description,
          humidity: data.main.humidity,
          windSpeed: Math.round(data.wind.speed * 3.6), // Convert m/s to km/h
          visibility: Math.round(data.visibility / 1000), // Convert m to km
          feelsLike: Math.round(data.main.feels_like),
          icon: data.weather[0].main.toLowerCase(),
        },
        forecast: forecastData.list.slice(0, 5).map((item: any, index: number) => ({
          date: item.dt_txt,
          day: index === 0 ? "Today" : index === 1 ? "Tomorrow" : new Date(item.dt * 1000).toLocaleDateString('vi-VN', { weekday: 'short' }),
          high: Math.round(item.main.temp_max),
          low: Math.round(item.main.temp_min),
          condition: item.weather[0].main,
          icon: item.weather[0].main.toLowerCase(),
        })),
      }

      setWeatherData(weatherResponse)
    } catch (err) {
      setError("Không tìm thấy thành phố hoặc lỗi API. Vui lòng thử lại.")
    } finally {
      setLoading(false)
    }
  }

  const getCurrentLocation = async () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          setLoading(true)
          setError("")
          
          try {
            const API_KEY = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY ?? ""
            if (!API_KEY) {
              throw new Error("Missing OpenWeather API key")
            }
            const { latitude, longitude } = position.coords
            
            // Get weather by coordinates
            const response = await fetch(
              `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric&lang=vi`
            )
            
            if (!response.ok) {
              throw new Error("Unable to fetch weather data")
            }
            
            const data = await response.json()
            
            // Get 5-day forecast by coordinates
            const forecastResponse = await fetch(
              `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric&lang=vi`
            )
            const forecastData = await forecastResponse.json()

            // Transform API data to our format
            const weatherResponse: WeatherData = {
              location: `${data.name}, ${data.sys.country}`,
              current: {
                temp: Math.round(data.main.temp),
                condition: data.weather[0].main,
                description: data.weather[0].description,
                humidity: data.main.humidity,
                windSpeed: Math.round(data.wind.speed * 3.6),
                visibility: Math.round(data.visibility / 1000),
                feelsLike: Math.round(data.main.feels_like),
                icon: data.weather[0].main.toLowerCase(),
              },
              forecast: forecastData.list.slice(0, 5).map((item: any, index: number) => ({
                date: item.dt_txt,
                day: index === 0 ? "Today" : index === 1 ? "Tomorrow" : new Date(item.dt * 1000).toLocaleDateString('vi-VN', { weekday: 'short' }),
                high: Math.round(item.main.temp_max),
                low: Math.round(item.main.temp_min),
                condition: item.weather[0].main,
                icon: item.weather[0].main.toLowerCase(),
              })),
            }

            setWeatherData(weatherResponse)
          } catch (err) {
            setError("Không thể lấy dữ liệu thời tiết từ vị trí hiện tại")
          } finally {
            setLoading(false)
          }
        },
        (error) => {
          setError("Không thể lấy vị trí của bạn. Vui lòng cho phép truy cập vị trí.")
        },
      )
    } else {
      setError("Trình duyệt không hỗ trợ định vị")
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted relative">
      {weatherData?.current.condition.toLowerCase() === "rain" && <RainAnimation />}

      <div className="container mx-auto px-4 py-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Weather Dashboard</h1>
          <p className="text-muted-foreground">Get current weather conditions and 5-day forecasts</p>
        </div>

        {/* Search */}
        <Card className="mb-8 max-w-2xl mx-auto">
          <CardContent className="p-6">
            <form onSubmit={handleSearch} className="flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  type="text"
                  placeholder="Tìm kiếm thành phố (VD: Hà Nội, TP.HCM, Đà Nẵng)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button type="submit" disabled={loading}>
                {loading ? "Đang tìm..." : "Tìm kiếm"}
              </Button>
              <Button type="button" variant="outline" onClick={getCurrentLocation}>
                <MapPin className="w-4 h-4" />
              </Button>
            </form>
            {error && <p className="text-destructive text-sm mt-2">{error}</p>}
          </CardContent>
        </Card>

        {weatherData && (
          <>
            {/* Current Weather */}
            <Card className="mb-8 max-w-4xl mx-auto">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  {weatherData.location}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-8">
                  {/* Main Weather Display */}
                  <div className="text-center">
                    <div className="flex justify-center mb-4">
                      <WeatherIcon condition={weatherData.current.condition} className="w-24 h-24" />
                    </div>
                    <div className="text-6xl font-bold text-primary mb-2">{weatherData.current.temp}°C</div>
                    <div className="text-xl text-muted-foreground mb-1">{weatherData.current.condition}</div>
                    <div className="text-sm text-muted-foreground">{weatherData.current.description}</div>
                    <div className="text-sm text-muted-foreground mt-2">
                      Feels like {weatherData.current.feelsLike}°C
                    </div>
                  </div>

                  {/* Weather Details */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                      <Droplets className="w-5 h-5 text-blue-500" />
                      <div>
                        <div className="text-sm text-muted-foreground">Humidity</div>
                        <div className="font-semibold">{weatherData.current.humidity}%</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                      <Wind className="w-5 h-5 text-gray-500" />
                      <div>
                        <div className="text-sm text-muted-foreground">Wind Speed</div>
                        <div className="font-semibold">{weatherData.current.windSpeed} km/h</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                      <Eye className="w-5 h-5 text-purple-500" />
                      <div>
                        <div className="text-sm text-muted-foreground">Visibility</div>
                        <div className="font-semibold">{weatherData.current.visibility} km</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                      <Thermometer className="w-5 h-5 text-red-500" />
                      <div>
                        <div className="text-sm text-muted-foreground">Feels Like</div>
                        <div className="font-semibold">{weatherData.current.feelsLike}°C</div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 5-Day Forecast */}
            <Card className="max-w-4xl mx-auto">
              <CardHeader>
                <CardTitle>5-Day Forecast</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  {weatherData.forecast.map((day, index) => (
                    <div
                      key={index}
                      className="text-center p-4 bg-muted rounded-lg hover:bg-accent/50 transition-colors"
                    >
                      <div className="font-semibold text-sm mb-2">{day.day}</div>
                      <div className="flex justify-center mb-3">
                        <WeatherIcon condition={day.condition} className="w-8 h-8" />
                      </div>
                      <div className="text-lg font-bold text-primary mb-1">{day.high}°</div>
                      <div className="text-sm text-muted-foreground">{day.low}°</div>
                      <div className="text-xs text-muted-foreground mt-1 capitalize">{day.condition}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {/* API Note */}
        <div className="text-center mt-8 p-4 bg-muted rounded-lg max-w-2xl mx-auto">
          <p className="text-sm text-muted-foreground">
            <strong>Lưu ý:</strong> Để sử dụng dữ liệu thời tiết thực tế, bạn cần đăng ký API key miễn phí tại{" "}
            <a
              href="https://openweathermap.org/api"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              OpenWeatherMap
            </a>{" "}
            và thay thế "YOUR_API_KEY_HERE" trong file weather-dashboard.tsx bằng API key thật.
          </p>
        </div>
      </div>
    </div>
  )
}
