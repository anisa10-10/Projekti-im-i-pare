
"use strict";

const AirwatchAPI = (() => {
    const API_URL = "https://air-quality-api.open-meteo.com/v1/air-quality";

    async function getAirQuality(latitude, longitude) {
        const lat = Number(latitude);
        const lng = Number(longitude);

        if (
            !Number.isFinite(lat) ||
            !Number.isFinite(lng) ||
            lat < -90 ||
            lat > 90 ||
            lng < -180 ||
            lng > 180
        ) {
            throw new Error("Koordinatat nuk janë valide.");
        }

        const parameters = new URLSearchParams({
            latitude: lat,
            longitude: lng,
            current: "european_aqi,pm2_5,pm10,nitrogen_dioxide",
            timezone: "auto"
        });

        const response = await fetch(`${API_URL}?${parameters.toString()}`, {
            method: "GET",
            headers: {
                "Accept": "application/json"
            },
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error(`Gabim nga API: ${response.status}`);
        }

        const data = await response.json();

        if (!data.current) {
            throw new Error("API nuk ktheu të dhëna aktuale.");
        }

        const current = data.current;

        const result = {
            aqi: Number(current.european_aqi),
            pm25: Number(current.pm2_5),
            pm10: Number(current.pm10),
            no2: Number(current.nitrogen_dioxide)
        };

        for (const value of Object.values(result)) {
            if (!Number.isFinite(value)) {
                throw new Error("Të dhënat e marra nuk janë valide.");
            }
        }

        return result;
    }

    async function updateStations(stations) {
        if (!Array.isArray(stations)) {
            throw new Error("Lista e stacioneve nuk është valide.");
        }

        const updatedStations = await Promise.all(
            stations.map(async (station) => {
                try {
                    const airData = await getAirQuality(
                        station.lat,
                        station.lng
                    );

                    return {
                        ...station,
                        ...airData,
                        online: true,
                        source: "Open-Meteo",
                        lastUpdated: new Date().toISOString()
                    };

                } catch (error) {
                    console.warn(
                        `Nuk u rifreskua stacioni ${station.city}:`,
                        error.message
                    );

                    return {
                        ...station,
                        online: false,
                        source: station.source || "Të dhëna të ruajtura"
                    };
                }
            })
        );

        return updatedStations;
    }

    return {
        getAirQuality,
        updateStations
    };
})();

window.AirwatchAPI = AirwatchAPI;
