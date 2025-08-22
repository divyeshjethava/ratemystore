import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import history from 'connect-history-api-fallback'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // server: {
  //   port: 5173,
  //   open: true,
  //   // 👇 Add middleware to handle React Router routes
  //   setupMiddlewares: (middlewares, devServer) => {
  //     middlewares.push(
  //       history({
  //         disableDotRule: true,
  //         verbose: true,
  //       })
  //     )
  //     return middlewares
  //   },
  // },
})
