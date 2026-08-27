import type { Config } from 'tailwindcss';
const config: Config = { content: ['./app/**/*.{js,ts,jsx,tsx,mdx}','./components/**/*.{js,ts,jsx,tsx,mdx}'], theme:{extend:{colors:{brand:'#1B2A4A',ink:'#16181D',soft:'#F6F7F9'}}}, plugins:[] };
export default config;
