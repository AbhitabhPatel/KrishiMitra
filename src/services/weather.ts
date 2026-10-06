const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;

export interface WeatherData {
    location: {
        name: string;
        country: string;
        latitude: number;
        longitude: number;
    };

    current: {
        temperature: number;
        feelsLike: number;
        humidity: number;
        pressure: number;
        windSpeed: number;
        description: string;
        condition: string;
        icon: string;
    };

    forecast: WeatherForecastDay[];
}

export interface WeatherForecastDay {
    day: string;
    date: string;
    maxTemp: number;
    minTemp: number;
    rainProb: number;
    condition: string;
}

interface OpenWeatherForecastItem {
    dt_txt: string;
    main: {
        temp: number;
    };
    weather?: {
        main: string;
        description: string;
    }[];
    pop?: number;
}

interface OpenWeatherForecastResponse {
    list: OpenWeatherForecastItem[];
}

export async function fetchCurrentWeather(
    city: string = "Prayagraj"
): Promise<WeatherData> {
    if (!OPENWEATHER_API_KEY) {
        throw new Error("OPENWEATHER_API_KEY is not configured");
    }

    const url =
        `https://api.openweathermap.org/data/2.5/weather` +
        `?lat=25.4358` +
        `&lon=81.8463` +
        `&appid=${OPENWEATHER_API_KEY}` +
        `&units=metric`;

    const response = await fetch(url);

    if (!response.ok) {
        const errorText = await response.text();

        throw new Error(
            `OpenWeather API error (${response.status}): ${errorText}`
        );
    }

    const data = await response.json();

    const forecastUrl =
        `https://api.openweathermap.org/data/2.5/forecast` +
        `?lat=${data.coord.lat}` +
        `&lon=${data.coord.lon}` +
        `&appid=${OPENWEATHER_API_KEY}` +
        `&units=metric`;

    const forecastResponse = await fetch(forecastUrl);

    if (!forecastResponse.ok) {
        const errorText = await forecastResponse.text();

        throw new Error(
            `OpenWeather forecast API error (${forecastResponse.status}): ${errorText}`
        );
    }

    const forecastData =
        (await forecastResponse.json()) as OpenWeatherForecastResponse;

    const groupedForecast: Record<string, typeof forecastData.list> = {};

    for (const item of forecastData.list) {
        const date = item.dt_txt.split(" ")[0];

        if (!groupedForecast[date]) {
            groupedForecast[date] = [];
        }

        groupedForecast[date].push(item);
    }

    const forecast = Object.entries(groupedForecast)
        .slice(0, 5)
        .map(([date, entries]) => {
            const temperatures = entries.map((item) => item.main.temp);

            const rainProbabilities = entries.map(
                (item) => (item.pop ?? 0) * 100
            );

            const dateObject = new Date(`${date}T12:00:00`);

            return {
                day: dateObject.toLocaleDateString("en-IN", {
                    weekday: "short",
                }),
                date: dateObject.toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                }),
                maxTemp: Math.round(Math.max(...temperatures)),
                minTemp: Math.round(Math.min(...temperatures)),
                rainProb: Math.round(Math.max(...rainProbabilities)),
                condition: entries[0]?.weather?.[0]?.main ?? "Unknown",
            };
        });


            return {
                location: {
                    name: data.name,
                    country: data.sys.country,
                    latitude: data.coord.lat,
                    longitude: data.coord.lon,
                },

                current: {
                    temperature: data.main.temp,
                    feelsLike: data.main.feels_like,
                    humidity: data.main.humidity,
                    pressure: data.main.pressure,
                    windSpeed: data.wind.speed,
                    description: data.weather?.[0]?.description ?? "",
                    condition: data.weather?.[0]?.main ?? "",
                    icon: data.weather?.[0]?.icon ?? "",
                },

                forecast,
            };
        }

