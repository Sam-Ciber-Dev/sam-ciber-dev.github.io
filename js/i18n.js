// ============================================================
// Internationalization (i18n) Module
// ============================================================
// Manages PT/EN language toggle for the entire portfolio site.
// Stores preference in localStorage. Applies translations to
// all elements with [data-i18n] attributes and updates dynamic
// project content via a custom event.
// ============================================================

import { qs, qsa, on } from './dom-utils.js';

const STORAGE_KEY = 'portfolio-lang';
const SUPPORTED_LANGS = ['pt', 'en'];
const DEFAULT_LANG = 'en';

// Current language state
let currentLang = DEFAULT_LANG;

// ======================== Translations ========================
// Static translations for UI text. Dynamic content (projects)
// is handled via the JSON data which has { pt, en } fields.
const translations = {
  // Navigation
  'nav.home':        { pt: 'Início',       en: 'Home' },
  'nav.about':       { pt: 'Sobre',        en: 'About' },
  'nav.experience':  { pt: 'Experiência',  en: 'Experience' },
  'nav.skills':      { pt: 'Competências', en: 'Skills' },
  'nav.certifications': { pt: 'Certificações', en: 'Certifications' },
  'nav.projects':    { pt: 'Projetos',     en: 'Projects' },
  'nav.contact':     { pt: 'Contacto',     en: 'Contact' },

  // Hero
  'hero.subtitle':      { pt: 'Estudante de Cibersegurança', en: 'Cybersecurity Student' },
  'hero.description':   {
    pt: 'Estudante de cibersegurança, focado em OSINT e CTI e com interesse em SOC, análise de vulnerabilidades e pentest. Desenvolvo ferramentas de segurança e participo em competições CTF nacionais e internacionais.',
    en: 'Cybersecurity student focused on OSINT and CTI, with interest in SOC, vulnerability analysis and pentesting. I develop security tools and take part in national and international CTF competitions.'
  },
  'hero.contact':    { pt: 'Contactar',    en: 'Contact' },
  'hero.cv':         { pt: 'Descarregar CV',  en: 'Download CV' },

  // CV Modal
  'cv.title':        { pt: 'Escolher versão do CV', en: 'Choose CV version' },
  'cv.pt':           { pt: 'Português', en: 'Portuguese' },
  'cv.en':           { pt: 'Inglês', en: 'English' },

  // About
  'about.title':     { pt: 'Sobre Mim',    en: 'About Me' },
  'about.p1': {
    pt: 'Sempre tive uma paixão enorme pela informática. Desde muito jovem tive curiosidade em perceber como as coisas funcionavam por trás dos ecrãs, e isso levou-me a explorar diversas áreas, como a programação, a gestão de sistemas e as redes.',
    en: 'I have always had an enormous passion for technology. From a very young age I was curious to understand how things worked behind the screens, and that led me to explore various areas, such as programming, systems management and networking.'
  },
  'about.p2': {
    pt: 'Foi na cibersegurança que encontrei o meu lugar. Gosto de ajudar os outros, e é isso que mais me motiva: proteger dados, prevenir ataques e contribuir para que toda a gente esteja segura no mundo digital.',
    en: 'It was in cybersecurity that I found my place. I like helping others, and that is what motivates me most: protecting data, preventing attacks and helping to keep everyone safe in the digital world.'
  },
  'about.p3': {
    pt: 'Atualmente, estudo cibersegurança, com interesse especial em OSINT e CTI, mas também em análise de vulnerabilidades, pentest e deteção de ameaças. Procuro a minha primeira oportunidade como profissional de cibersegurança, para continuar a crescer a nível técnico e pessoal.',
    en: 'Currently, I study cybersecurity, with special interest in OSINT and CTI, but also in vulnerability analysis, pentesting and threat detection. I am looking for my first opportunity as a cybersecurity professional, to keep growing both technically and personally.'
  },

  // Experience
  'exp.title':       { pt: 'Experiência Profissional', en: 'Professional Experience' },
  'exp.0.date':    { pt: 'Dez. 2026 - Presente', en: 'Dec. 2026 - Present' },
  'exp.0.title':   { pt: 'Criador Voluntário de Desafios CTF', en: 'Volunteer CTF Challenge Developer' },
  'exp.0.company': { pt: 'F1NDX', en: 'F1NDX' },
  'exp.0.desc': {
    pt: 'Voluntário na equipa de desenvolvimento de desafios da F1NDX, uma plataforma de formação em OSINT e cibersegurança. Crio desafios práticos que ajudam os alunos a treinar competências de investigação em contextos reais.',
    en: 'Volunteer on the challenge development team at F1NDX, an OSINT and cybersecurity education platform. Designing hands-on challenges that help learners practise real-world investigation skills.'
  },
  'exp.1.date':    { pt: 'mar. de 2026 - jul. de 2026 (5 meses)', en: 'Mar 2026 - Jul 2026 (5 months)' },
  'exp.1.title':   { pt: 'Estágio em desenvolvimento de ferramentas, pentest e deteção de ameaças', en: 'Internship in Tool Development, Pentesting & Threat Detection' },
  'exp.1.company': { pt: 'FIN-PRISMA, Papiro, Lda. (Grupo EAD)', en: 'FIN-PRISMA, Papiro, Lda. (EAD Group)' },
  'exp.1.desc': {
    pt: 'Estágio curricular em segurança ofensiva e deteção de ameaças, realizado no âmbito do CTeSP de Cibersegurança do ISTEC Porto. Realização de auditorias de segurança em ambientes reais de produção e desenvolvimento, seguindo as metodologias OWASP WSTG e PTES, com identificação e documentação de múltiplas vulnerabilidades classificadas por severidade CVSS e mapeadas para o OWASP Top 10. Desenvolvimento de duas ferramentas independentes: o Ph0enix, um framework modular de pentest automatizado com mais de 30 módulos de teste, e o NexusGuard Scanner, uma ferramenta de deteção de pacotes NPM e NuGet potencialmente comprometidos. Conceção e implementação de um ecossistema de honeypots (SSH, Telnet, serviços web e bases de dados falsos e um NAS simulado) com um pipeline de recolha, processamento e indexação de logs, dashboards visuais e alertas em tempo real por email. Todas as atividades foram realizadas com autorização e seguindo princípios de responsible disclosure.',
    en: 'Curricular internship in offensive security and threat detection, carried out as part of the CTeSP in Cybersecurity at ISTEC Porto. Conducted security audits on real production and development environments following OWASP WSTG and PTES methodologies, identifying and documenting multiple vulnerabilities classified by CVSS severity and mapped to the OWASP Top 10. Developed two independent tools: Ph0enix, a modular automated pentesting framework with over 30 test modules, and NexusGuard Scanner, a tool for detecting potentially compromised NPM and NuGet packages. Designed and implemented a honeypot ecosystem (fake SSH, Telnet, web services and databases, and a simulated NAS) with a log collection, processing and indexing pipeline, visual dashboards and real-time email alerts. All activities were performed with authorization and following responsible disclosure principles.'
},
  'exp.2.date':      { pt: 'abr. de 2024 - jul. de 2024 (4 meses)', en: 'Apr 2024 - Jul 2024 (4 months)' },
  'exp.2.title':     { pt: 'Estágio em desenvolvimento de software e base de dados', en: 'Software Development & Database Internship' },
  'exp.2.company': { pt: 'Mindforge Tech Solutions, Lda', en: 'Mindforge Tech Solutions, Lda' },
  'exp.2.desc': {
    pt: 'Desenvolvimento de uma plataforma web para gestão hospitalar, focando na criação e estruturação de bases de dados para armazenamento de informação clínica. Esta experiência proporcionou uma compreensão valiosa sobre a sensibilidade dos dados de saúde e a importância da sua proteção, despertando o interesse pelas questões de privacidade e segurança de dados. O contacto com sistemas que lidam com informação crítica reforçou a necessidade de implementar medidas de proteção adequadas, conhecimento fundamental para a área de cibersegurança. Estágio realizado no âmbito da formação na Escola Profissional de Valongo.',
    en: 'Development of a web platform for hospital management, focusing on creating and structuring databases for clinical information storage. This experience provided valuable understanding of health data sensitivity and the importance of its protection, sparking interest in data privacy and security. Working with systems handling critical information reinforced the need to implement adequate protection measures — fundamental knowledge for the cybersecurity field. Internship completed as part of training at Escola Profissional de Valongo.'
  },
  'exp.3.date':      { pt: 'jul. de 2023 (1 mês)', en: 'Jul 2023 (1 month)' },
  'exp.3.title':     { pt: 'Estágio em desenvolvimento de software', en: 'Software Development Internship' },
  'exp.3.company': { pt: 'Mobnor', en: 'Mobnor' },
  'exp.3.desc': {
    pt: 'Primeiro contacto com o ambiente profissional de desenvolvimento web, responsável pela criação de um website corporativo para a empresa. Durante este estágio, implementei medidas básicas de segurança web, incluindo validação de inputs, proteção CSRF, e otimização SEO (Search Engine Optimization). Esta experiência inicial despertou o meu interesse pela importância da segurança no desenvolvimento web e estabeleceu as bases para o meu percurso na área de cibersegurança. Estágio realizado no âmbito da formação na Escola Profissional de Valongo.',
    en: 'First contact with a professional web development environment, responsible for creating a corporate website. During this internship, I implemented basic web security measures, including input validation, CSRF protection, and SEO optimization. This initial experience sparked my interest in the importance of security in web development and established the foundations for my path in cybersecurity. Internship completed as part of training at Escola Profissional de Valongo.'
  },

  // Education
  'edu.title':       { pt: 'Formação Académica', en: 'Education' },
  'edu.0.date':      { pt: '2026 - Atualidade', en: '2026 - Present' },
  'edu.0.title':     { pt: 'Licenciatura em Engenharia Informática', en: 'Bachelor\'s Degree in Computer Engineering' },
  'edu.0.company':   { pt: 'Instituto Superior de Tecnologias Avançadas do Porto', en: 'Instituto Superior de Tecnologias Avançadas do Porto' },
  'edu.0.desc': {
    pt: 'Licenciatura em Engenharia Informática, em curso, com o objetivo de expandir os conhecimentos no ramo da tecnologia. Compreender melhor como os sistemas, as redes, o software e as infraestruturas são concebidos e funcionam permite saber onde e como aplicar a cibersegurança em cada situação, adaptando a proteção às necessidades de cada contexto. Esta formação está a complementar a especialização em cibersegurança e a proporcionar uma visão mais ampla e integrada da tecnologia.',
    en: 'Bachelor\'s degree in Computer Engineering, currently in progress, aimed at broadening knowledge across the technology field. A deeper understanding of how systems, networks, software and infrastructure are designed and work makes it possible to know where and how to apply cybersecurity in each situation, adapting protection to the needs of every context. This degree is complementing the cybersecurity specialization and providing a broader, more integrated view of technology.'
  },
  'edu.1.date':      { pt: '2024 - 2026', en: '2024 - 2026' },
  'edu.1.title':     { pt: 'CTeSP de Cibersegurança', en: 'CTeSP in Cybersecurity' },
  'edu.1.company':   { pt: 'Instituto Superior de Tecnologias Avançadas do Porto', en: 'Instituto Superior de Tecnologias Avançadas do Porto' },
  'edu.1.desc': {
    pt: 'Curso Técnico Superior Profissional especializado em cibersegurança, abordando os fundamentos teóricos e práticos da proteção de sistemas informáticos. O programa inclui módulos de segurança de redes, análise de vulnerabilidades, gestão de incidentes de segurança, criptografia aplicada e conformidade com regulamentações. Esta formação desenvolveu competências específicas e atualizadas para enfrentar os desafios modernos da cibersegurança empresarial.',
    en: 'Professional Higher Technical Course specialized in cybersecurity, covering theoretical and practical fundamentals of computer systems protection. The program includes modules on network security, vulnerability analysis, security incident management, applied cryptography and compliance with regulations. This training developed specific, up-to-date skills to face modern enterprise cybersecurity challenges.'
  },
  'edu.2.date':      { pt: '2021 - 2024', en: '2021 - 2024' },
  'edu.2.title':     { pt: 'Curso Profissional de Técnico de Gestão e Programação de Sistemas Informáticos', en: 'Professional Course in IT Systems Management & Programming' },
  'edu.2.company':   { pt: 'Escola Profissional de Valongo', en: 'Escola Profissional de Valongo' },
  'edu.2.desc': {
    pt: 'Formação técnica profissional focada na programação e gestão de sistemas informáticos. Este curso foi fundamental para estabelecer uma base sólida em desenvolvimento de software, administração de sistemas e gestão de infraestruturas tecnológicas. O conhecimento adquirido sobre arquiteturas de sistemas, redes e programação revelou-se essencial para compreender as vulnerabilidades e vetores de ataque que são explorados em cibersegurança, proporcionando uma perspetiva técnica valiosa sobre como os sistemas podem ser protegidos desde a sua conceção.',
    en: 'Professional technical training focused on programming and IT systems management. This course was fundamental in establishing a solid foundation in software development, systems administration and technological infrastructure management. The knowledge acquired about system architectures, networks and programming proved essential for understanding the vulnerabilities and attack vectors exploited in cybersecurity, providing a valuable technical perspective on how systems can be protected from their conception.'
  },

  // Events (section formerly titled "Academic Projects")
  'acad.title':      { pt: 'Eventos', en: 'Events' },
  'acad.0.date':     { pt: 'Outubro 2026', en: 'October 2026' },
  'acad.0.title':    { pt: 'Criador Voluntário de Desafios CTF', en: 'Volunteer CTF Challenge Developer' },
  'acad.0.company':  { pt: 'Instituto Superior de Tecnologias Avançadas do Porto', en: 'Instituto Superior de Tecnologias Avançadas do Porto' },
  'acad.0.desc': {
    pt: 'Integrei a equipa organizadora da 1.ª edição do CTF ISTEC Porto, uma competição de cibersegurança em formato Jeopardy, composta por um bootcamp de preparação, realizado a 22 de outubro, e pela competição, que decorreu dia 29 de outubro. Criei exercícios para o bootcamp e desafios para o CTF, que decorreu numa plataforma CTFd auto-hospedada. No dia da competição, 22 equipas de 2 a 4 elementos resolveram 43 desafios, num total de 8100 pontos. Foram premiadas as três primeiras equipas, além de um prémio "Rookie" para a melhor equipa de primeiro ano ou de cursos fora da área das TI. Como membro da organização, recebi um troféu e um certificado. Esta experiência desenvolveu competências de organização de eventos, planeamento, gestão de plataformas CTF e criação de desafios de cibersegurança.',
    en: 'I was part of the organizing team of the 1st edition of the ISTEC Porto CTF, a Jeopardy-style cybersecurity competition made up of a preparation bootcamp, held on 22 October, and the competition itself, which took place on 29 October. I created exercises for the bootcamp and challenges for the CTF, which ran on a self-hosted CTFd platform. On competition day, 22 teams of 2 to 4 members solved 43 challenges, for a total of 8100 points. The top three teams were awarded, along with a "Rookie" prize for the best first-year team or team from courses outside the IT field. As a member of the organizing team, I received a trophy and a certificate. This experience developed skills in event organization, planning, CTF platform management and cybersecurity challenge design.'
  },
  'acad.1.date':     { pt: 'Julho 2026', en: 'July 2026' },
  'acad.1.title':    { pt: 'Bootcamp de Seleção Final do CSCPT 2026', en: 'CSCPT 2026 Final Selection Bootcamp' },
  'acad.1.company':  { pt: 'Cybersecurity Challenge PT - Centro Nacional de Cibersegurança (CNCS)', en: 'Cybersecurity Challenge PT - Centro Nacional de Cibersegurança (CNCS)' },
  'acad.1.desc': {
    pt: 'Participei na fase final de seleção nacional do Cybersecurity Challenge PT (CSCPT) 2026, um programa nacional de identificação e desenvolvimento de talento em cibersegurança, promovido pelo Centro Nacional de Cibersegurança (CNCS), que tem como objetivo selecionar e preparar representantes nacionais para competições internacionais da área. O bootcamp decorreu de 17 a 20 de julho de 2026, em Rio Maior, e reuniu 30 participantes selecionados a nível nacional, após o 1.º lugar na fase de formação online (236 participantes) e o 13.º lugar na CTF de seleção. No primeiro dia participámos na plataforma internacional OMNI CTF, onde obtive a melhor classificação portuguesa entre 786 concorrentes de todo o mundo, com destaque em OSINT (203.º lugar global, 186.º na divisão e 5 flags capturadas). No segundo dia fiquei em 5.º lugar na CTF interna do bootcamp, nas categorias de Forense e Reverse Engineering.',
    en: 'I took part in the final national selection phase of the Cybersecurity Challenge PT (CSCPT) 2026, a national program for identifying and developing cybersecurity talent, promoted by the Portuguese National Cybersecurity Centre (CNCS), which aims to select and prepare national representatives for international competitions in the field. The bootcamp took place from 17 to 20 July 2026, in Rio Maior, and brought together 30 participants selected nationally, after 1st place in the online training phase (236 participants) and 13th place in the selection CTF. On the first day we took part in the international OMNI CTF platform, where I achieved the best Portuguese ranking among 786 competitors from around the world, standing out in OSINT (203rd globally, 186th in the division and 5 flags captured). On the second day I finished 5th in the bootcamp\'s internal CTF,     in the Forensics and Reverse Engineering categories.'
      },
  'acad.2.date':     { pt: 'Julho 2025', en: 'July 2025' },
  'acad.2.title':    { pt: 'Participação na Joteca', en: 'Joteca Participation' },
  'acad.2.company':  { pt: 'Instituto Superior de Tecnologias Avançadas do Porto', en: 'Instituto Superior de Tecnologias Avançadas do Porto' },
  'acad.2.desc': {
    pt: 'A Joteca foi uma organização académica do ISTEC no Porto, onde apresentei o projeto EyeWeb para representantes de empresas e outras instituições de ensino superior. Esta experiência desenvolveu competências de comunicação, trabalho em equipa, e exposição técnica em ambiente profissional, além de fortalecer o interesse pela privacidade e proteção de dados.',
    en: 'Joteca was an academic organization at ISTEC Porto, where I presented the EyeWeb project to representatives of companies and other higher education institutions. This experience developed communication skills, teamwork, and technical presentation in a professional environment, while strengthening interest in privacy and data protection.'
  },

  // Skills section
  'skills.title':    { pt: 'Competências Técnicas', en: 'Technical Skills' },
  'skills.areas':    { pt: 'Áreas de Atuação', en: 'Focus Areas' },
  'skills.langs':    { pt: 'Linguagens de Programação e Scripting', en: 'Programming & Scripting Languages' },
  'skills.db':       { pt: 'Bases de Dados', en: 'Databases' },
  'skills.dataformats': { pt: 'Linguagens e Formatos de Dados', en: 'Data Languages & Formats' },
  'skills.pentest':  { pt: 'Ferramentas de Pentest', en: 'Pentest Tools' },
  'skills.forensics':{ pt: 'Ferramentas de Forense Digital', en: 'Digital Forensics Tools' },
  'skills.os':       { pt: 'Sistemas Operativos', en: 'Operating Systems' },
  'skills.env':      { pt: 'Ambientes de Desenvolvimento e Testes', en: 'Development & Testing Environments' },
  'skills.tools':    { pt: 'Ferramentas de Produtividade', en: 'Productivity Tools' },

  // Certifications
  'certs.title': { pt: 'Certificações e Qualificações', en: 'Certifications & Qualifications' },
  'certs.academic': { pt: 'Certificações Académicas', en: 'Academic Certifications' },
  'certs.professional': { pt: 'Certificações Profissionais', en: 'Professional Certifications' },
  'certs.badges': { pt: 'Badges', en: 'Badges' },
  'certs.recognition': { pt: 'Certificações de Mérito', en: 'Merit Certifications' },
  'certs.participation': { pt: 'Certificações de Participação', en: 'Participation Certifications' },
  'certs.organization': { pt: 'Certificações de Organização', en: 'Organization Certifications' },

  // Certifications - academic
  'certs.acad1.name': { pt: 'CTeSP de Cibersegurança', en: 'CTeSP in Cybersecurity' },
  'certs.acad1.status': { pt: 'Instituto Superior de Tecnologias Avançadas do Porto', en: 'Instituto Superior de Tecnologias Avançadas do Porto' },
  'certs.acad2.name': { pt: 'Curso Profissional de Técnico de Gestão e Programação de Sistemas Informáticos', en: 'Professional Course in IT Systems Management & Programming' },
  'certs.acad2.status': { pt: 'Escola Profissional de Valongo', en: 'Escola Profissional de Valongo' },

  // Certifications - professional (area labels + one name/status pair per certificate)
  'certs.area.privacy': { pt: 'Privacidade', en: 'Privacy' },
  'certs.prof1.name': { pt: 'Inteligência de Ameaças Cibernéticas 101', en: 'Cyber Threat Intelligence 101' },
  'certs.prof1.status': { pt: 'arcX', en: 'arcX' },
  'certs.prof2.name': { pt: 'OSINT Nível 1 • Fundamentos', en: 'OSINT Level 1 • Foundations' },
  'certs.prof2.status': { pt: 'F1NDX', en: 'F1NDX' },
  'certs.prof3.name': { pt: 'OSINT Nível 2 • Investigações', en: 'OSINT Level 2 • Investigations' },
  'certs.prof3.status': { pt: 'F1NDX', en: 'F1NDX' },
  'certs.prof4.name': { pt: 'OSINT Nível 3 • Técnicas Avançadas', en: 'OSINT Level 3 • Advanced Techniques' },
  'certs.prof4.status': { pt: 'F1NDX', en: 'F1NDX' },
  'certs.prof5.name': { pt: 'Fundamentos de Privacidade Digital', en: 'Digital Privacy Fundamentals' },
  'certs.prof5.status': { pt: 'F1NDX', en: 'F1NDX' },
  'certs.prof6.name': { pt: 'Investigações de Burlas com Criptomoedas: Seguindo o Rasto do Dinheiro', en: 'Crypto Scam Investigations: Tracing the Money Trail' },
  'certs.prof6.status': { pt: 'F1NDX', en: 'F1NDX' },

  // Badges
  'certs.badge1.name': { pt: 'OSINT Educational Series', en: 'OSINT Educational Series' },
  'certs.badge1.status': { pt: 'Trace Labs', en: 'Trace Labs' },

  // Certifications - recognition
  'certs.recog1.name': { pt: 'Reconhecimento por Divulgação Responsável de Vulnerabilidades', en: 'Recognition for Responsible Vulnerability Disclosure' },
  'certs.recog1.status': { pt: 'Instituto Superior de Tecnologias Avançadas do Porto', en: 'Instituto Superior de Tecnologias Avançadas do Porto' },

  // Certifications - participation
  'certs.part2.name':   { pt: 'Participação no OmniCTF 2026 Qualifiers', en: 'OmniCTF 2026 Qualifiers Participation' },
  'certs.part2.status': { pt: 'OmniCTF - CSCPT 2026', en: 'OmniCTF - CSCPT 2026' },
  'certs.part1.name': { pt: 'Participação na Joteca', en: 'Joteca Participation' },
  'certs.part1.status': { pt: 'Projeto EyeWeb - ISTEC Porto', en: 'EyeWeb Project - ISTEC Porto' },

  // Certifications - organization
  'certs.org1.name': { pt: 'Organização do 1.º CTF ISTEC Porto', en: '1st ISTEC Porto CTF Organization' },
  'certs.org1.status': { pt: 'Instituto Superior de Tecnologias Avançadas do Porto', en: 'Instituto Superior de Tecnologias Avançadas do Porto' },

  // Projects section
  'projects.title':       { pt: 'Projetos', en: 'Projects' },
  'projects.offensive':   { pt: 'Segurança Ofensiva', en: 'Offensive Security' },
  'projects.defensive':   { pt: 'Segurança Defensiva', en: 'Defensive Security' },
  'projects.reports':     { pt: 'Relatórios de Segurança', en: 'Security Reports' },
  'projects.ai':          { pt: 'Inteligência Artificial', en: 'Artificial Intelligence' },
  'projects.networking':  { pt: 'Projetos de Redes', en: 'Networking Projects' },
  'projects.software':    { pt: 'Desenvolvimento de Software', en: 'Software Development' },
  'projects.web':         { pt: 'Desenvolvimento Web', en: 'Web Development' },
  'projects.hardware':    { pt: 'Projetos de Hardware', en: 'Hardware Projects' },
  'projects.empty.title': { pt: 'Sem conteúdo disponível', en: 'No content available' },
  'projects.empty.desc':  { pt: 'Este espaço está reservado para futuros projetos que serão adicionados futuramente, para demonstrar competências e conhecimentos adquiridos.', en: 'This space is reserved for future projects that will be added to showcase acquired skills and knowledge.' },
  'projects.empty.tag':   { pt: 'Em breve', en: 'Coming soon' },
  'projects.empty.wait':  { pt: 'Aguarde', en: 'Stay tuned' },
  'projects.report':      { pt: 'Relatório do Projeto', en: 'Project Report' },

  // Contact
  'contact.title':   { pt: 'Contacto', en: 'Contact' },
  'contact.name':    { pt: 'O seu nome', en: 'Name' },
  'contact.email':   { pt: 'O seu email', en: 'Your Email' },
  'contact.subject': { pt: 'Assunto', en: 'Subject' },
  'contact.message': { pt: 'Mensagem', en: 'Message' },
  'contact.send':    { pt: 'Enviar Mensagem', en: 'Send Message' },
  'contact.select':  { pt: 'Selecione um assunto', en: 'Select a subject' },
  'contact.opt1':    { pt: 'Interesse em Colaboração', en: 'Collaboration Interest' },
  'contact.opt2':    { pt: 'Oportunidade de Emprego', en: 'Job Opportunity' },
  'contact.opt3':    { pt: 'Realização de um projeto', en: 'Project Request' },
  'contact.opt4':    { pt: 'Consultoria em Segurança', en: 'Security Consulting' },
  'contact.opt5':    { pt: 'Parceria Empresarial', en: 'Business Partnership' },
  'contact.opt6':    { pt: 'Pergunta Técnica', en: 'Technical Question' },
  'contact.opt7':    { pt: 'Feedback sobre Portfólio', en: 'Portfolio Feedback' },
  'contact.opt8':    { pt: 'Outro Assunto', en: 'Other Subject' },
  'contact.phone':   { pt: 'Disponível a pedido', en: 'Available on request' },
  'contact.phone.title': { pt: 'Telefone', en: 'Phone' },

  // Popup messages
  'popup.phone':     { pt: 'Para obter o contacto telefónico, envie-me um email ou uma mensagem no LinkedIn.', en: 'To get my phone contact, send me an email or a message on LinkedIn.' },
  'popup.ctespcourse': { pt: 'O certificado do CTeSP ainda não está disponível.', en: 'The CTeSP certificate is not yet available.' },

  // Footer
  'footer.rights':   { pt: 'Todos os direitos reservados.', en: 'All rights reserved.' },
};

