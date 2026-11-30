// O canal de relato só deve ser conectado após aprovação e acompanhamento pela escola.
const SCHOOL_REPORT_FORM_URL = "";
const reportLink = document.getElementById("reportLink");
if (SCHOOL_REPORT_FORM_URL.trim()) {
  reportLink.href = SCHOOL_REPORT_FORM_URL;
  reportLink.target = "_blank";
  reportLink.rel = "noopener noreferrer";
} else {
  reportLink.addEventListener("click", event => {
    event.preventDefault();
    alert("O canal oficial de relatos ainda não foi configurado. Procure um professor, a coordenação ou outro adulto de confiança.");
  });
}
const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");
menuToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));
const quiz = [
 {q:"Qual alternativa descreve melhor o bullying?",a:["Uma discordância isolada entre colegas.","Intimidação repetida com desequilíbrio de poder.","Uma brincadeira que todos apreciam."],correct:1,why:"Bullying envolve intimidação repetida e desequilíbrio de poder."},
 {q:"O que fazer ao presenciar bullying?",a:["Compartilhar a situação para mais pessoas verem.","Incentivar quem está praticando.","Não incentivar e procurar um adulto responsável."],correct:2,why:"Não compartilhe a humilhação. Apoie a pessoa e procure um adulto responsável."},
 {q:"O bullying também pode acontecer pela internet?",a:["Sim, por mensagens, redes sociais e grupos.","Não, só acontece presencialmente."],correct:0,why:"O cyberbullying acontece em ambientes digitais."},
 {q:"Quem sofre bullying é culpado pelo que aconteceu?",a:["Sim, deveria mudar para evitar isso.","Não. A responsabilidade é de quem pratica."],correct:1,why:"A pessoa que sofre bullying não é culpada pela intimidação."},
 {q:"Qual é uma boa forma de apoiar alguém?",a:["Ouvir sem julgar e ajudar a procurar um adulto de confiança.","Exigir que conte todos os detalhes em público.","Dizer que é exagero."],correct:0,why:"Escute, respeite os limites da pessoa e ajude a buscar apoio."}
];
let current=0,selected=null,score=0;
const qEl=document.getElementById("question"),aEl=document.getElementById("answers"),countEl=document.getElementById("questionCount"),progressEl=document.getElementById("progress"),feedbackEl=document.getElementById("feedback"),nextBtn=document.getElementById("nextQuestion");
function renderQuestion(){
 const item=quiz[current];selected=null;countEl.textContent=`PERGUNTA ${current+1} DE ${quiz.length}`;progressEl.style.width=`${((current+1)/quiz.length)*100}%`;qEl.textContent=item.q;aEl.innerHTML="";feedbackEl.textContent="Escolha uma resposta para continuar.";nextBtn.disabled=true;nextBtn.textContent=current===quiz.length-1?"Ver resultado":"Próxima →";
 item.a.forEach((answer,index)=>{const btn=document.createElement("button");btn.className="answer";btn.textContent=answer;btn.addEventListener("click",()=>chooseAnswer(index));aEl.appendChild(btn);});
}
function chooseAnswer(index){
 if(selected!==null)return;selected=index;const item=quiz[current];[...aEl.children].forEach((btn,i)=>{btn.disabled=true;if(i===item.correct)btn.classList.add("correct");else if(i===index)btn.classList.add("wrong");});
 if(index===item.correct){score++;feedbackEl.textContent="Resposta correta! "+item.why;}else feedbackEl.textContent="Ainda dá para aprender. "+item.why;nextBtn.disabled=false;
}
nextBtn.addEventListener("click",()=>{
 if(selected===null)return;
 if(current<quiz.length-1){current++;renderQuestion();return;}
 qEl.textContent=`Você acertou ${score} de ${quiz.length} perguntas!`;aEl.innerHTML="<p class='result-copy'>Conhecimento ajuda a reconhecer o problema e escolher atitudes de respeito. Compartilhe o que aprendeu.</p>";countEl.textContent="QUIZ CONCLUÍDO";progressEl.style.width="100%";feedbackEl.textContent="Obrigado por participar.";nextBtn.textContent="Refazer quiz";nextBtn.disabled=false;
 nextBtn.onclick=()=>{current=0;score=0;nextBtn.onclick=null;renderQuestion();};
});
renderQuestion();
/* Navegação e pequenos recursos de interação */
const readingProgress=document.getElementById("readingProgress");
window.addEventListener("scroll",()=>{const max=document.documentElement.scrollHeight-window.innerHeight;readingProgress.style.width=(max>0?(window.scrollY/max)*100:0)+"%";},{passive:true});
const revealTargets=document.querySelectorAll(".section,.manifesto,.scenario-section,.final,.card,.action-card");
revealTargets.forEach(el=>el.classList.add("reveal"));
const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");revealObserver.unobserve(entry.target);}}),{threshold:.12});
revealTargets.forEach(el=>revealObserver.observe(el));
const scenarios=[
 {title:"No grupo da turma",text:"Alguém compartilha uma foto de um colega para fazer piada. Outras pessoas começam a reagir com risadas.",options:["Repassar a foto para outros grupos.","Não compartilhar, apoiar a pessoa e avisar um adulto responsável.","Ficar incentivando para não ficar de fora."],correct:1,feedback:"Boa escolha. Não espalhar a exposição evita aumentar o alcance da humilhação. Apoiar e procurar ajuda é uma atitude responsável."},
 {title:"No intervalo",text:"Você percebe que um estudante é sempre deixado de fora e recebe apelidos que o deixam desconfortável.",options:["Dizer que é frescura e que precisa se acostumar.","Acompanhar a brincadeira para não virar alvo também.","Aproximar-se com respeito e conversar com um adulto de confiança."],correct:2,feedback:"Acolher sem pressionar e buscar apoio de um adulto ajuda a pessoa a não enfrentar a situação sozinha."},
 {title:"Uma mensagem cruel",text:"Você recebe uma mensagem ofensiva sobre alguém da escola. A pessoa que enviou espera que você responda com outra piada.",options:["Não participar, não encaminhar e procurar orientação.","Responder com uma ofensa ainda pior.","Publicar a conversa para todo mundo comentar."],correct:0,feedback:"Não alimentar a situação reduz a propagação do dano. Preserve a mensagem se for necessário mostrá-la a um adulto responsável."}
];
let scenarioIndex=0;
const scenarioTitle=document.getElementById("scenarioTitle"),scenarioText=document.getElementById("scenarioText"),scenarioOptions=document.getElementById("scenarioOptions"),scenarioFeedback=document.getElementById("scenarioFeedback"),scenarioNext=document.getElementById("scenarioNext"),scenarioCount=document.getElementById("scenarioCount"),scenarioIcon=document.getElementById("scenarioIcon");
function showScenario(){const s=scenarios[scenarioIndex];scenarioCount.textContent="SITUAÇÃO "+String(scenarioIndex+1).padStart(2,"0")+" / 03";scenarioIcon.textContent=String(scenarioIndex+1).padStart(2,"0");scenarioTitle.textContent=s.title;scenarioText.textContent=s.text;scenarioOptions.innerHTML="";scenarioFeedback.textContent="Escolha uma atitude para ver o que ela pode causar.";scenarioNext.disabled=true;scenarioNext.textContent=scenarioIndex===2?"Ver conclusão":"Próxima situação →";s.options.forEach((option,i)=>{const b=document.createElement("button");b.className="scenario-option";b.textContent=option;b.addEventListener("click",()=>{if(scenarioNext.disabled===false)return;[...scenarioOptions.children].forEach(x=>x.disabled=true);b.classList.add("selected");scenarioFeedback.textContent=(i===s.correct?"Essa é uma atitude responsável. ":"Pense no impacto dessa escolha. ")+s.feedback;scenarioNext.disabled=false;});scenarioOptions.appendChild(b);});}
scenarioNext.addEventListener("click",()=>{if(scenarioNext.disabled)return;if(scenarioIndex<2){scenarioIndex++;showScenario();}else{scenarioTitle.textContent="A mudança começa nas escolhas";scenarioText.textContent="Não é necessário ser perfeito. É importante reconhecer o impacto das próprias atitudes, respeitar as pessoas e procurar ajuda quando necessário.";scenarioOptions.innerHTML="";scenarioFeedback.textContent="Agora continue no quiz para revisar o que aprendeu.";scenarioCount.textContent="REFLEXÃO CONCLUÍDA";scenarioNext.textContent="Ir para o quiz ↓";scenarioNext.disabled=false;scenarioNext.onclick=()=>document.getElementById("quiz").scrollIntoView({behavior:"smooth"});}});
showScenario();
