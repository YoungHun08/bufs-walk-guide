/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#f3eee4',   // 紙の地
        paper2: '#ebe4d6',  // 少し濃い紙
        ink: '#1b1a17',     // 墨
        muted: '#6b665c',   // 補足の文字
        rule: '#d9d0bf',    // 細い罫線
        blue: { DEFAULT: '#1f4fd6', dark: '#163ba6', soft: '#e3eaff' } // 唯一のアクセント
      },
      fontFamily: {
        mincho: ['"Shippori Mincho B1"', 'serif'],
        jp: ['"Zen Kaku Gothic New"', '"Noto Sans JP"', 'sans-serif'],
        kr: ['"Noto Sans KR"', 'sans-serif']
      },
      boxShadow: { paper: '0 1px 0 rgba(27,26,23,.04), 0 24px 48px -16px rgba(27,26,23,.25)' }
    }
  },
  plugins: []
};
