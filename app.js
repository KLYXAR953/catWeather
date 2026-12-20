"use strict";

// ========================================
// CATWEATHER 2.1 RETRO
// Сочи, Россия
// ========================================

const CONFIG = {
    lat: 43.438172,
    lon: 39.911178,
    timezone: "Europe/Moscow",
    updateInterval: 30 * 60 * 1000
};

const $ = id => document.getElementById(id);

const state = {
    mood: 80,
    petCount: 0,
    sleeping: false,
    weatherCode: 0,
    blinkTimer: null,
    phraseTimer: null,
    stretchTimer: null,
    lastWeather: null
};

// ========================================
// ПОГОДНЫЕ УСЛОВИЯ
// ========================================

const CONDITIONS = {
    0: ["Ясное небо", "☀️  "],
    1: ["Преимущественно ясно", "🌤️  "],
    2: ["Переменная облачность", "⛅  "],
    3: ["Пасмурно", "☁️  "],
    45: ["Туман", "🌫️  "],
    48: ["Изморозь и туман", "🌫️  "],
    51: ["Лёгкая морось", "🌦️  "],
    53: ["Морось", "🌦️  "],
    55: ["Сильная морось", "🌧️  "],
    56: ["Ледяная морось", "🌧️  "],
    57: ["Сильная ледяная морось", "🌧️  "],
    61: ["Небольшой дождь", "🌧️  "],
    63: ["Дождь", "🌧️  "],
    65: ["Сильный дождь", "🌧️  "],
    66: ["Ледяной дождь", "🌧️  "],
    67: ["Сильный ледяной дождь", "🌧️  "],
    71: ["Небольшой снег", "🌨️  "],
    73: ["Снег", "❄️  "],
    75: ["Сильный снег", "❄️  "],
    77: ["Снежная крупа", "🌨️  "],
    80: ["Ливневый дождь", "🌦️  "],
    81: ["Сильный ливень", "🌧️  "],
    82: ["Очень сильный ливень", "⛈️  "],
    85: ["Снежный заряд", "🌨️  "],
    86: ["Сильный снегопад", "❄️  "],
    95: ["Гроза", "⛈️  "],
    96: ["Гроза с градом", "⛈️  "],
    99: ["Сильная гроза с градом", "⛈️  "]
};

function getCondition(code) {
    return CONDITIONS[code] || ["Переменная погода", "🌤️  "];
}

// ========================================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// ========================================

function setText(id, value) {
    const element = $(id);
    if (element) element.textContent = value;
}

function showElement(id, visible) {
    const element = $(id);
    if (element) {
        element.style.display = visible ? "" : "none";
    }
}

function getMoscowHour() {
    return Number(
        new Intl.DateTimeFormat("en-US", {
            timeZone: CONFIG.timezone,
            hour: "2-digit",
            hourCycle: "h23"
        }).format(new Date())
    );
}

function formatTime(value) {
    if (!value) return "--:--";
    return value.slice(11, 16);
}

function formatDate(value) {
    const date = new Date(value + "T12:00:00");

    return new Intl.DateTimeFormat("ru-RU", {
        weekday: "short",
        timeZone: CONFIG.timezone
    }).format(date);
}

function getWindDirection(degrees) {
    const directions = [
        "Северный",
        "Северо-восточный",
        "Восточный",
        "Юго-восточный",
        "Южный",
        "Юго-западный",
        "Западный",
        "Северо-западный"
    ];

    return directions[
        Math.round(degrees / 45) % 8
    ];
}

// ========================================
// НАСТРОЕНИЕ КОТА
// ========================================

function updateMood() {
    const mood = Math.max(0, Math.min(100, state.mood));

    const fill = $("moodFill");
    if (fill) fill.style.width = mood + "%";

    let label;
    let caption;

    if (mood >= 80) {
        label = "Отличное";
        caption = "Кот доволен жизнью 🐾  ";
    } else if (mood >= 60) {
        label = "Хорошее";
        caption = "Кот мурлычет от удовольствия";
    } else if (mood >= 40) {
        label = "Нормальное";
        caption = "Кот немного скучает";
    } else if (mood >= 20) {
        label = "Грустное";
        caption = "Коту не хватает внимания";
    } else {
        label = "Ужасное";
        caption = "Срочно погладь кота! 😿  ";
    }

    setText("moodLabel", label);
    setText("moodCaption", caption);
}

// ========================================
// ФРАЗЫ КОТА
// ========================================

