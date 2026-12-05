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
function setMenuOpen(open) {
  nav.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
}
menuToggle.addEventListener("click", () => setMenuOpen(!nav.classList.contains("open")));
nav.querySelectorAll("a, .nav-report").forEach(link => link.addEventListener("click", () => setMenuOpen(false)));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) setMenuOpen(false);
});

const bullyingDetails = {
  apelidos: { title: "Apelidos", copy: "Apelidos ofensivos repetidos podem humilhar e afetar a autoestima." },
  exclusao: { title: "Exclusão", copy: "Deixar alguém de fora de propósito, repetidamente, também pode machucar." },
  humilhacao: { title: "Humilhação", copy: "Ridicularizar, espalhar boatos ou expor alguém para constranger causa sofrimento." },
  cyberbullying: { title: "Cyberbullying", copy: "Agressões por mensagens, redes sociais ou grupos também precisam de apoio." }
};
const bullyingTabs = [...document.querySelectorAll("[data-bullying]")];
const bullyingType = document.getElementById("bullyingType");
const bullyingCopy = document.getElementById("bullyingCopy");
const bullyingPanel = document.getElementById("bullyingExplanation");
function selectBullyingTab(tab, focus = false) {
  const detail = bullyingDetails[tab.dataset.bullying];
  if (!detail) return;
  bullyingTabs.forEach(item => {
    const selected = item === tab;
    item.setAttribute("aria-selected", String(selected));
    item.tabIndex = selected ? 0 : -1;
  });
  bullyingPanel.setAttribute("aria-labelledby", tab.id);
  bullyingType.textContent = detail.title;
  bullyingCopy.textContent = detail.copy;
  if (focus) tab.focus();
}
bullyingTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectBullyingTab(tab));
  tab.addEventListener("keydown", event => {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % bullyingTabs.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + bullyingTabs.length) % bullyingTabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = bullyingTabs.length - 1;
    else return;
    event.preventDefault();
    selectBullyingTab(bullyingTabs[next], true);
  });
});
const welcomeButton = document.getElementById("welcomeButton");
welcomeButton.addEventListener("click", () => {
  const scene = document.querySelector(".student-scene");
  scene.classList.add("is-welcomed");
  welcomeButton.setAttribute("aria-pressed", "true");
  welcomeButton.textContent = "Acolhido";
  welcomeButton.disabled = true;
  document.getElementById("studentCaption").textContent = "COM O GRUPO";
  document.getElementById("supportMessage").textContent = "Você merece apoio. Fale com alguém de confiança.";
});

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
let current=0,selected=null,score=0;
const qEl=document.getElementById("question"),aEl=document.getElementById("answers"),countEl=document.getElementById("questionCount"),progressEl=document.getElementById("progress"),feedbackEl=document.getElementById("feedback"),nextBtn=document.getElementById("nextQuestion");
function renderQuestion(){
 const item=quiz[current];selected=null;countEl.textContent=`PERGUNTA ${current+1} DE ${quiz.length}`;progressEl.style.width=`${((current+1)/quiz.length)*100}%`;qEl.textContent=item.q;aEl.replaceChildren();feedbackEl.textContent="Escolha uma resposta para continuar.";nextBtn.disabled=true;nextBtn.textContent=current===quiz.length-1?"Ver resultado":"Próxima →";
 item.a.forEach((answer,index)=>{const btn=document.createElement("button");btn.className="answer";btn.textContent=answer;btn.addEventListener("click",()=>chooseAnswer(index));aEl.appendChild(btn);});
}
function chooseAnswer(index){
 if(selected!==null)return;selected=index;const item=quiz[current];[...aEl.children].forEach((btn,i)=>{btn.disabled=true;if(i===item.correct)btn.classList.add("correct");else if(i===index)btn.classList.add("wrong");});
 if(index===item.correct){score++;feedbackEl.textContent="Resposta correta! "+item.why;}else feedbackEl.textContent="Ainda dá para aprender. "+item.why;nextBtn.disabled=false;
}
nextBtn.addEventListener("click",()=>{
 if(selected===null)return;
 if(current<quiz.length-1){current++;renderQuestion();return;}

 qEl.textContent=`Você acertou ${score} de ${quiz.length} perguntas!`;
  const resultCopy=document.createElement("p");
  resultCopy.className="result-copy";
  resultCopy.textContent="Chegar ao fim deste quiz é uma oportunidade de transformar informação em atitude. Reconhecer o bullying é importante, mas fazer escolhas respeitosas todos os dias é o que ajuda a construir uma escola mais segura para todos.";
  const resultNote=document.createElement("div");
  resultNote.className="quiz-result-note";
  const noteHeading=document.createElement("strong");
  noteHeading.textContent="Uma mensagem importante:";
  const noteBody=document.createTextNode("Não pratique bullying. Não use apelidos ofensivos, palavras ou atitudes para humilhar, excluir, ameaçar ou intimidar alguém. O que parece uma brincadeira para uma pessoa pode causar sofrimento para outra. Respeite as diferenças, pense antes de falar e não incentive agressões — nem presencialmente, nem pela internet. Se presenciar uma situação, não ria, não compartilhe e não incentive. Ofereça apoio com respeito e procure um professor, coordenador ou adulto de confiança. Se você percebeu que magoou alguém, interrompa a atitude, reconheça o impacto e procure mudar seu comportamento. Ninguém merece sentir medo ou ser excluído na escola. Todos têm o direito de aprender em um ambiente seguro, respeitoso e acolhedor.");
  const noteEnding=document.createElement("strong");
  noteEnding.textContent="Bullying não é brincadeira. Respeito é responsabilidade de todos.";
  resultNote.append(noteHeading,document.createElement("br"),document.createElement("br"),noteBody,document.createElement("br"),noteEnding);
  aEl.replaceChildren(resultCopy,resultNote);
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


/* Perguntas sorteadas localmente para incentivar conversa em grupo. */
const conversationQuestions = [
  "Como apoiar alguém que ficou de fora, respeitando o que essa pessoa quer?",
  "O que fazer quando uma mensagem no grupo da turma vira motivo de humilhação?",
  "Como perceber que uma brincadeira deixou de ser divertida para alguém?",
  "Que atitude de quem presencia pode ajudar sem aumentar o risco?",
  "Como recomeçar uma conversa depois de ter magoado alguém?",
  "O que torna mais fácil pedir ajuda a um adulto de confiança?",
  "Como a turma pode receber bem alguém novo?",
  "O que podemos fazer para que piadas sobre diferenças não virem humilhação?"
];
const conversationPrompt = document.getElementById("conversationPrompt");
const conversationNext = document.getElementById("conversationNext");
let conversationDeck = [];
let currentConversationQuestion = conversationPrompt.textContent.trim();
function drawConversationQuestion() {
  if (conversationDeck.length === 0) {
    conversationDeck = conversationQuestions.slice();
    for (let i = conversationDeck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [conversationDeck[i], conversationDeck[j]] = [conversationDeck[j], conversationDeck[i]];
    }
    if (conversationDeck[conversationDeck.length - 1] === currentConversationQuestion) {
      [conversationDeck[0], conversationDeck[conversationDeck.length - 1]] = [conversationDeck[conversationDeck.length - 1], conversationDeck[0]];
    }
  }
  currentConversationQuestion = conversationDeck.pop();
  conversationPrompt.textContent = currentConversationQuestion;
}
conversationNext.addEventListener("click", drawConversationQuestion);

/* Denuncie abre um aviso e encaminha ao Google Form existente. */
const reportModal = document.getElementById("reportModal");
const openReportButton = document.getElementById("openReport");
const closeReportButton = document.getElementById("closeReport");
if (reportModal && openReportButton && closeReportButton) {
  const reportDialog = reportModal.querySelector(".report-dialog");
  const closeTargets = reportModal.querySelectorAll("[data-close-report]");
  const focusableInReport = () => [...reportDialog.querySelectorAll('a[href], button:not([disabled])')];
  function openReport() {
    reportModal.classList.add("open");
    reportModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    closeReportButton.focus();
  }
  function closeReport() {
    reportModal.classList.remove("open");
    reportModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    openReportButton.focus();
  }
  openReportButton.addEventListener("click", openReport);
  closeTargets.forEach(button => button.addEventListener("click", closeReport));
  document.addEventListener("keydown", event => {
    if (!reportModal.classList.contains("open")) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeReport();
      return;
    }
    if (event.key !== "Tab") return;
    const items = focusableInReport();
    const first = items[0], last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
}