// ======================== Core Functions ========================

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  if (!SUPPORTED_LANGS.includes(lang)) return;
  currentLang = lang;
  localStorage.setItem(STORAGE_KEY, lang);
  document.documentElement.lang = lang === 'pt' ? 'pt-PT' : 'en';
  applyTranslations();
  // Dispatch event so other modules (projects) can react
  window.dispatchEvent(new CustomEvent('lang-change', { detail: { lang } }));
}

export function t(key) {
  const entry = translations[key];
  if (!entry) return key;
  return entry[currentLang] || entry[DEFAULT_LANG] || key;
}

/**
 * Resolve an i18n value from project data.
 * Accepts either { pt: "...", en: "..." } or a plain string.
 */
export function resolveI18n(value) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value[currentLang] || value[DEFAULT_LANG] || '';
}

function applyTranslations() {
  qsa('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const text = t(key);
    // For inputs/options, set textContent; for others, innerHTML (to support icons)
    if (el.tagName === 'OPTION') {
      el.textContent = text;
    } else if (el.hasAttribute('data-i18n-html')) {
      el.innerHTML = text;
    } else {
      // Preserve child elements (icons) — only update text nodes
      const icon = el.querySelector('i, svg');
      if (icon) {
        // Rebuild: icon + space + text
        el.textContent = '';
        el.appendChild(icon);
        el.appendChild(document.createTextNode(' ' + text));
      } else {
        el.textContent = text;
      }
    }
  });

  // Update placeholder attributes
  qsa('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    el.placeholder = t(key);
  });
}

