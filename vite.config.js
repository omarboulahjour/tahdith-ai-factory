import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base relative : la démo fonctionne sur GitHub Pages comme en local
export default defineConfig({ base: './', plugins: [react()] })
