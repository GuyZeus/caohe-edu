import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: [
        'src/lib/gpa.ts',
        'src/lib/schedule.ts',
        'src/lib/format.ts',
        'src/lib/jwxtStorage.ts',
        'src/lib/search.ts',
        'src/lib/scheduleExport.ts',
        'src/lib/gradeAnalytics.ts',
        'src/lib/theme.ts',
        'src/lib/seo.ts',
        'src/lib/enrollment.ts',
        'src/lib/planProgress.ts',
        'src/lib/newsReading.ts',
        'src/lib/subjectGuide.ts',
        'src/data/exams.ts',
        'src/data/student.ts',
        'src/data/grades.ts',
        'src/data/collegeExtras.ts',
        'src/context/JwxtProvider.tsx',
      ],
      thresholds: {
        lines: 80,
        functions: 80,
        statements: 80,
        branches: 75,
      },
    },
  },
})