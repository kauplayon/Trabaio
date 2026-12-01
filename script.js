const themeToggle = document.getElementById("themeToggle");
const themeIcon = themeToggle.querySelector(".theme-icon");
const themeLabel = themeToggle.querySelector(".theme-label");
const themeMeta = document.querySelector('meta[name="theme-color"]');
function applyTheme(theme, save = true) {
  const dark = theme === "dark";
  document.body.classList.toggle("dark-mode", dark);
  themeToggle.setAttribute("aria-pressed", String(dark));
  themeToggle.setAttribute("aria-label", dark ? "Ativar modo claro" : "Ativar modo escuro");
  themeIcon.textContent = dark ? "☀" : "☾";
  themeLabel.textContent = dark ? "Modo claro" : "Modo escuro";
  themeMeta.setAttribute("content", dark ? "#100c16" : "#160d22");
  if (save) { try { localStorage.setItem("sua-voz-theme", theme); } catch (_) {} }
}
let savedTheme = "light";
try { savedTheme = localStorage.getItem("sua-voz-theme") || "light"; } catch (_) {}
applyTheme(savedTheme, false);
themeToggle.addEventListener("click", () => {
  applyTheme(document.body.classList.contains("dark-mode") ? "light" : "dark");
});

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
 {q:"Qual é uma boa forma de apoiar alguém?",a:["Ouvir sem julgar e ajudar a procurar um adulto de confiança.","Exigir que conte todos os detalhes em público.","Dizer que é exagero."],correct:0,why:"Escute, respeite os limites da pessoa e ajude a buscar apoio."},
 {q:"No grupo da turma, alguém compartilha uma foto de um colega para fazer piada. O que fazer?",a:["Repassar a foto para outros grupos.","Não compartilhar, apoiar a pessoa e avisar um adulto responsável.","Incentivar a brincadeira para não ficar de fora."],correct:1,why:"Não espalhar a exposição evita aumentar o alcance da humilhação. Apoiar e procurar ajuda é uma atitude responsável."},
 {q:"No intervalo, você percebe que um estudante é sempre excluído e recebe apelidos que o deixam desconfortável. Qual atitude ajuda?",a:["Dizer que é frescura e que precisa se acostumar.","Acompanhar a brincadeira para não virar alvo também.","Aproximar-se com respeito e conversar com um adulto de confiança."],correct:2,why:"Acolher sem pressionar e buscar apoio de um adulto ajuda a pessoa a não enfrentar a situação sozinha."},
 {q:"Você recebe uma mensagem ofensiva sobre alguém da escola. O que é mais responsável fazer?",a:["Não participar, não encaminhar e procurar orientação.","Responder com uma ofensa ainda pior.","Publicar a conversa para todo mundo comentar."],correct:0,why:"Não alimentar a situação reduz a propagação do dano. Preserve a mensagem se for necessário mostrá-la a um adulto responsável."},
 {q:"Dois colegas discordam uma vez sobre uma atividade e conseguem conversar em condições semelhantes. Isso, por si só, caracteriza bullying?",a:["Sim, qualquer discordância é bullying.","Não necessariamente; um conflito pontual não é o mesmo que intimidação repetida com desequilíbrio de poder.","Sim, desde que outras pessoas tenham visto."],correct:1,why:"Um desentendimento isolado pode ser um conflito. Bullying envolve repetição e desequilíbrio de poder, embora qualquer conflito deva ser tratado com respeito."},
 {q:"Uma pessoa conta que está sofrendo intimidação, mas pede que você não espalhe a história. Como agir?",a:["Publicar o caso para chamar atenção.","Prometer segredo absoluto, mesmo se houver risco.","Ouvir com respeito, não divulgar e ajudar a procurar um adulto de confiança."],correct:2,why:"Respeite a privacidade e não exponha a pessoa. Se houver risco ou necessidade de proteção, procure um adulto responsável e explique que talvez seja preciso compartilhar o mínimo necessário para conseguir ajuda."}
];
let current=0,selected=null,score=0,quizFinished=false;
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
 quizFinished=true;
 qEl.textContent=`Você acertou ${score} de ${quiz.length} perguntas!`;
  aEl.innerHTML="<p class='result-copy'>Chegar ao fim deste quiz é uma oportunidade de transformar informação em atitude. Reconhecer o bullying é importante, mas fazer escolhas respeitosas todos os dias é o que ajuda a construir uma escola mais segura para todos.</p><div class='quiz-result-note'><strong>Uma mensagem importante:</strong><br><br>Não pratique bullying. Não use apelidos ofensivos, palavras ou atitudes para humilhar, excluir, ameaçar ou intimidar alguém. O que parece uma brincadeira para uma pessoa pode causar sofrimento para outra. Respeite as diferenças, pense antes de falar e não incentive agressões — nem presencialmente, nem pela internet. Se presenciar uma situação, não ria, não compartilhe e não incentive. Ofereça apoio com respeito e procure um professor, coordenador ou adulto de confiança. Se você percebeu que magoou alguém, interrompa a atitude, reconheça o impacto e procure mudar seu comportamento. Ninguém merece sentir medo ou ser excluído na escola. Todos têm o direito de aprender em um ambiente seguro, respeitoso e acolhedor. <strong>Bullying não é brincadeira. Respeito é responsabilidade de todos.</strong></div>";
 countEl.textContent="QUIZ CONCLUÍDO";progressEl.style.width="100%";
 feedbackEl.textContent="Leve essa mensagem com você: respeito também se demonstra nas atitudes do dia a dia.";
 nextBtn.hidden=true;
});
renderQuestion();
/* Navegação e pequenos recursos de interação */
const readingProgress=document.getElementById("readingProgress");
window.addEventListener("scroll",()=>{const max=document.documentElement.scrollHeight-window.innerHeight;readingProgress.style.width=(max>0?(window.scrollY/max)*100:0)+"%";},{passive:true});
const revealTargets=document.querySelectorAll(".section,.manifesto,.final,.card,.action-card");
revealTargets.forEach(el=>el.classList.add("reveal"));
const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");revealObserver.unobserve(entry.target);}}),{threshold:.12});
revealTargets.forEach(el=>revealObserver.observe(el));

