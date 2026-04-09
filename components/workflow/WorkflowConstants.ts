
// Defines the grid visual properties
export const GRID_SIZE = 20;

// Helper for visual consistency in Node Headers based on category
// Note: The category string here matches the 'category' field in the DB definition
export const CategoryColors: Record<string, string> = {
    'Fuentes de Datos': 'from-emerald-500 to-emerald-700',
    'Procesamiento': 'from-blue-500 to-indigo-700',
    'Generación IA': 'from-purple-500 to-pink-700',
    'Exportación': 'from-orange-500 to-red-700',
    'General': 'from-slate-500 to-slate-700'
};
