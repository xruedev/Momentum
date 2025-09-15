I'm working with an agentic coding boilerplate project that includes authentication, database integration, and AI capabilities. Here's what's already set up:

## Current Agentic Coding Boilerplate Structure
- **Authentication**: Better Auth with Google OAuth integration
- **Database**: Drizzle ORM with PostgreSQL setup  
- **AI Integration**: Vercel AI SDK with OpenAI integration
- **UI**: shadcn/ui components with Tailwind CSS
- **Current Routes**:
  - `/` - Home page with setup instructions and feature overview
  - `/dashboard` - Protected dashboard page (requires authentication)
  - `/chat` - AI chat interface (requires OpenAI API key)

## Important Context
This is an **agentic coding boilerplate/starter template** - all existing pages and components are meant to be examples and should be **completely replaced** to build the actual AI-powered application.

### CRITICAL: You MUST Override All Boilerplate Content
**DO NOT keep any boilerplate components, text, or UI elements unless explicitly requested.** This includes:

- **Remove all placeholder/demo content** (setup checklists, welcome messages, boilerplate text)
- **Replace the entire navigation structure** - don't keep the existing site header or nav items
- **Override all page content completely** - don't append to existing pages, replace them entirely
- **Remove or replace all example components** (setup-checklist, starter-prompt-modal, etc.)
- **Replace placeholder routes and pages** with the actual application functionality

### Required Actions:
1. **Start Fresh**: Treat existing components as temporary scaffolding to be removed
2. **Complete Replacement**: Build the new application from scratch using the existing tech stack
3. **No Hybrid Approach**: Don't try to integrate new features alongside existing boilerplate content
4. **Clean Slate**: The final application should have NO trace of the original boilerplate UI or content

The only things to preserve are:
- **All installed libraries and dependencies** (DO NOT uninstall or remove any packages from package.json)
- **Authentication system** (but customize the UI/flow as needed)
- **Database setup and schema** (but modify schema as needed for your use case)
- **Core configuration files** (next.config.ts, tsconfig.json, tailwind.config.ts, etc.)
- **Build and development scripts** (keep all npm/pnpm scripts in package.json)

## Tech Stack
- Next.js 15 with App Router
- TypeScript
- Tailwind CSS
- Better Auth for authentication
- Drizzle ORM + PostgreSQL
- Vercel AI SDK
- shadcn/ui components
- Lucide React icons

## AI Model Configuration
**IMPORTANT**: When implementing any AI functionality, always use the `OPENAI_MODEL` environment variable for the model name instead of hardcoding it:

```typescript
// ✓ Correct - Use environment variable
const model = process.env.OPENAI_MODEL || "gpt-5-mini";
model: openai(model)

// ✗ Incorrect - Don't hardcode model names
model: openai("gpt-5-mini")
```

This allows for easy model switching without code changes and ensures consistency across the application.

## Component Development Guidelines
**Always prioritize shadcn/ui components** when building the application:

1. **First Choice**: Use existing shadcn/ui components from the project
2. **Second Choice**: Install additional shadcn/ui components using `pnpm dlx shadcn@latest add <component-name>`
3. **Last Resort**: Only create custom components or use other libraries if shadcn/ui doesn't provide a suitable option

