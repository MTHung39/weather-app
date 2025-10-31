import { useState, useEffect } from "react";

export function useTemperatureUnit() {
    const [unit, setUnit] = useState(() => {
        return localStorage.getItem("tempUnit") || "C";
    });

    useEffect(() => {
        localStorage.setItem("tempUnit", unit);
    }, [unit]);

    const toggleUnit = () => {
        setUnit((prev) => (prev === "C" ? "F" : "C"));
    };

    return [unit, toggleUnit];
}