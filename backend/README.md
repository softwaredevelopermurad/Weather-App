# 🌤️ Weather App — Backend

Hava proqnozu platforması üçün REST API.
**Express 5 + MongoDB (Mongoose) + OpenWeatherMap API**

## Nə edir?

- 🔎 **Şəhər üzrə axtarış:** şəhər adı ilə və ya koordinatla (lat/lon). Autocomplete üçün ayrıca endpoint da var.
- 🌡️ **Temperatur və hava vəziyyəti:** temperatur, hiss olunan temperatur, rütubət, külək, təzyiq, görünmə məsafəsi, gün çıxma/batma.
- 📅 **5 günlük proqnoz:** günlük min/max, yağıntı ehtimalı, ikon. Üstəlik növbəti 24 saatın saatlıq proqnozu.
- 🔌 **Weather API inteqrasiyası:** OpenWeatherMap (Geocoding + Current Weather + 5 Day Forecast).
- ⚡ **Cache:** eyni şəhər üçün nəticə 10 dəqiqə MongoDB-də saxlanır, beləliklə API limiti tez bitmir.
- 🕘 **Axtarış tarixçəsi:** son axtarılan və ən populyar şəhərlər.
- 🇦🇿 Hava təsviri Azərbaycan dilində gəlir (`lang=az`). İstəsəniz `en`, `ru`, `tr` də seçə bilərsiniz.

---

## 📁 Struktur

```
backend/
├── config/
│   ├── config.env        # gizli açarlar (özünüz yaradırsınız, git-ə düşmür)
│   ├── index.js          # config.env-i oxuyur, ayarlar
│   ├── constants.js      # dillər, vahidlər, gün adları
│   └── db.js             # MongoDB bağlantısı
├── controllers/
│   ├── weatherController.js
│   └── historyController.js
├── middleware/
│   ├── validators.js     # sorğu parametrlərinin yoxlanması
│   ├── errorHandler.js   # 404 və ümumi xəta idarəsi
│   └── rateLimiter.js    # sorğu limiti
├── models/
│   ├── SearchHistory.js  # axtarış tarixçəsi
│   └── WeatherCache.js   # API cavablarının cache-i (TTL)
├── routers/
│   ├── index.js          # /api/health + alt router-lər
│   ├── weatherRouter.js
│   └── historyRouter.js
├── scripts/
│   ├── checkApiKey.js    # API açarını yoxlamaq
│   └── clearCache.js     # cache / tarixçəni təmizləmək
├── utils/
│   ├── ApiError.js
│   ├── weatherApi.js     # OpenWeatherMap client
│   ├── cache.js
│   └── formatters.js     # API cavabını frontend formatına salır
├── app.js
└── package.json
```

---

## 🚀 Quraşdırma

### 1. Paketləri yükləyin
```bash
cd backend
npm install
```

### 2. OpenWeatherMap API açarı alın
1. https://openweathermap.org saytında qeydiyyatdan keçin (pulsuzdur).
2. **API keys** bölməsindən açarı kopyalayın: https://home.openweathermap.org/api_keys

> ⚠️ Yeni açar dərhal işləməyə bilər, aktivləşməsi bir az vaxt apara bilər (bəzən 1–2 saat). Bu müddətdə `401 Invalid API key` xətası normaldır.

### 3. MongoDB
Lokal MongoDB qura bilərsiniz, ya da pulsuz **MongoDB Atlas** cluster-i istifadə edə bilərsiniz.

### 4. `config/config.env` faylı
`config` qovluğunun içində `config.env` adlı fayl yaradın və bunu yazın:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/weather_app
OPENWEATHER_API_KEY=your_api_key_here
OPENWEATHER_BASE_URL=https://api.openweathermap.org
CLIENT_URL=http://localhost:5173,http://127.0.0.1:5500
DEFAULT_UNITS=metric
DEFAULT_LANG=az
CACHE_TTL_MINUTES=10
RATE_LIMIT_MAX=100
```

`OPENWEATHER_API_KEY` və `MONGO_URI` dəyərlərini öz məlumatlarınızla əvəz edin.

| Dəyişən | Təsvir | Default |
|---|---|---|
| `PORT` | Server portu | `5000` |
| `NODE_ENV` | `development` / `production` | `development` |
| `MONGO_URI` | MongoDB bağlantı ünvanı | — (**mütləq**) |
| `OPENWEATHER_API_KEY` | OpenWeatherMap açarı | — (**mütləq**) |
| `CLIENT_URL` | Frontend ünvanı (CORS). Bir neçəsini vergüllə ayırın, `*` hamısına icazə verir | `http://localhost:5173` |
| `DEFAULT_UNITS` | `metric` / `imperial` / `standard` | `metric` |
| `DEFAULT_LANG` | `az` / `en` / `ru` / `tr` | `az` |
| `CACHE_TTL_MINUTES` | Hava məlumatının cache müddəti | `10` |
| `RATE_LIMIT_MAX` | Bir IP-dən 15 dəqiqədə maksimum sorğu sayı | `100` |

