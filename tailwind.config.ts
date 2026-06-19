import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        // ບອກໃຫ້ Tailwind ດຶງ Font Noto Sans Lao ມາໃຊ້ແທນຂອງເດີມ
        sans: ['var(--font-noto-lao)', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;