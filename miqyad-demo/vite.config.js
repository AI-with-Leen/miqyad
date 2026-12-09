import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Dev: the page runs on :5173 and calls the API on :8000.
// Build: the files are served by api.py itself, so one command is enough.
export default defineConfig({ plugins: [react()] })
