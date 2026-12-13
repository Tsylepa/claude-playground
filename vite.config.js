import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// На GitHub Pages сайт живе за адресою /claude-playground/, тому для збірки потрібен такий base.
// Dev-сервер лишається на корені.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/claude-playground/' : '/',
  plugins: [react(), tailwindcss()],
}))
