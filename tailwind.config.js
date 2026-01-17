/* @type {import('tailwindcss').Config}  */
module.exports = {
    content: [
      "./src/**/*.{js,jsx,ts,tsx}",
    ],
    theme: {
      extend: {
        colors: {
          'brand': {
            'dark': '#1e293b', // Azul oscuro (slate-800)
            'medium': '#334155', // Azul medio (slate-700)
            'light': '#d7d7d7',
            'accent': '#d7023a', // Rojo
            'sidebar': '#0f172a', // Azul muy oscuro (slate-900)
          },
        },
      },
    },
    plugins: [],
  }