The project already includes several shadcn/ui components (button, dialog, avatar, etc.) and follows their design system. Always check the [shadcn/ui documentation](https://ui.shadcn.com/docs/components) for available components before implementing alternatives.

## What I Want to Build
Una web para registrar y seguir el progreso diario en distintas actividades. Permite dos tipos de actividad (las que requieren acumular horas y las que son “hecho / no hecho”), planificar cuántas horas dedicar por tipo de día (laborable vs. festivo), registrar lo realizado rápidamente desde el dashboard y ver el estado global e historial en una vista “big-picture”.

Objetivo principal

Facilitar que una persona planifique su tiempo por actividad y registre su progreso diario de forma rápida, comparando lo planificado frente a lo real y visualizando tanto el foco del día como la evolución acumulada.

Usuarios objetivo

Personas que quieren gestionar su progreso en tareas personales o de aprendizaje (por ejemplo: estudiar, practicar un instrumento, ejercicio, proyectos personales) y que valoran:

registrar actividad de forma rápida,

ver lo que toca hoy y,

analizar el progreso acumulado en el tiempo.

Conceptos clave (sin tecnicismos)

Actividad: unidad que el usuario crea (ej. “Estudiar inglés”, “Hacer ejercicio”).

Dos tipos: Horas (requieren acumular X horas) y Binaria (se hace o no ese día).

Planificación por tipo de día: al crear una actividad defines cuántas horas quieres dedicarle cada día laborable y cada día festivo, en lugar de asignar día por día.

Registro diario: el usuario anota lo que hizo cada día (horas o marcado como completado).

Calendario (lab/festivo): el sistema distingue días laborables de festivos para aplicar la planificación sin tener que crear registros vacíos automáticamente.

Flujo y pantallas principales
Dashboard (pantalla principal — enfoque HOY)

Muestra las actividades previstas para hoy en tarjetas (cards).

Cada card incluye:

Nombre de la actividad.

Barra de progreso relativa al día (ej. 1.5/2h → 75%).

Botón de acción rápida:

Para actividades de horas: + Añadir tiempo (modal o input inline).

Para actividades binarias: Marcar completada.

(Pequeño) indicador del progreso global (por ejemplo: “35/100h”).

Resumen inferior con métricas del día: total horas hechas vs total horas previstas hoy, porcentaje del día, etc.

Diseño pensado para registrar sin navegar: acción rápida y feedback inmediato.

Big Picture (vista global — enfoque MACRO)

Resumen general: total actividades, horas acumuladas vs planificadas, porcentaje global de cumplimiento.

Para cada actividad:

Barra de progreso acumulada hacia el objetivo final (horas completadas / horas requeridas).

Comparativa plan vs realizado (ej. “Deberías llevar 40h, llevas 35h → -5h”).

Histórico visual: calendario con marcas (para binarias) y gráfico de barras o línea (horas por día vs plan).

Permite profundizar en una actividad para ver detalle diario y editar planificación.

Reglas de negocio y comportamientos esperados

Al crear una actividad de tipo Horas el usuario define:

Horas totales objetivo (ej. 100h).

Horas previstas por día laborable y por día festivo.

El sistema no genera registros vacíos por defecto; solo almacena lo que el usuario registra.

Para calcular lo “planificado hasta la fecha”, el sistema usa la planificación por tipo de día + la clasificación de días (laborable/festivo) del calendario.

La barra del dashboard representa progreso del día; la barra en Big Picture representa progreso global.

Soportar múltiples entradas en un mismo día (ej. añadir 30 min por la mañana y 1h por la tarde), y permitir editar/borrar registros posteriores.

Si el calendario cambia (p. ej. se marca un laborable como festivo), el cálculo de horas previstas se adapta — la app debe mostrar claramente si los números han cambiado por una modificación de calendario.

## Request
Please help me transform this boilerplate into my actual application. **You MUST completely replace all existing boilerplate code** to match my project requirements. The current implementation is just temporary scaffolding that should be entirely removed and replaced.

## Final Reminder: COMPLETE REPLACEMENT REQUIRED
**⚠️ IMPORTANT**: Do not preserve any of the existing boilerplate UI, components, or content. The user expects a completely fresh application that implements their requirements from scratch. Any remnants of the original boilerplate (like setup checklists, welcome screens, demo content, or placeholder navigation) indicate incomplete implementation.

**Success Criteria**: The final application should look and function as if it was built from scratch for the specific use case, with no evidence of the original boilerplate template.

## Post-Implementation Documentation
After completing the implementation, you MUST document any new features or significant changes in the `/docs/features/` directory:

1. **Create Feature Documentation**: For each major feature implemented, create a markdown file in `/docs/features/` that explains:
   - What the feature does
   - How it works
   - Key components and files involved
   - Usage examples
   - Any configuration or setup required

2. **Update Existing Documentation**: If you modify existing functionality, update the relevant documentation files to reflect the changes.

3. **Document Design Decisions**: Include any important architectural or design decisions made during implementation.

This documentation helps maintain the project and assists future developers working with the codebase.

Think hard about the solution and implementing the user's requirements.