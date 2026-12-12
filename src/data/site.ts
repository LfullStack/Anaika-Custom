import type { StoreSettings } from '../types'

export const brand = {
  name: 'ANAIKA',
  slogan: 'CUSTOM DESIGN',
  tagline: 'Tu suéter. Tu historia.',
  description:
    'Ropa personalizada hecha para contar algo. Diseña tu suéter con imágenes, textos y una paleta que se sienta tuya.',
}

export const defaultSettings: StoreSettings = {
  whatsapp: '573332734506',
  email: 'anaisgraterol2006@gmail.com',
  instagram: 'https://www.instagram.com/anaika1.0/',
  tiktok: 'https://www.tiktok.com/@anaika.1',
  city: 'Cartagena (Bolívar), Colombia',
  address: 'Cartagena (Bolívar), Colombia',
  shippingCost: 15000,
  freeShippingThreshold: 300000,
  announcement: 'Personalización incluida · Envío gratis desde $300.000',
}

export const navLinks = [
  { label: 'Inicio', to: '/' },
  { label: 'Tienda', to: '/tienda' },
  { label: 'Personaliza', to: '/personalizar' },
  { label: 'Nosotros', to: '/nosotros' },
  { label: 'Preguntas', to: '/preguntas-frecuentes' },
]

export const categories = ['Suéteres', 'Hoodies', 'Edición limitada']

export const steps = [
  {
    number: '01',
    title: 'Elige tu prenda',
    text: 'Selecciona el modelo, el color y la talla que mejor te sienta. Todos nuestros básicos están pensados para recibir tu diseño.',
  },
  {
    number: '02',
    title: 'Hazlo tuyo',
    text: 'Sube una imagen, agrega texto, juega con tipografías y acomoda cada detalle dentro del área de impresión.',
  },
  {
    number: '03',
    title: 'Recíbelo hecho',
    text: 'Guardamos tu diseño, confirmamos el pedido contigo y lo producimos pieza por pieza en nuestro atelier.',
  },
]

export const values = [
  {
    title: 'Piezas con intención',
    text: 'No producimos de más. Cada prenda se personaliza después de tu pedido, con atención al detalle y sin prisa.',
  },
  {
    title: 'Diseño sin reglas',
    text: 'Una foto, una frase, un dibujo hecho a mano. El punto de partida es tuyo; nosotros ponemos el lienzo.',
  },
  {
    title: 'Hecho para durar',
    text: 'Elegimos tejidos suaves y resistentes, y cuidamos cada acabado para que la prenda acompañe muchas historias.',
  },
]

export const testimonials = [
  {
    quote:
      'Pensé que iba a ser difícil diseñar, pero en cinco minutos ya tenía mi suéter con una foto de mi abuela. Llegó hermoso y la calidad se siente.',
    name: 'Mariana R.',
    detail: 'Suéter Aura · Marfil',
  },
  {
    quote:
      'Me encanta que pueda ver el diseño antes de pedirlo. Elegí el hoodie negro con una frase para mi mejor amiga y fue el regalo perfecto.',
    name: 'Valentina G.',
    detail: 'Hoodie Nocturne · Negro',
  },
  {
    quote:
      'El equipo me escribió para confirmar cada detalle. Se nota que les importa que la prenda quede como la imaginaste.',
    name: 'Sofía C.',
    detail: 'Suéter Bloom · Rosa empolvado',
  },
]

export const faqs = [
  {
    question: '¿Cómo funciona la personalización?',
    answer:
      'Entra al editor, elige un suéter o hoodie y selecciona talla y color. Allí puedes subir imágenes, agregar textos, cambiar tipografías y acomodar cada elemento dentro del área de impresión. Guarda el diseño y agrégalo al carrito.',
  },
  {
    question: '¿Puedo subir una foto desde mi celular?',
    answer:
      'Sí. Aceptamos archivos JPG, PNG y WEBP de hasta 8 MB. Te recomendamos usar imágenes nítidas y con buena resolución para que el resultado impreso se vea mejor.',
  },
  {
    question: '¿La personalización tiene un costo adicional?',
    answer:
      'No. El precio publicado incluye la personalización estándar en el área delimitada. Si necesitas una técnica especial o un diseño que cubra más superficie, escríbenos y lo revisamos juntos.',
  },
  {
    question: '¿Cómo elijo mi talla?',
    answer:
      'Cada producto tiene una guía de calce en su página. Nuestros suéteres y hoodies son de calce relaxed u oversized; si prefieres un ajuste más cercano, elige una talla menos. Si tienes dudas, escríbenos por WhatsApp con tu estatura y medidas.',
  },
  {
    question: '¿Cuánto tarda mi pedido?',
    answer:
      'Los pedidos personalizados se producen después de la confirmación. El tiempo estimado es de 5 a 8 días hábiles para producción y luego el tiempo de transporte de la transportadora. Te compartimos el número de guía cuando esté despachado.',
  },
  {
    question: '¿Puedo cambiar o devolver mi prenda?',
    answer:
      'Las prendas personalizadas no tienen cambio por diseño, ya que se producen solo para ti. Si el producto llega con un defecto de fabricación o no corresponde a lo aprobado, escríbenos dentro de los 5 días siguientes a la entrega y lo solucionamos.',
  },
  {
    question: '¿Cómo puedo pagar?',
    answer:
      'Por ahora coordinamos el pago por WhatsApp: transferencia bancaria, Nequi o pago contra entrega según tu ciudad. También estamos preparando una pasarela de pago en línea.',
  },
  {
    question: '¿Hacen envíos a todo el país?',
    answer:
      'Sí, enviamos a toda Colombia por transportadora. El costo depende de tu ciudad y se calcula en el checkout. En compras superiores a $300.000 el envío es gratis.',
  },
]

export const careNotes = [
  'Lava la prenda a mano o en ciclo delicado con agua fría.',
  'No uses blanqueador ni suavizante sobre la zona personalizada.',
  'Seca en horizontal y a la sombra para conservar la forma.',
  'Plancha del revés a baja temperatura, evitando el diseño.',
]
