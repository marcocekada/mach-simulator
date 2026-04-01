# MACH SIMULATOR

Hypersonic and ballistic missile trajectory simulator built with Next.js (App Router) + Tailwind CSS + Leaflet.

## Project Structure

- `src/config/` - JSON configuration files for missiles, defense systems, scenarios, physics constants
- `src/lib/` - Core math/physics engine: haversine, ballistic trajectory, hypersonic model, interception analysis
- `src/components/` - React UI components (missile selector, charts, interactive map, formulas, results)
- `src/app/page.tsx` - Main simulator page (client component)
- `src/app/about/page.tsx` - Scientific documentation page (all formulas, methods, configurations)

## Key Commands

- `npm run dev` - Start dev server
- `npm run build` - Production build
- `npm run lint` - ESLint

## Architecture Notes

- No database - all data in JSON config files
- All physics calculations run client-side in `src/lib/physics.ts`
- Interception probability uses Pk with corrective factors (speed, altitude, maneuverability, time)
- Canvas-based charts for trajectory and velocity profiles (no chart library)
- Leaflet interactive map with CartoDB dark tiles for geographic visualization
- Map supports click-to-place for launch, target, and defense points (loaded via next/dynamic with ssr: false)
- All UI text in English

## Next.js Version

This version has breaking changes — APIs, conventions, and file structure may all differ from training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
