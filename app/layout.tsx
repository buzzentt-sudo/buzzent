import type {Metadata} from 'next';import './globals.css'
export const metadata:Metadata={title:'Buzzent — Páginas web profesionales en Argentina',description:'Diseñamos y desarrollamos páginas web profesionales para negocios y empresas en Argentina. Tu web lista en 7 días.',openGraph:{title:'Buzzent — Soluciones digitales que impulsan tu negocio',description:'Páginas web profesionales en Argentina.',images:['/og-image.svg']}}
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="es"><body>{children}</body></html>}
