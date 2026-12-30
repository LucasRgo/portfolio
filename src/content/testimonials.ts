import type { Testimonial } from './types'

/** Transcritas dos prints em public/img/testimonials (a imagem original abre no lightbox). */
export const testimonials: Testimonial[] = [
  {
    id: 'nerdofertas',
    author: 'Nerd Ofertas',
    avatar: '/img/clients/nerdofertas.webp',
    project: { pt: 'App com execução em segundo plano', en: 'App with background execution' },
    quote: {
      pt: 'Conseguiu resolver um desafio técnico importante de execução em segundo plano, algo que o freelancer anterior que fez o app já estava há tempos tentando resolver sem sucesso. Sem dúvidas, é um dos melhores freelancers com quem já trabalhei. Nota 10!',
      en: 'He solved a key technical challenge with background execution, something the previous freelancer who built the app had been trying to fix for a long time without success. Without a doubt one of the best freelancers I have worked with. 10 out of 10!',
    },
    rating: 5,
    image: { src: '/img/testimonials/1.webp', width: 430, height: 370 },
  },
  {
    id: 'cleverson',
    author: 'Cleverson Zortea',
    project: { pt: 'Sistema de gestão hoteleira', en: 'Hotel management system' },
    quote: {
      pt: 'Projeto entregue com qualidade, dentro do prazo e com total profissionalismo. O Lucas mostrou domínio técnico, organização, boa comunicação e resolveu todas as demandas com eficiência.',
      en: 'Delivered with quality, on time and with complete professionalism. Lucas showed technical mastery, organization and good communication, and handled every request efficiently.',
    },
    rating: 5,
    image: { src: '/img/testimonials/5.webp', width: 474, height: 377 },
  },
  {
    id: 'pedroduraes',
    author: 'Pedro Duraes',
    project: { pt: 'Landing page de recrutamento com Calendly', en: 'Recruiting landing page with Calendly' },
    quote: {
      pt: 'Mostrou-se sempre disponível, rápido na comunicação e muito competente tecnicamente. Desenvolveu a nossa landing page de forma moderna, funcional e totalmente alinhada com o objetivo do projeto.',
      en: 'Always available, quick to communicate and highly competent technically. He built our landing page in a modern, functional way, fully aligned with the goal of the project.',
    },
    rating: 5,
    image: { src: '/img/testimonials/6.webp', width: 474, height: 410 },
  },
  {
    id: 'renan',
    author: 'Renan de Freitas Mota',
    project: { pt: 'Landing pages e otimização de velocidade', en: 'Landing pages and speed optimization' },
    quote: {
      pt: 'Profissional extremamente competente e criativo! Demonstrou total domínio sobre o assunto: meu site ficou lindo, funcional e com recursos modernos que superaram minhas expectativas.',
      en: 'An extremely competent and creative professional! Complete command of the subject: my site turned out beautiful, functional and with modern features that exceeded my expectations.',
    },
    rating: 5,
    image: { src: '/img/testimonials/3.webp', width: 663, height: 423 },
  },
  {
    id: 'neidiana',
    author: 'Neidiana Carvalho',
    project: { pt: 'Landing page com links para redes', en: 'Landing page with social links' },
    quote: {
      pt: 'Trabalho impecável! Profissional, comunicativo e pontual. O site ficou lindo, rápido e superou minhas expectativas.',
      en: 'Flawless work! Professional, communicative and punctual. The site turned out beautiful and fast, and exceeded my expectations.',
    },
    rating: 5,
    image: { src: '/img/testimonials/2.webp', width: 428, height: 255 },
  },
  {
    id: 'pedroteixeira',
    author: 'Pedro Teixeira',
    slug: 'paraplace',
    project: { pt: 'Marketplace de esporte', en: 'Sports marketplace' },
    rating: 5,
    image: { src: '/img/testimonials/4.webp', width: 428, height: 180 },
  },
]
