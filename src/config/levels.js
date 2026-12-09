const LEVELS = [
  { 
    id: 1, mode: 'tutorial', timeLimit: 45, minCustomers: 5, // <-- Reducido a 45s
    flavors: ['fresa','mantecado','chocolate'], toppings: [], syrups: [], 
    patience: 20, spawnInterval: 3000, simultaneous: 1 
  },
  { 
    id: 2, mode: 'time', timeLimit: 50, minCustomers: 8,
    flavors: ['fresa','mantecado','chocolate'], toppings: ['chispas_chocolate', 'chispas_colores'], syrups: [], 
    patience: 18, spawnInterval: 3000, simultaneous: 2 
  },
  { 
    id: 3, mode: 'time', timeLimit: 55, minCustomers: 10,
    flavors: ['fresa','mantecado','chocolate'], toppings: ['chispas_chocolate', 'chispas_colores'], 
    syrups: ['sirope_chocolate', 'sirope_fresa'],
    patience: 15, spawnInterval: 2800, simultaneous: 2 
  },
  { 
    id: 4, mode: 'time', timeLimit: 50, minCustomers: 12,
    flavors: ['fresa','mantecado','chocolate'], toppings: ['chispas_chocolate', 'chispas_colores'], 
    syrups: ['sirope_chocolate', 'sirope_fresa', 'sirope_caramelo'],
    patience: 13, spawnInterval: 2500, simultaneous: 3 
  },
  { 
    id: 5, mode: 'time', timeLimit: 45, minCustomers: 14,
    flavors: ['fresa','mantecado','chocolate'], toppings: ['chispas_chocolate', 'chispas_colores'], 
    syrups: ['sirope_chocolate', 'sirope_fresa', 'sirope_caramelo'],
    patience: 10, spawnInterval: 2200, simultaneous: 3 
  },
  { 
    id: 6, mode: 'time', timeLimit: 40, minCustomers: 16,
    flavors: ['fresa','mantecado','chocolate'], toppings: ['chispas_chocolate', 'chispas_colores'], 
    syrups: ['sirope_chocolate', 'sirope_fresa', 'sirope_caramelo'],
    patience: 8, spawnInterval: 1800, simultaneous: 4 
  }
];