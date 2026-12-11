# ATMOS — Weather Forecast Application

**Every sky tells a story.**

ATMOS is a responsive weather forecast application built with React that helps users explore real-time weather conditions and upcoming forecasts for cities around the world.

Designed with an atmospheric interface, dynamic weather visuals, and a focus on performance, accessibility, and user experience, ATMOS makes checking the weather intuitive and engaging.

## ✨ Features

- **Automatic Geolocation:** Detects the user's location and retrieves local weather information.
- **City Search:** Search for cities around the world to explore their weather conditions.
- **Current Weather:** Displays current atmospheric conditions and relevant weather information.
- **Weather Forecasts:** Explore upcoming weather conditions through forecast displays.
- **Dynamic Weather Visuals:** Weather icons and backgrounds respond to atmospheric conditions.
- **Loading States:** Provides loading feedback while weather information is being retrieved.
- **Error Handling:** Handles unsuccessful requests and location permission issues gracefully.
- **Request Management:** Handles competing requests and prevents outdated responses from overriding newer searches.
- **Responsive Design:** Adapts the interface to different screen sizes and devices.
- **Timezone Awareness:** Presents weather information using the appropriate local timezone.

## 🖼️ Screenshots

### Application Preview

<!-- Add your application screenshots to a screenshots folder and update these paths. -->

![ATMOS Weather Dashboard](./screenshots/atmos-dashboard.png)

![ATMOS Weather Search](./screenshots/atmos-search.png)

## 🚀 Performance and Quality

ATMOS was developed with a strong emphasis on frontend performance, accessibility, and application quality.

### Lighthouse Audit Results

| Category | Score |
|---|---:|
| Performance | 100 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 |

### Performance and Engineering Practices

- Component-based architecture.
- React performance optimization using `React.memo`, `useMemo`, and `useCallback`.
- Efficient request handling and cancellation.
- Loading and error state management.
- Responsive interface design.
- Accessibility-conscious interface elements.
- Search and geolocation request coordination.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React | Component-based user interface |
| JavaScript (ES6+) | Application logic |
| Vite | Development environment and build tool |
| Tailwind CSS | Responsive styling |
| Axios | HTTP requests |
| Lucide React | Interface icons |
| OpenWeather API | Weather information |

## ⚙️ Getting Started

Follow these steps to run ATMOS locally.

### Prerequisites

- Node.js
- npm
- An OpenWeather API key

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/a2-112/Weather-App
```

**2. Navigate into the project directory**

```bash
cd weather-app
```

**3. Install dependencies**

```bash
npm install
```

**4. Configure environment variables**

Create a `.env` file in the project root and add your OpenWeather API key using the environment variable name expected by the application.

For example:

```env
VITE_OPENWEATHER_API_KEY=your_api_key_here
```

**5. Start the development server**

```bash
npm run dev
```

Open the local URL provided by Vite in your browser.

### Production Build

To create an optimized production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## 📁 Project Structure

```text
weather-app/
│
├── public/
│   └── robots.txt
│
├── src/
│   ├── assets/
│   │   └── weather/
│   ├── App.jsx
│   ├── Current.jsx
│   ├── Search.jsx
│   └── forecast.jsx
│
├── index.html
├── package.json
└── README.md
```

## 🔐 API Key Security

The application currently uses a client-side environment variable for its weather API configuration.

**Important:** Vite exposes variables prefixed with `VITE_` in the browser bundle. These variables must not be treated as secrets.

Restrict API key usage through your provider's available controls. A server-side proxy is the appropriate approach for protecting an unrestricted API key in a production deployment.

## 🌱 Future Improvements

- Server-side API request handling.
- Additional forecast insights.
- Further enhancements to weather visualization.
- Continued performance and accessibility improvements.

## 👩‍💻 Author

**CodeWithJudy**

Frontend Developer | React Developer

Learning to think in code. Building. Failing. Growing.

---

**ATMOS — Every sky tells a story.**