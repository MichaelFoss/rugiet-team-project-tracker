import { execSync } from 'child_process'

console.log('🧨 Resetting DB...')
execSync('npx prisma migrate reset --force --skip-seed', { stdio: 'inherit' })

console.log('📤 Applying schema...')
execSync('npx prisma db push', { stdio: 'inherit' })

console.log('🌱 Seeding...')
execSync('yarn db:seed', { stdio: 'inherit' })