### 5. API açarını yoxlayın (istəyə görə)
```bash
npm run check-api
npm run check-api -- London
```

### 6. Serveri işə salın
```bash
npm run dev     # nodemon ilə (kod dəyişəndə özü restart olur)
npm start       # adi rejim
```
Server bu ünvanda açılır: `http://localhost:5000`

---

## 📡 API Endpoint-ləri

Base URL: `http://localhost:5000/api`

| Metod | Endpoint | Təsvir |
|---|---|---|
| GET | `/health` | Server və DB vəziyyəti |
| GET | `/weather?city=Baku` | ⭐ **Hamısı birlikdə:** məkan + hazırkı hava + 5 gün + saatlıq |
| GET | `/weather/current?city=Baku` | Yalnız hazırkı hava |
| GET | `/weather/forecast?city=Baku` | Yalnız 5 günlük və saatlıq proqnoz |
| GET | `/weather/search?q=Bak&limit=5` | Şəhər axtarışı (autocomplete üçün) |
| GET | `/history/recent?limit=10` | Son axtarılan şəhərlər |
| GET | `/history/popular?limit=10` | Ən çox axtarılan şəhərlər |
| DELETE | `/history/:id` | Tarixçədən bir şəhəri silir |
| DELETE | `/history` | Bütün tarixçəni silir |

### Query parametrləri (`/weather`, `/weather/current`, `/weather/forecast`)

| Parametr | Nümunə | Qeyd |
|---|---|---|
| `city` | `Baku`, `Ganja,AZ` | Şəhər adı (2–100 simvol) |
| `lat`, `lon` | `40.4`, `49.87` | `city` əvəzinə koordinat (məs. brauzerin geolocation-u) |
| `units` | `metric` | `metric` (°C), `imperial` (°F), `standard` (K) |
| `lang` | `az` | `az`, `en`, `ru`, `tr` |

`city` **və ya** `lat` + `lon` göndərilməlidir.

### Nümunə cavab: `GET /api/weather?city=Baku`

```json
{
  "success": true,
  "data": {
    "location": {
      "name": "Bakı",
      "originalName": "Baku",
      "country": "AZ",
      "state": null,
      "lat": 40.3755885,
      "lon": 49.8328009,
      "timezoneOffset": 14400
    },
    "current": {
      "dt": 1797613999,
      "updatedAt": "2026-12-18T17:13:19.000Z",
      "localTime": "21:13",
      "temperature": 12.3,
      "feelsLike": 10.9,
      "tempMin": 10.3,
      "tempMax": 13.8,
      "condition": {
        "id": 800,
        "main": "Clear",
        "description": "Açıq səma",
        "icon": "01n",
        "iconUrl": "https://openweathermap.org/img/wn/01n@2x.png"
      },
      "humidity": 62,
      "pressure": 1015,
      "visibilityKm": 10,
      "clouds": 20,
      "wind": { "speed": 5.1, "gust": 8.2, "deg": 340, "direction": "N" },
      "precipitation": { "rain1h": 0, "snow1h": 0 },
      "sunrise": "07:57",
      "sunset": "17:23",
      "isDay": false
    },
    "daily": [
      {
        "date": "2026-12-18",
        "dayName": "Cümə",
        "isToday": true,
        "tempMin": 6.4,
        "tempMax": 13.1,
        "humidity": 55,
        "windSpeedMax": 6,
        "pop": 20,
        "precipitation": 0.4,
        "condition": {
          "id": 800,
          "main": "Clear",
          "description": "Açıq səma",
          "icon": "01d",
          "iconUrl": "https://openweathermap.org/img/wn/01d@2x.png"
        }
      },
      {
        "date": "2026-12-19",
        "dayName": "Şənbə",
        "isToday": false,
        "tempMin": 3,
        "tempMax": 13.4,
        "humidity": 60,
        "windSpeedMax": 8,
        "pop": 80,
        "precipitation": 0.8,
        "condition": {
          "id": 803,
          "main": "Clouds",
          "description": "Qırıq buludlar",
          "icon": "04d",
          "iconUrl": "https://openweathermap.org/img/wn/04d@2x.png"
        }
      }
    ],
    "hourly": [
      {
        "dt": 1797616800,
        "date": "2026-12-18",
        "time": "22:00",
        "temperature": 6.7,
        "feelsLike": 5.7,
        "humidity": 50,
        "windSpeed": 2,
        "pop": 0,
        "condition": { "id": 800, "main": "Clear", "description": "Açıq səma", "icon": "01n", "iconUrl": "..." }
      }
    ],
    "units": { "temperature": "°C", "windSpeed": "m/s" }
  },
  "meta": { "cached": false }
}
```

