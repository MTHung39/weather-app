import { useEffect, useState } from "react";

export function useDarkMode() {
    const [isDark, setIsDark] = useState(() => {
        const saved = localStorage.getItem("darkMode");
        return saved === "true";
    });

    useEffect(() => {
        document.body.classList.toggle("dark", isDark);
        localStorage.setItem("darkMode", isDark);
    }, [isDark]);

    const toggleDarkMode = () => setIsDark((prev) => !prev);

    return [isDark, toggleDarkMode];
}