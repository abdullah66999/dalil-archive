import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Конфигурация Vite с поддержкой React и Tailwind CSS v4
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
