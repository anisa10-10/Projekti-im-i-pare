
"use strict";

const STORAGE_KEY = "airwatch_kosova_v7";
const LAST_UPDATE_KEY = "airwatch_last_update";

const AirwatchDB = {
    fallbackStations: [
        {
            id: 1,
            city: "Prishtinë",
            lat: 42.6629,
            lng: 21.1655,
            aqi: 48,
            pm25: 12,
            pm10: 20,
            no2: 9,
            online: false
        },
        {
            id: 2,
            city: "Prizren",
            lat: 42.2139,
            lng: 20.7397,
            aqi: 56,
            pm25: 15,
            pm10: 24,
            no2: 11,
            online: false
        },
        {
            id: 3,
            city: "Pejë",
            lat: 42.6591,
            lng: 20.2883,
            aqi: 35,
            pm25: 8,
            pm10: 14,
            no2: 7,
            online: false
        },
        {
            id: 4,
            city: "Gjakovë",
            lat: 42.3803,
            lng: 20.4308,
            aqi: 67,
            pm25: 19,
            pm10: 29,
            no2: 13,
            online: false
        },
        {
            id: 5,
            city: "Gjilan",
            lat: 42.4635,
            lng: 21.4694,
            aqi: 42,
            pm25: 10,
            pm10: 18,
            no2: 8,
            online: false
        },
        {
            id: 6,
            city: "Mitrovicë",
            lat: 42.8914,
            lng: 20.8659,
            aqi: 82,
            pm25: 25,
            pm10: 38,
            no2: 17,
            online: false
        },
        {
            id: 7,
            city: "Fushë Kosovë",
            lat: 42.6394,
            lng: 21.0961,
            aqi: 59,
            pm25: 16,
            pm10: 25,
            no2: 12,
            online: false
        }
    ],

    
async loadStations() {

    try {
        const savedData = localStorage.getItem(STORAGE_KEY);

        if (savedData) {
            const parsedData = JSON.parse(savedData);

            if (
                Array.isArray(parsedData) &&
                parsedData.length > 0 &&
                parsedData.every(station =>
                    station &&
                    typeof station.city === "string" &&
                    station.city.trim() !== ""
                )
            ) {
                return parsedData;
            }

            localStorage.removeItem(STORAGE_KEY);
        }

    } catch (error) {
        console.error("Gabim në localStorage:", error);
        localStorage.removeItem(STORAGE_KEY);
    }

    try {
        const response = await fetch("database/stations.json");

        if (!response.ok) {
            throw new Error("stations.json nuk u gjet");
        }

        const data = await response.json();

        if (
            Array.isArray(data) &&
            data.length > 0 &&
            data.every(station =>
                station &&
                typeof station.city === "string" &&
                station.city.trim() !== ""
            )
        ) {
            return data;
        }

        throw new Error("Të dhënat nuk janë valide");

    } catch (error) {
        console.error("Gabim gjatë ngarkimit të JSON:", error);

        return this.fallbackStations.map(station => ({
            ...station
        }));
    }
},


    saveStations(stations) {
        if (!Array.isArray(stations)) {
            throw new Error("Lista e stacioneve nuk është valide.");
        }

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(stations)
        );

        return true;
    },

    addStation(station) {
        if (!station || typeof station !== "object") {
            throw new Error("Stacioni nuk është valid.");
        }

        const stations = this.getSavedStations();

        const newStation = {
            id: station.id || Date.now(),
            city: String(station.city).trim(),
            lat: Number(station.lat),
            lng: Number(station.lng),
            aqi: Number(station.aqi),
            pm25: Number(station.pm25),
            pm10: Number(station.pm10),
            no2: Number(station.no2),
            online: false
        };

        if (!newStation.city) {
            throw new Error("Emri i qytetit mungon.");
        }

        if (
            !Number.isFinite(newStation.lat) ||
            !Number.isFinite(newStation.lng) ||
            newStation.lat < -90 ||
            newStation.lat > 90 ||
            newStation.lng < -180 ||
            newStation.lng > 180
        ) {
            throw new Error("Koordinatat nuk janë valide.");
        }

        stations.push(newStation);
        this.saveStations(stations);

        return newStation;
    },

    getSavedStations() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);

            if (saved !== null) {
                const stations = JSON.parse(saved);

                if (Array.isArray(stations)) {
                    return stations;
                }
            }
        } catch (error) {
            console.warn("Gabim gjatë leximit të stacioneve:", error);
        }

        return this.fallbackStations.map(station => ({
            ...station
        }));
    },

    deleteStation(id) {
        const stations = this.getSavedStations();

        const updatedStations = stations.filter(
            station => String(station.id) !== String(id)
        );

        this.saveStations(updatedStations);

        return updatedStations;
    },

    updateStation(id, changes) {
        const stations = this.getSavedStations();

        const index = stations.findIndex(
            station => String(station.id) === String(id)
        );

        if (index === -1) {
            throw new Error("Stacioni nuk u gjet.");
        }

        stations[index] = {
            ...stations[index],
            ...changes
        };

        this.saveStations(stations);

        return stations[index];
    },

    saveLastUpdate() {
        localStorage.setItem(
            LAST_UPDATE_KEY,
            new Date().toISOString()
        );
    },

    getLastUpdate() {
        return localStorage.getItem(LAST_UPDATE_KEY);
    },

    clearSavedData() {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(LAST_UPDATE_KEY);
    },

    resetDatabase() {
        this.clearSavedData();

        const stations = this.fallbackStations.map(station => ({
            ...station
        }));

        this.saveStations(stations);

        return stations;
    }
};

window.AirwatchDB = AirwatchDB;
