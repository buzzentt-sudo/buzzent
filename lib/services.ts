export type Service={id:string;name:string;slug:string;price:number;deposit:number;description:string;features:string[];featured?:boolean}
export const fallbackServices:Service[]=[
{id:'1',name:'Página web profesional',slug:'pagina-web-profesional',price:66000,deposit:16000,description:'Tu presencia digital completa, clara y profesional.',features:['Diseño responsive','Hasta 5 secciones','Botón de WhatsApp','SEO básico','Publicación en dominio'],featured:true},
{id:'2',name:'Landing page',slug:'landing-page',price:48000,deposit:12000,description:'Una página enfocada en convertir visitas en consultas.',features:['Diseño de alta conversión','Secciones estratégicas','WhatsApp y formularios','SEO básico']},
{id:'3',name:'Página para barbería',slug:'pagina-para-barberia',price:55000,deposit:14000,description:'Mostrá servicios, precios, horarios y cómo reservar.',features:['Galería de trabajos','Servicios y precios','Ubicación y contacto','WhatsApp directo']},
{id:'4',name:'Página para empresa',slug:'pagina-para-empresa',price:76000,deposit:19000,description:'Una web corporativa que transmite confianza y profesionalismo.',features:['Hasta 7 secciones','Servicios y equipo','Formulario de contacto','SEO básico','Integración de redes']},
{id:'5',name:'Tienda online',slug:'tienda-online',price:120000,deposit:30000,description:'Vendé online con catálogo, carrito y proceso de compra.',features:['Catálogo de productos','Carrito','Checkout preparado','Panel administrable','Diseño responsive']}
]
export function getService(slug:string){return fallbackServices.find(s=>s.slug===slug)||fallbackServices[0]}
export const money=(n:number)=>new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:0}).format(n)
