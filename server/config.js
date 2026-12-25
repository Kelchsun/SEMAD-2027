export const event = {
 name:'SEMAD 2027', edition:'2027', theme:'Mentes conectadas: a Administração na era da Inteligência Artificial',
 start:'2027-03-15T00:00:00-03:00', end:'2027-03-20T00:00:00-03:00'
};
const days = [
 ['Administração e transformação','A Administração na era da Inteligência Artificial','Da transformação digital à transformação das decisões'],
 ['Pessoas e trabalho','Liderança e competências em organizações orientadas por IA','O futuro do trabalho e o papel do administrador'],
 ['Processos e dados','Automação de processos: da rotina à geração de valor','Dados e inteligência artificial na tomada de decisão'],
 ['Estratégia e mercado','IA, experiência do cliente e novas estratégias de negócio','Inovação e empreendedorismo na economia da inteligência'],
 ['Ética e futuro','Ética, governança e responsabilidade no uso da IA','Conexões que transformam: perspectivas para o futuro da gestão']
];
export const activities=days.flatMap(([category,...titles],d)=>titles.map((title,i)=>({id:`dia${d+15}-${i+1}`,day:d+15,title,category})));
export const profiles=['Estudante da UFRRJ','Estudante de outra instituição','Profissional','Docente','Outro'];
