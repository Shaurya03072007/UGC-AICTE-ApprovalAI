/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                display: ['Clash Display', 'Inter', 'sans-serif'],
            },
            colors: {
                midnight: {
                    950: '#020617',
                    900: '#0f172a',
                    800: '#1e293b',
                },
                accent: {
                    500: '#3b82f6', // Bright Blue
                    600: '#2563eb',
                    glow: '#60a5fa',
                }
            },
            backgroundImage: {
                'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
                'glass-gradient': 'linear-gradient(180deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%)',
            }
        },
    },
    plugins: [],
}