**Sahələr haqqında qeydlər:**
- `daily` həmişə 5 gündən ibarətdir, birinci gün bu gündür (`isToday: true`).
- `hourly` 3 saatlıq addımlarla növbəti 24 saatı göstərir (8 element).
- `pop` yağıntı ehtimalıdır (%), `precipitation` isə mm ilə yağıntı miqdarıdır.
- Bütün saatlar (`localTime`, `sunrise`, `time`) **şəhərin yerli vaxtı** ilədir.
- `condition.main` həmişə ingiliscə gəlir (`Clear`, `Clouds`, `Rain`, `Snow`...). Frontend-də fon rəngi və ya tema seçmək üçün rahatdır.
- `meta.cached: true` cavabın cache-dən gəldiyini göstərir.

---

## ❌ Xəta formatı

Bütün xətalar eyni formatda qayıdır:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Sorğu parametrləri yanlışdır",
    "details": [{ "field": "city", "message": "city və ya lat/lon parametri tələb olunur" }]
  }
}
```

| Status | `code` | Nə vaxt |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Parametr yanlışdır və ya yoxdur |
| 400 | `INVALID_ID` | `/history/:id` üçün ID yanlış formatdadır |
| 404 | `CITY_NOT_FOUND` | Şəhər tapılmadı |
| 404 | `NOT_FOUND` | Endpoint və ya qeyd tapılmadı |
| 429 | `TOO_MANY_REQUESTS` | Bizim serverin limiti aşıldı |
| 502 | `WEATHER_API_KEY_INVALID` | API açarı yanlışdır və ya hələ aktiv deyil |
| 503 | `WEATHER_API_RATE_LIMIT` | OpenWeatherMap limiti aşıldı |
| 503 | `WEATHER_API_UNAVAILABLE` | OpenWeatherMap-ə qoşulmaq olmadı |
| 504 | `WEATHER_API_TIMEOUT` | OpenWeatherMap vaxtında cavab vermədi |

---

## 💻 Frontend-dən istifadə

```js
const API_URL = 'http://localhost:5000/api';

async function getWeather(city) {
  const res = await fetch(`${API_URL}/weather?city=${encodeURIComponent(city)}`);
  const json = await res.json();

  if (!json.success) throw new Error(json.error.message);
  return json.data; // { location, current, daily, hourly, units }
}

// İstifadəçinin yerinə görə
navigator.geolocation.getCurrentPosition(async ({ coords }) => {
  const res = await fetch(`${API_URL}/weather?lat=${coords.latitude}&lon=${coords.longitude}`);
  const { data } = await res.json();
  console.log(data.location.name, data.current.temperature);
});
```

> Frontend hansı ünvanda işləyirsə (məs. Vite: `http://localhost:5173`, Live Server: `http://127.0.0.1:5500`), həmin ünvanı `config/config.env`-dəki `CLIENT_URL`-ə yazın. Yoxsa brauzer CORS xətası verəcək.

---

## 🧠 Necə işləyir?

1. Frontend `GET /api/weather?city=Baku` göndərir.
2. `validators.js` parametrləri yoxlayır.
3. Şəhər adı Geocoding API ilə koordinata çevrilir (nəticə 7 gün cache-də qalır).
4. Hazırkı hava və proqnoz **paralel** olaraq götürülür. Əvvəlcə cache-ə baxılır, yoxdursa API-yə sorğu gedir və nəticə 10 dəqiqəlik cache-ə yazılır.
5. `formatters.js` OpenWeatherMap-in 40 ədəd 3 saatlıq nöqtəsini günlərə bölür və 5 günlük xülasə çıxarır.
6. Şəhər axtarış tarixçəsinə yazılır (`searchCount` artır).

Tarixçəyə `/weather` və `/weather/current` sorğuları yazılır, `/weather/forecast` sorğusu yazılmır.

> Cache-də problem olsa belə (məsələn, DB müvəqqəti əlçatmazdırsa), sorğu dayanmır və məlumat birbaşa API-dən götürülür.

---

## 🛠️ Skriptlər

| Komanda | Təsvir |
|---|---|
| `npm run dev` | Development rejimi (nodemon) |
| `npm start` | Production rejimi |
| `npm run check-api` | API açarını yoxlayır |
| `npm run clear-cache` | Cache-i təmizləyir |
| `npm run clear-cache -- --history` | Cache ilə birlikdə tarixçəni də silir |

---

## 📌 Qeydlər

- OpenWeatherMap-in pulsuz planında gündəlik sorğu limiti var. Cache və rate limiter bu limiti qorumaq üçündür.
- `DELETE /history` endpoint-ləri autentifikasiyasızdır (demo layihə üçün). Real layihədə bunları qorumaq lazımdır.
- Node.js **18+** tələb olunur.