// ======================== Init ========================

export function initI18n() {
  // Load saved preference or detect browser language
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved && SUPPORTED_LANGS.includes(saved)) {
    currentLang = saved;
  } else {
    const browserLang = (navigator.language || '').slice(0, 2).toLowerCase();
    currentLang = browserLang === 'pt' ? 'pt' : 'en';
  }

  // Set initial lang attribute
  document.documentElement.lang = currentLang === 'pt' ? 'pt-PT' : 'en';

  // Bind language toggle button
  const toggleBtn = qs('#lang-toggle');
  if (toggleBtn) {
    // Show the OTHER language as the toggle label
    updateToggleButton(toggleBtn);
    on(toggleBtn, 'click', () => {
      // Block language switch during typing animation + cooldown
      try {
        const { isLangLocked } = window.__langLock || {};
        if (isLangLocked && isLangLocked()) return;
      } catch(_) {}
      setLang(currentLang === 'pt' ? 'en' : 'pt');
      updateToggleButton(toggleBtn);
    });
  }

  // Apply initial translations
  applyTranslations();
}

function updateToggleButton(btn) {
  // Show the label of the language you can switch TO
  const targetLang = currentLang === 'pt' ? 'en' : 'pt';
  const label = targetLang === 'en' ? 'EN' : 'PT';
  btn.textContent = label;
  btn.setAttribute('aria-label', targetLang === 'en' ? 'Switch to English' : 'Mudar para Português');
}
