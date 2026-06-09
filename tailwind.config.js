/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode:'class',
  theme: {
    extend: {
      colors:{
        //可以自定义深色模式的颜色变量
      },
    },
  },
  plugins: [
     require('@tailwindcss/typography'),
  ],
}