const PHRASES = {
    5: "Мррр! Ты уже начинаешь мне нравиться ❤️  ",
    10: "Ещё немного — и я признаю тебя своим человеком!",

    15: "Вот это сервис! Где мой кошачий массаж?",
    20: "Кажется, я нашёл себе идеального хозяина 🐾  ",
    25: "Всё, я официально тебя люблю! ❤️  ",
    30: "Мяу! Ты лучший человек в этом доме!",
    35: "А корм тоже будет? Я спрашиваю чисто из любопытства.",
    40: "Мур-мур-мур... Продолжай, не останавливайся!"
};

function showPhrase(message) {
    setText("advice", message);

    clearTimeout(state.phraseTimer);

    state.phraseTimer = setTimeout(() => {
        setText("advice", getWeatherPhrase());
    }, 5000);
}

function getWeatherPhrase() {
    if (state.sleeping) {
        return "Тише... Котик спит 😴  ";
    }

    const code = state.weatherCode;

    if (code >= 95) return "Гроза! Давай переждём её вместе ⛈️  ";
    if (code >= 71 && code <= 86) return "Снег! Хочу оставить лапки на снегу ❄️  ";
    if (code >= 51 && code <= 67) return "Дождик... Хорошо, что мы дома 🌧️  ";
    if (code >= 45 && code <= 48) return "Сегодня вокруг загадочный туман 🌫️  ";
    if (code >= 1 && code <= 3) return "Облака сегодня украшают небо ☁️  ";

    const temp = state.lastWeather?.temperature;

    if (temp !== undefined && temp >= 28) {
        return "Уф, жарковато! Найди мне тенёк ☀️  ";
    }

    if (temp !== undefined && temp <= 5) {
        return "Бррр! Надо надеть тёплый шарфик 🧣  ";
    }

    return "Привет! Я твой кот-синоптик. Погладь меня! 🐈  ";
}

// ========================================
// ПОГЛАЖИВАНИЕ
// ========================================

function petCat() {
    if (state.sleeping) {
        showPhrase("Эй! Я вообще-то спал... 😾  ");
        return;
    }

    state.petCount++;
    state.mood = Math.min(100, state.mood + 4);

    updateMood();

    const cat = $("cat");

    if (cat) {
        cat.classList.remove("pet", "happy");
        void cat.offsetWidth;
        cat.classList.add("happy");

        setTimeout(() => {
            cat.classList.remove("happy");
        }, 650);
    }

    const eyes = state.petCount % 2 === 0 ? "happyEyes" : "normalEyes";
    setEyes(eyes);

    if (state.petCount % 5 === 0) {
        const phrase = PHRASES[state.petCount] ||
            "Мррр! Не переставай меня гладить! ❤️  ";

        showPhrase(phrase);
    } else {
        const messages = [
            "Мррр... Как приятно! ❤️  ",
            "Ещё! Ещё! 🐾  ",
            "Я сейчас растекусь от удовольствия!",
            "Вот за это я тебя и люблю!",
            "Мур-мур-мур!",
            "Почеши за ушком!",
            "Кажется, настроение улучшилось!"
        ];

        showPhrase(messages[
            Math.floor(Math.random() * messages.length)
        ]);
    }

    setTimeout(() => {
        setEyesForWeather();
    }, 1200);
}

// ========================================
// ГЛАЗА И ЭМОЦИИ
// ========================================

function setEyes(id) {
    const eyes = [
        "normalEyes",
        "happyEyes",
        "sadEyes",
        "sleepyEyes",
        "scaredEyes",
        "closedEyes"
    ];

    eyes.forEach(name => showElement(name, name === id));
}

function setEyesForWeather() {
    if (state.sleeping) {
        setEyes("closedEyes");
        return;
    }

    const code = state.weatherCode;

    if (code >= 95) {
        setEyes("scaredEyes");
    } else if (code >= 51 && code <= 86) {
        setEyes("sadEyes");
    } else if (state.mood < 30) {
        setEyes("sadEyes");
    } else {
        setEyes("normalEyes");
    }
}

// ========================================
// МОРГАНИЕ
// ========================================

function startBlinking() {
    clearTimeout(state.blinkTimer);

    function blink() {
        if (!state.sleeping) {
            setEyes("closedEyes");

            setTimeout(() => {
                if (!state.sleeping) {
                    setEyesForWeather();
                }
            }, 170);
        }

        state.blinkTimer = setTimeout(
            blink,
            2500 + Math.random() * 3500
        );
    }

    state.blinkTimer = setTimeout(blink, 2000);
}

// ========================================
// ОДЕЖДА КОТА
// ========================================

function setCatMode(mode) {
    const clothes = [
        "sunglasses",
        "lightScarf",
        "scarf",
        "raincoat"
    ];

    clothes.forEach(id => showElement(id, false));

    if (mode === "hot") {
        showElement("sunglasses", true);
    }

    if (mode === "cool") {
        showElement("lightScarf", true);
    }

    if (mode === "cold") {
        showElement("scarf", true);
    }

    if (mode === "rain") {
        showElement("raincoat", true);
    }
}

