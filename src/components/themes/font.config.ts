import { Inter } from 'next/font/google';

const fontSans = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter'
});

export const fontVariables = fontSans.variable;
