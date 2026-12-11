/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        brand: {
          bg: '#F9FAFB',          // Light Cream / Gray-50 background
          card: '#FFFFFF',        // Pure white for cards
          green: '#1B4D3E',       // Deep Forest Green
          red: '#E11D48',         // Vibrant Crimson Red
          gold: '#FFB300',        // Warm Amber Accent
          text: '#1F2937',        // Gray-800 for main text
          muted: '#6B7280',       // Gray-500 for muted text
        },
        // customer home (dark, menu-card look)
        ink: { DEFAULT: '#0B0B0B', 2: '#121212', 3: '#1A1A1A' },
        flame: '#FF7A1A',
      },
      fontFamily: {
        poppins: ['Poppins', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
        display: ['"Bebas Neue"', 'Impact', 'sans-serif'],
        script: ['"Kaushan Script"', 'cursive'],
      },
      boxShadow: {
        soft: '0 8px 25px rgba(0,0,0,0.08)',
      },
      keyframes: {
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        'marquee-rev': { from: { transform: 'translateX(-50%)' }, to: { transform: 'translateX(0)' } },
      },
      animation: {
        marquee: 'marquee 40s linear infinite',
        'marquee-rev': 'marquee-rev 45s linear infinite',
      },
      borderRadius: {
        btn: '14px',
        card: '20px',
        input: '12px',
        img: '18px',
      }
    },
  },
  plugins: [],
}

