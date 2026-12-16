(function(){
  var EMAIL = "giuseppe@hostdalontano.com"; // indirizzo email del servizio
  // Salvataggio diretto nel gestionale: lasciare false finché non è stata eseguita
  // supabase/proposte/salva-richieste-sito.sql e aggiornata la privacy.
  var SAVE_LEADS = true;
  var LEAD_API = "https://kgbkevncksvpfgqsvoqg.supabase.co/rest/v1/rpc/hdl_submit_lead";
  var LEAD_KEY = "sb_publishable_Ak6qpHDtfKvrC1VcFCUGtg_QlY-HRLX";
  var savedSignature = "";
  var form = document.getElementById("audit-form");
  var status = document.getElementById("f-status");
  var out = document.getElementById("out");
  var outText = document.getElementById("out-text");
  var outMail = document.getElementById("out-mail");
  var outGmail = document.getElementById("out-gmail");
  var outOutlook = document.getElementById("out-outlook");
  var copyBtn = document.getElementById("out-copy");

  form.addEventListener("submit", function(e){
    e.preventDefault();
    // Usa elements.namedItem: form.name è una proprietà nativa del modulo.
    var nameField = form.elements.namedItem("name");
    var cityField = form.elements.namedItem("city");
    var linkField = form.elements.namedItem("link");
    var noteField = form.elements.namedItem("note");
    var emailField = form.elements.namedItem("reply_email");
    var name = nameField.value.trim();
    var city = cityField.value.trim();
    var link = linkField.value.trim();
    var note = noteField.value.trim();
    var replyEmail = emailField.value.trim();
    out.hidden = true;
    if(!name || !city){
      status.textContent = "Scrivi almeno il tuo nome e dove si trova la casa.";
      (name ? cityField : nameField).focus();
      return;
    }
    if(link && !linkField.checkValidity()){
      status.textContent = "Controlla il link dell'annuncio oppure lascia vuoto il campo.";
      linkField.focus();
      return;
    }
    if(replyEmail && !emailField.checkValidity()){
      status.textContent = "Controlla l'indirizzo email oppure lascia vuoto il campo.";
      emailField.focus();
      return;
    }
    var interest = "gestione";
    var wish = "vorrei richiedere la prima analisi gratuita";
    var msg = "Ciao Giuseppe, sono " + name + ".\nHo una casa vacanza a " + city + " e " + wish + ".";
    if(link) msg += "\nLink dell'annuncio: " + link;
    else msg += "\nLa casa non ha ancora un annuncio online oppure preferisco inviarlo successivamente.";
    if(note) msg += "\nInformazioni aggiuntive: " + note;
    if(replyEmail) msg += "\nEmail a cui rispondermi: " + replyEmail;
    msg += "\n\nGrazie!";
    outText.textContent = msg;
    var subject = "Analisi gratuita: casa a " + city;
    outMail.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(msg);
    // Alternative per chi usa la posta dal browser e non ha un programma email configurato.
    outGmail.href = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(EMAIL) + "&su=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(msg);
    outOutlook.href = "https://outlook.live.com/mail/0/deeplink/compose?to=" + encodeURIComponent(EMAIL) + "&subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(msg);
    out.hidden = false;
    if (SAVE_LEADS) { saveLead(name, city, replyEmail, link, note, interest); return; }
    status.textContent = "Email pronta ma non ancora inviata. Premi «Apri l'email» oppure, se usi la posta dal browser, «Invia con Gmail» o «Invia con Outlook.com». In alternativa copia il testo e mandalo a " + EMAIL + ".";
  });

  function saveLead(name, city, replyEmail, link, note, interest){
    var signature = [name, city, replyEmail, link, note, interest].join("\u0001");
    if (signature === savedSignature) { status.textContent = "Richiesta già ricevuta. Ti risponderemo via email."; return; }
    status.textContent = "Invio della richiesta in corso…";
    fetch(LEAD_API, {
      method: "POST",
      headers: { "apikey": LEAD_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ p_name: name, p_location: city, p_email: replyEmail || null, p_link: link || null, p_note: note || null, p_interest: interest }),
      cache: "no-store"
    }).then(function(res){
      if (!res.ok) throw new Error("HTTP " + res.status);
      savedSignature = signature;
      status.textContent = replyEmail
        ? "Richiesta ricevuta. Ti risponderemo all'indirizzo " + replyEmail + ". Se preferisci, puoi anche inviarci l'email qui sotto."
        : "Richiesta ricevuta. Senza un'email non possiamo risponderti: invia anche il messaggio qui sotto dal tuo programma di posta.";
    }).catch(function(){
      status.textContent = "Non siamo riusciti a registrare la richiesta. Invia l'email qui sotto oppure scrivici a " + EMAIL + ".";
    });
  }

  // Chiude il menu mobile dopo la scelta di una sezione.
  var mobileMenu=document.querySelector(".mobile-nav");
  if(mobileMenu){ mobileMenu.querySelectorAll("nav a").forEach(function(a){a.addEventListener("click",function(){mobileMenu.open=false;});}); }

  // Evita di presentare come pronta una bozza ormai diversa dai campi modificati.
  form.addEventListener("input",function(){out.hidden=true;status.textContent="";});

  copyBtn.addEventListener("click", function(){
    var text = outText.textContent;
    function selectFallback(){
      var r = document.createRange(); r.selectNodeContents(outText);
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      status.textContent = "Testo selezionato: copialo con Ctrl+C o tenendo premuto.";
    }
    try{
      navigator.clipboard.writeText(text).then(function(){ status.textContent = "Testo copiato."; }, selectFallback);
    }catch(err){ selectFallback(); }
  });
})();