function updateCatClothes(temp, code) {
    if (code >= 51 && code <= 99) {
        setCatMode("rain");
    } else if (temp >= 27) {
        setCatMode("hot");
    } else if (temp <= 5) {
        setCatMode("cold");
    } else if (temp <= 14) {
        setCatMode("cool");
    } else {
        setCatMode("normal");
    }
}

// ========================================
// СОН И ПРОБУЖДЕНИЕ
// ========================================

function updateSleep() {
    const hour = getMoscowHour();
    const shouldSleep = hour >= 23 || hour < 7;

    if (shouldSleep && !state.sleeping) {
        state.sleeping = true;

        setEyes("closedEyes");
        showElement("sleepEffect", true);
        showElement("nightIndicator", true);

        setText("advice", "Спокойной ночи... Z z z 😴  ");
    }

    if (!shouldSleep && state.sleeping) {
        state.sleeping = false;

        showElement("sleepEffect", false);
        showElement("nightIndicator", false);

        setEyes("happyEyes");
        showElement("stretchPaws", true);

        setText("advice", "Доброе утро! Потягушки! ☀️  ");

        clearTimeout(state.stretchTimer);

        state.stretchTimer = setTimeout(() => {
            showElement("stretchPaws", false);
            setEyesForWeather();
            setText("advice", getWeatherPhrase());
        }, 3000);
    }
}

// ========================================
// ПОГОДНЫЕ ЭФФЕКТЫ
// ========================================

function updateWeatherEffects(code, temp) {
    const container = $("weatherEffect");
    if (!container) return;

    container.innerHTML = "";
    container.className = "weather-effect";

    let type = "";
    let symbol = "";

    if (code >= 71 && code <= 86) {
        type = "snow";
        symbol = "❄";
    } else if (
        (code >= 51 && code <= 67) ||
        (code >= 80 && code <= 82) ||
        (code >= 95 && code <= 99)
    ) {
        type = "rain";
        symbol = "•";
    } else if (temp >= 27 && code <= 2) {
        type = "sun";
        symbol = "✦";
    }

    if (!type) return;

    container.classList.add(type);

    const count = type === "rain" ? 22 : 12;

    for (let i = 0; i < count; i++) {
        const particle = document.createElement("span");

        particle.className = "weather-particle";
        particle.textContent = symbol;

        particle.style.left = Math.random() * 100 + "%";
        particle.style.animationDelay = Math.random() * 3 + "s";
        particle.style.animationDuration =
            (type === "rain" ? 0.7 : 2 + Math.random() * 3) + "s";

        particle.style.fontSize =
            type === "rain" ? "13px" : "17px";

        container.appendChild(particle);
    }
}

// ========================================
// ФАЗА ЛУНЫ
// ========================================

function getMoonPhase() {
    const now = new Date();

    const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14);
    const lunarMonth = 29.530588853 * 24 * 60 * 60 * 1000;

    const days = (now.getTime() - knownNewMoon) / lunarMonth;
    const phase = ((days % 1) + 1) % 1;

    const phases = [
        [0.03, "🌑  ", "Новолуние"],
        [0.22, "🌒  ", "Молодая луна"],
        [0.28, "🌓  ", "Первая четверть"],
        [0.47, "🌔  ", "Растущая луна"],
        [0.53, "🌕  ", "Полнолуние"],
        [0.72, "🌖  ", "Убывающая луна"],
        [0.78, "🌗  ", "Последняя четверть"],
        [0.97, "🌘  ", "Старая луна"],

        [1, "🌑  ", "Новолуние"]
    ];

    const current = phases.find(item => phase < item[0]);

    return current || phases[0];
}

function updateMoon() {
    const moon = getMoonPhase();

    setText("moonIcon", moon[1]);
    setText("moonPhase", moon[2]);
}

// ========================================
// ПРОГНОЗ НА 7 ДНЕЙ
// ========================================

function renderForecast(data) {
    const container = $("forecastList");
    if (!container) return;

    container.innerHTML = "";

    const daily = data.daily;

    for (let i = 0; i < daily.time.length; i++) {
        const date = daily.time[i];
        const code = daily.weather_code[i];
        const condition = getCondition(code);

        const day = document.createElement("div");
        day.className = "forecast-day";

        const name = document.createElement("div");
        name.className = "forecast-name";
        name.textContent = i === 0 ? "Сегодня" : formatDate(date);

        const icon = document.createElement("div");
        icon.className = "forecast-icon";
        icon.textContent = condition[1];

        const max = document.createElement("div");
        max.className = "forecast-max";
        max.textContent = Math.round(daily.temperature_2m_max[i]) + "°";

        const min = document.createElement("div");
        min.className = "forecast-min";
        min.textContent = Math.round(daily.temperature_2m_min[i]) + "°";

        day.append(name, icon, max, min);
        container.appendChild(day);
    }
}

