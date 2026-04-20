// ─── App-wide constants ──────────────────────────────────────────────────────

export const APP_NAME = 'Wanderlust';

// Trip status options
export const TRIP_STATUS = {
  PLANNING:  'planning',
  UPCOMING:  'upcoming',
  ONGOING:   'ongoing',
  COMPLETED: 'completed',
};

export const TRIP_STATUS_LABELS = {
  planning:  'Planning',
  upcoming:  'Upcoming',
  ongoing:   'Ongoing',
  completed: 'Completed',
};

export const TRIP_STATUS_COLORS = {
  planning:  'badge-amber',
  upcoming:  'badge-teal',
  ongoing:   'badge-violet',
  completed: 'badge-emerald',
};

// Activity categories
export const ACTIVITY_CATEGORIES = [
  { value: 'sightseeing', label: 'Sightseeing', emoji: '🏛️', color: 'teal'   },
  { value: 'food',        label: 'Food & Drink', emoji: '🍽️', color: 'amber'  },
  { value: 'transport',   label: 'Transport',    emoji: '🚗',  color: 'violet' },
  { value: 'hotel',       label: 'Stay / Hotel', emoji: '🏨',  color: 'emerald'},
  { value: 'shopping',    label: 'Shopping',     emoji: '🛍️',  color: 'rose'   },
  { value: 'other',       label: 'Other',        emoji: '📌',  color: 'sky'    },
];

// Expense categories
export const EXPENSE_CATEGORIES = [
  { value: 'transport',      label: 'Transport',      emoji: '🚗',  color: 'violet'  },
  { value: 'food',           label: 'Food & Drink',   emoji: '🍽️',  color: 'amber'   },
  { value: 'accommodation',  label: 'Accommodation',  emoji: '🏨',  color: 'emerald' },
  { value: 'activities',     label: 'Activities',     emoji: '🎫',  color: 'teal'    },
  { value: 'shopping',       label: 'Shopping',       emoji: '🛍️',  color: 'rose'    },
  { value: 'other',          label: 'Other',          emoji: '💸',  color: 'sky'     },
];

// Expense chart colors (for Recharts)
export const EXPENSE_CHART_COLORS = {
  transport:     '#8b5cf6',
  food:          '#f59e0b',
  accommodation: '#10b981',
  activities:    '#14b8a6',
  shopping:      '#f43f5e',
  other:         '#0ea5e9',
};

// Document tags
export const DOCUMENT_TAGS = [
  { value: 'passport',   label: 'Passport',   emoji: '🛂' },
  { value: 'ticket',     label: 'Ticket',      emoji: '🎫' },
  { value: 'booking',    label: 'Booking',     emoji: '📋' },
  { value: 'insurance',  label: 'Insurance',   emoji: '🛡️' },
  { value: 'visa',       label: 'Visa',        emoji: '📜' },
  { value: 'other',      label: 'Other',       emoji: '📄' },
];

// Packing list templates
export const PACKING_TEMPLATES = {
  beach: {
    label: 'Beach Trip 🏖️',
    items: ['Passport / ID','Phone & charger','Sunscreen','Swimwear','Beach towel',
      'Sunglasses','Hat','Flip flops','Snorkeling gear','Camera','Cash','Travel adaptor'],
  },
  winter: {
    label: 'Winter Trip ❄️',
    items: ['Passport / ID','Phone & charger','Warm jacket','Thermal innerwear','Gloves',
      'Woolen hat','Scarf','Boots','Moisturizer / lip balm','Snow goggles','Camera','Cash'],
  },
  business: {
    label: 'Business Trip 💼',
    items: ['Passport / ID','Phone & charger','Laptop & charger','Business cards',
      'Formal clothes','Dress shoes','Notebook','Earphones','Cash / card','Travel adaptor'],
  },
  backpacking: {
    label: 'Backpacking 🎒',
    items: ['Passport / ID','Phone & charger','Lightweight jacket','Quick-dry shirts',
      'Trekking shoes','Water bottle','First aid kit','Power bank','Headlamp',
      'Sleeping bag liner','Cash','Travel insurance docs'],
  },
  city: {
    label: 'City Break 🌆',
    items: ['Passport / ID','Phone & charger','Comfortable shoes','City map / guide',
      'Umbrella','Casual clothes','Day bag / fanny pack','Cash','Earphones','Camera'],
  },
};

// Inspirational travel quotes
export const TRAVEL_QUOTES = [
  { quote: 'Not all those who wander are lost.', author: 'J.R.R. Tolkien' },
  { quote: 'The world is a book, and those who do not travel read only one page.', author: 'Saint Augustine' },
  { quote: 'Travel is the only thing you buy that makes you richer.', author: 'Unknown' },
  { quote: 'Adventure is worthwhile in itself.', author: 'Amelia Earhart' },
  { quote: 'Travel makes one modest. You see what a tiny place you occupy in the world.', author: 'Gustave Flaubert' },
  { quote: 'To travel is to live.', author: 'Hans Christian Andersen' },
  { quote: 'Once a year, go someplace you have never been before.', author: 'Dalai Lama' },
  { quote: 'Life is short and the world is wide.', author: 'Simon Raven' },
  { quote: 'Travel far enough, you meet yourself.', author: 'David Mitchell' },
  { quote: 'The journey of a thousand miles begins with one step.', author: 'Lao Tzu' },
];

// Max file upload size (5 MB)
export const MAX_FILE_SIZE = 5 * 1024 * 1024;

// Accepted document types
export const ACCEPTED_FILE_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];

// Default currency
export const DEFAULT_CURRENCY = 'USD';

// Currencies
export const CURRENCIES = [
  { code: 'USD', symbol: '$',  label: 'US Dollar'     },
  { code: 'EUR', symbol: '€',  label: 'Euro'           },
  { code: 'GBP', symbol: '£',  label: 'British Pound'  },
  { code: 'INR', symbol: '₹',  label: 'Indian Rupee'   },
  { code: 'JPY', symbol: '¥',  label: 'Japanese Yen'   },
  { code: 'AED', symbol: 'د.إ',label: 'UAE Dirham'     },
  { code: 'CAD', symbol: 'C$', label: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', label: 'Australian Dollar'},
];