/* Cartões de mito ou fato: revelam a explicação sem recolher dados. */
document.querySelectorAll(".myth-card").forEach(card=>{
  card.addEventListener("click",()=>{
    const expanded=card.getAttribute("aria-expanded")==="true";
    card.setAttribute("aria-expanded",String(!expanded));
    const action=card.querySelector(".myth-action");
    action.childNodes[0].textContent=expanded?"TOQUE PARA REVELAR ":"REVELAÇÃO ";
  });
});

/*
 * TEXTO DE APOIO EDITÁVEL:
 * Para mudar a orientação exibida na janela "Denuncie", edite somente o texto abaixo.
 */
const REPORT_SUPPORT_MESSAGE = "Como funciona o apoio: procure um professor, coordenador ou adulto de confiança para conversar em particular. A pessoa responsável deve ouvir sem julgamentos, respeitar sua privacidade e explicar quais serão os próximos passos. Se houver risco à segurança de alguém, um adulto responsável deverá ajudar a proteger a pessoa.";
const reportModal=document.getElementById("reportModal");
const openReportButton=document.getElementById("openReport");
const reportForm=document.getElementById("reportForm");
const reportSupportText=document.getElementById("reportSupportText");
const reportStatus=document.getElementById("reportFormStatus");
if(reportModal&&openReportButton&&reportForm){
  reportSupportText.textContent=REPORT_SUPPORT_MESSAGE;
  function openReport(){
    reportModal.classList.add("open");
    reportModal.setAttribute("aria-hidden","false");
    document.body.classList.add("modal-open");
    document.getElementById("reportName").focus();
  }
  function closeReport(){
    reportModal.classList.remove("open");
    reportModal.setAttribute("aria-hidden","true");
    document.body.classList.remove("modal-open");
    openReportButton.focus();
  }
  openReportButton.addEventListener("click",openReport);
  reportModal.querySelectorAll("[data-close-report]").forEach(button=>button.addEventListener("click",closeReport));
  document.addEventListener("keydown",event=>{if(event.key==="Escape"&&reportModal.classList.contains("open"))closeReport();});
  reportForm.addEventListener("submit",async event=>{
    event.preventDefault();
    const submitButton=reportForm.querySelector('button[type="submit"]');
    const payload={
      name:document.getElementById("reportName").value.trim(),
      description:document.getElementById("reportDescription").value.trim(),
      support:document.getElementById("reportSupport").value
    };
    if(payload.description.length<10){reportStatus.textContent="Escreva uma descrição com pelo menos 10 caracteres.";return;}
    submitButton.disabled=true;
    reportStatus.textContent="Verificando disponibilidade do canal...";
    try{
      const response=await fetch("https://sua-voz-importa-api.onrender.com/api/reports",{
        method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)
      });
      const result=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(result.error||"Não foi possível enviar o relato.");
      reportStatus.textContent="Relato recebido pela equipe responsável. Se houver risco imediato, procure pessoalmente um adulto da escola.";
      reportForm.reset();
    }catch(error){
      reportStatus.textContent=error.message+" Para receber ajuda agora, procure diretamente a gestão ou um adulto de confiança.";
    }finally{submitButton.disabled=false;}
  });
}