// ========================================
// ОБНОВЛЕНИЕ ПОГОДЫ
// ========================================

async function loadWeather() {
    const button = $("update");

    if (button) {
        button.disabled = true;
        button.textContent = "Загружаем...";
    }

    setText("condition", "Получаем погоду Сочи...");

    const url = new URL("https://api.open-meteo.com/v1/forecast");

    url.search = new URLSearchParams({
        latitude: CONFIG.lat,
        longitude: CONFIG.lon,
        current: [
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "weather_code",
            "wind_speed_10m",
            "wind_direction_10m",
            "visibility"
        ].join(","),
        daily: [
            "uv_index_max",
            "weather_code",
            "temperature_2m_max",
            "temperature_2m_min",
            "precipitation_probability_max",
            "sunrise",
            "sunset"
        ].join(","),
        forecast_days: "7",
        timezone: CONFIG.timezone,
        wind_speed_unit: "kmh"
    });

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Ошибка сервера погоды: " + response.status);
        }

        const data = await response.json();

        if (!data.current || !data.daily) {
            throw new Error("Сервер не вернул данные погоды");
        }

        updateWeatherInterface(data);

        const now = new Intl.DateTimeFormat("ru-RU", {
            timeZone: CONFIG.timezone,
            hour: "2-digit",
            minute: "2-digit"
        }).format(new Date());

        setText("updated", "Обновлено: " + now);

    } catch (error) {
        console.error("CatWeather:", error);

        setText("condition", "Не удалось загрузить погоду");
        setText("updated", "Проверь подключение к интернету");

        showPhrase("Что-то не получается получить погоду. Попробуем позже?");

    } finally {
        if (button) {
            button.disabled = false;
            button.textContent = "↻ Обновить погоду";
        }
    }
}

// ========================================
// ОТОБРАЖЕНИЕ ПОГОДЫ
// ========================================

function updateWeatherInterface(data) {
    const current = data.current;
    const daily = data.daily;

    const temp = current.temperature_2m;
    const feels = current.apparent_temperature;

    const humidity = current.relative_humidity_2m;
    const wind = current.wind_speed_10m;
    const windDirection = current.wind_direction_10m;
    const visibility = current.visibility;
    const code = current.weather_code;

    const condition = getCondition(code);

    state.weatherCode = code;
    state.lastWeather = {
        temperature: temp,
        humidity,
        wind
    };

    setText("temperature", Math.round(temp) + "°");
    setText("condition", condition[0]);
    setText("weatherIcon", condition[1]);
    setText("feels", Math.round(feels) + "°");

    setText("wind", Math.round(wind) + " км/ч");
    setText("humidity", humidity + "%");
    setText("extraHumidity", humidity + "%");

    setText("uv", daily.uv_index_max[0]);

    setText("sunrise", formatTime(daily.sunrise[0]));

    setText(
        "visibility",
        visibility != null
            ? (visibility / 1000).toFixed(1) + " км"
            : "-- км"
    );

    setText("windSpeed", Math.round(wind) + " км/ч");
    setText("windDirection", getWindDirection(windDirection));

    const arrow = $("windArrow");

    if (arrow) {
        arrow.style.transform =
            `translate(-50%, -50%) rotate(${windDirection}deg)`;
    }

    renderForecast(data);
    updateMoon();
    updateCatClothes(temp, code);
    updateWeatherEffects(code, temp);
    updateSleep();
    setEyesForWeather();

    if (!state.sleeping) {
        setText("advice", getWeatherPhrase());
    }
}

// ========================================
// ЗАПУСК ПРИЛОЖЕНИЯ
// ========================================

function initializeApp() {
    const petButton = $("petButton");
    const cat = $("cat");
    const updateButton = $("update");

    if (petButton) {
        petButton.addEventListener("click", petCat);
    }

    if (cat) {
        cat.addEventListener("click", petCat);
    }

    if (updateButton) {
        updateButton.addEventListener("click", loadWeather);
    }

    updateMood();
    updateMoon();
    updateSleep();
    startBlinking();

    loadWeather();

    setInterval(loadWeather, CONFIG.updateInterval);

    // Проверяем смену дня и ночи каждую минуту
    setInterval(updateSleep, 60 * 1000);

    console.log("CatWeather 2.1 Retro запущен 🐈  ");
}

document.addEventListener("DOMContentLoaded", initializeApp);