import { Injectable } from '@angular/core';

export interface GuidelineSection {
  id: string;
  title: string;
  icon: string;
  content: string;
  keywords: string[];
}

@Injectable({ providedIn: 'root' })
export class GuidelineService {
  getAllSections(): GuidelineSection[] {
    return [
      {
        id: 'novita-v301',
        title: 'Novità Versione 3.0.1',
        icon: 'fas fa-star',
        keywords: ['novità', '3.0.1', 'utente tipo', 'tipologia', 'autonomo', 'intervistatore', 'proxy', 'release notes'],
        content: `
          <h2>Novità Versione 3.0.1 - Sistema Tipologia Utente</h2>
          <p>La versione 3.0.1 introduce una novità fondamentale: <strong>tre tipologie distinte di utenza</strong>, ognuna con interfaccia, permessi e flussi dedicati.</p>

          <h3>Le Tre Tipologie</h3>
          <div class="row">
            <div class="col-md-4">
              <div class="card h-100 border-primary shadow">
                <div class="card-header bg-primary text-white">
                  <h5 class="mb-0"><i class="fas fa-user-edit me-2"></i>Utente Autonomo</h5>
                </div>
                <div class="card-body">
                  <p class="small"><strong>Codice:</strong> UTENTE_AUTONOMO</p>
                  <p class="small"><strong>Ruolo Keycloak:</strong> user</p>
                  <h6>Descrizione</h6>
                  <p class="small">Compila il questionario per se stesso (autosomministrazione).</p>
                  <h6>Accesso Menu</h6>
                  <ul class="small">
                    <li>Manuale</li>
                    <li>Questionario</li>
                  </ul>
                  <h6>Questionario</h6>
                  <ul class="small">
                    <li>Solo modalità <strong>Autosomministrato</strong></li>
                    <li>36 o 12 item</li>
                    <li>Auto-creazione paziente 1:1</li>
                  </ul>
                  <h6>Etichette UI</h6>
                  <p class="small">"Richiedente" (non "Paziente")</p>
                </div>
              </div>
            </div>
            <div class="col-md-4">
              <div class="card h-100 border-success shadow">
                <div class="card-header bg-success text-white">
                  <h5 class="mb-0"><i class="fas fa-user-tie me-2"></i>Utente Intervistatore</h5>
                </div>
                <div class="card-body">
                  <p class="small"><strong>Codice:</strong> UTENTE_INTERVISTATORE</p>
                  <p class="small"><strong>Ruolo Keycloak:</strong> interviewer</p>
                  <p class="small"><strong>Sotto-tipo OBBLIGATORIO:</strong> 8 opzioni</p>
                  <h6>Descrizione</h6>
                  <p class="small">Somministra il questionario ad altri soggetti (pazienti).</p>
                  <h6>Accesso Menu</h6>
                  <ul class="small">
                    <li>Dashboard completa</li>
                    <li>Pazienti</li>
                    <li>Questionario</li>
                    <li>Valutazioni</li>
                    <li>Certificati</li>
                    <li>Documenti</li>
                    <li>Report WHODAS</li>
                  </ul>
                  <h6>Questionario</h6>
                  <ul class="small">
                    <li>Solo avvio <strong>"Numero Domande"</strong></li>
                    <li>36 item (codice 7) o 12 item (codice 4)</li>
                    <li>Seleziona paziente dall'elenco</li>
                  </ul>
                  <h6>Sotto-tipi Intervistatore</h6>
                  <p class="small">Medico INPS, Operatore Patronato, MMG, Specialista, Psicologo, Assistente Sociale, Operatore Sanitario, Altro</p>
                </div>
              </div>
            </div>
            <div class="col-md-4">
              <div class="card h-100 border-info shadow">
                <div class="card-header bg-info text-white">
                  <h5 class="mb-0"><i class="fas fa-user-friends me-2"></i>Utente Proxy</h5>
                </div>
                <div class="card-body">
                  <p class="small"><strong>Codice:</strong> UTENTE_PROXY</p>
                  <p class="small"><strong>Ruolo Keycloak:</strong> proxy</p>
                  <p class="small"><strong>Sotto-tipo OBBLIGATORIO:</strong> 11 opzioni</p>
                  <h6>Descrizione</h6>
                  <p class="small">Compila il questionario per conto di un richiedente (familiare, tutore, caregiver).</p>
                  <h6>Accesso Menu</h6>
                  <ul class="small">
                    <li>Dashboard completa</li>
                    <li>Richiedenti (al posto di Pazienti)</li>
                    <li>Questionario</li>
                    <li>Valutazioni</li>
                    <li>Certificati</li>
                    <li>Documenti</li>
                    <li>Report WHODAS</li>
                  </ul>
                  <h6>Questionario</h6>
                  <ul class="small">
                    <li>Solo avvio <strong>"Numero Domande"</strong></li>
                    <li><strong>Solo 36 item</strong> (codice 3, FISSO)</li>
                    <li>Seleziona richiedente dall'elenco</li>
                  </ul>
                  <h6>Sotto-tipi Proxy</h6>
                  <p class="small">Coniuge/Partner, Figlio/Figlia, Genitore, Fratello/Sorella, Tutore, Amministratore di Sostegno, Altro parente, Caregiver convivente, Assistente professionale, Altro</p>
                </div>
              </div>
            </div>
          </div>

          <h3 class="mt-4">Cosa Cambia per l'Utente</h3>
          <ul>
            <li><strong>Registrazione:</strong> Nuova selezione obbligatoria tipo utente con 3 carte interattive</li>
            <li><strong>Login:</strong> Auto-fetch profilo con user_type, interviewer_type, proxy_type</li>
            <li><strong>Menu laterale:</strong> Adattivo per tipologia (Autonomo = solo Manuale + Questionario)</li>
            <li><strong>Etichette:</strong> "Paziente" → "Richiedente" per Autonomo e Proxy</li>
            <li><strong>Questionario:</strong> Modalità pre-selezionata per tipologia, limitazioni item count</li>
            <li><strong>Dashboard:</strong> Filtro automatico dati per UTENTE_AUTONOMO (solo propri)</li>
          </ul>

          <div class="alert alert-info">
            <strong>Migrazione:</strong> Utenti esistenti mantengono il tipo "Utente Autonomo" di default. L'admin può aggiornare il tipo utente da pannello amministrazione.
          </div>
        `
      },
      {
        id: 'introduzione',
        title: 'Introduzione',
        icon: 'fas fa-info-circle',
        keywords: ['introduzione', 'panoramica', 'sistema', 'whodas', 'versione'],
        content: `
          <h2>Benvenuto in WHODAS 2.0 Platform v3.0.1</h2>
          <p>WHODAS 2.0 Platform è il sistema web ufficiale per la somministrazione, gestione e certificazione del questionario <strong>WHO Disability Assessment Schedule 2.0 (WHODAS 2.0)</strong>, lo strumento standardizzato dell'Organizzazione Mondiale della Sanità per la valutazione della disabilità e del funzionamento.</p>

          <h3>Novità Principali v3.0.1</h3>
          <ul>
            <li><strong>Sistema Tipologia Utente:</strong> 3 profili (Autonomo, Intervistatore, Proxy) con UI e permessi dedicati</li>
            <li><strong>Sotto-tipi obbligatori</strong> per Intervistatore (8) e Proxy (11) in registrazione</li>
            <li><strong>Menu adattivo:</strong> Nasconde voci non autorizzate per Utente Autonomo</li>
            <li><strong>Terminologia contestuale:</strong> "Paziente" / "Richiedente" in base al tipo utente</li>
          </ul>

          <h3>Obiettivi della Piattaforma</h3>
          <ul>
            <li><strong>Somministrazione guidata</strong> del questionario a 36 item in tre modalità:
              <ul>
                <li><strong>Autosomministrato</strong>: il paziente/richiedente compila da solo</li>
                <li><strong>Somministrato da intervistatore</strong>: professionista guida la compilazione</li>
                <li><strong>Proxy</strong>: familiare/caregiver compila per conto del richiedente</li>
              </ul>
            </li>
            <li><strong>Calcolo automatico</strong> punteggi 6 domini (Cognizione, Mobilità, Cura di sé, Relazioni, Attività vita, Partecipazione)</li>
            <li><strong>Interpretazione standardizzata</strong>: NONE, MILD, MODERATE, SEVERE, EXTREME</li>
            <li><strong>Generazione certificati PDF</strong> ufficiali con dati, punteggi, firma</li>
            <li><strong>Gestione completa pazienti/richiedenti</strong>: anagrafica, storico, documenti</li>
            <li><strong>Accesso sicuro</strong> con SSO Keycloak, LDAP, recupero password</li>
            <li><strong>Notifiche real-time</strong> per eventi, scadenze, azioni utente</li>
            <li><strong>Gestione documenti</strong> con upload, download, OCR, archiviazione</li>
          </ul>

          <h3>Architettura</h3>
          <ul>
            <li><strong>Frontend:</strong> Angular 18, Bootstrap 5, RxJS, standalone components</li>
            <li><strong>Backend:</strong> Spring Boot 3.x, Java 21, PostgreSQL 16, 8 microservizi</li>
            <li><strong>Auth:</strong> Keycloak 23 (SSO, OIDC, LDAP federation)</li>
            <li><strong>Deploy:</strong> Docker Compose, Nginx reverse proxy + SSL</li>
          </ul>

          <div class="alert alert-info">
            <strong>Accesso:</strong> <code>https://localhost</code> (porta 443 HTTPS / 80 HTTP)<br>
            <strong>Browser supportati:</strong> Chrome, Firefox, Edge, Safari (JS abilitato)
          </div>
        `
      },
      {
        id: 'tipologia-utente',
        title: 'Tipologia Utente - Guida Completa',
        icon: 'fas fa-user-tag',
        keywords: ['tipologia', 'tipo utente', 'autonomo', 'intervistatore', 'proxy', 'sotto-tipo', 'ruolo'],
        content: `
          <h2>Sistema Tipologia Utente - Guida Dettagliata</h2>
          <p>Ad ogni utente viene assegnato un <strong>tipo utente</strong> (user_type) che determina:</p>
          <ul>
            <li>Quali voci di menu sono visibili</li>
            <li>Quali modalità questionario sono disponibili</li>
            <li>Terminologia usata nell'interfaccia (Paziente vs Richiedente)</li>
            <li>Filtro dati automatico (es. Autonomo vede solo i propri dati)</li>
            <li>Ruoli Keycloak assegnati (user, interviewer, proxy)</li>
          </ul>

          <h3>Tabella Confronto</h3>
          <table class="table table-bordered table-sm">
            <thead class="table-light">
              <tr>
                <th>Caratteristica</th>
                <th>UTENTE_AUTONOMO</th>
                <th>UTENTE_INTERVISTATORE</th>
                <th>UTENTE_PROXY</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><strong>Codice DB</strong></td><td>UTENTE_AUTONOMO</td><td>UTENTE_INTERVISTATORE</td><td>UTENTE_PROXY</td></tr>
              <tr><td><strong>Ruolo Keycloak</strong></td><td>user</td><td>interviewer</td><td>proxy</td></tr>
              <tr><td><strong>Sotto-tipo</strong></td><td>Nessuno</td><td><strong>Obbligatorio (8)</strong></td><td><strong>Obbligatorio (11)</strong></td></tr>
              <tr><td><strong>Menu Dashboard</strong></td><td>❌</td><td>✅</td><td>✅</td></tr>
              <tr><td><strong>Menu Manuale</strong></td><td>✅</td><td>❌</td><td>❌</td></tr>
              <tr><td><strong>Menu Questionario</strong></td><td>✅</td><td>✅</td><td>✅</td></tr>
              <tr><td><strong>Menu Pazienti/Richiedenti</strong></td><td>❌</td><td>✅ (Pazienti)</td><td>✅ (Richiedenti)</td></tr>
              <tr><td><strong>Menu Valutazioni</strong></td><td>❌</td><td>✅</td><td>✅</td></tr>
              <tr><td><strong>Menu Certificati</strong></td><td>❌</td><td>✅</td><td>✅</td></tr>
              <tr><td><strong>Menu Documenti</strong></td><td>❌</td><td>✅</td><td>✅</td></tr>
              <tr><td><strong>Menu Report WHODAS</strong></td><td>❌</td><td>✅</td><td>✅</td></tr>
              <tr><td><strong>Label entità</strong></td><td>Richiedente</td><td>Paziente</td><td>Richiedente</td></tr>
              <tr><td><strong>Modalità questionario</strong></td><td>Solo Self (auto)</td><td>Solo Interviewer (auto)</td><td>Solo Proxy (auto)</td></tr>
              <tr><td><strong>Item count disponibili</strong></td><td>12 o 36</td><td>12 o 36</td><td><strong>Solo 36</strong></td></tr>
              <tr><td><strong>Selezione paziente</strong></td><td>Auto (1:1)</td><td>Da elenco</td><td>Da elenco</td></tr>
              <tr><td><strong>Filtro dati dashboard</strong></td><td>Solo propri</td><td>Tutti</td><td>Tutti</td></tr>
            </tbody>
          </table>

          <h3>Sotto-tipi Intervistatore (8 opzioni)</h3>
          <div class="row">
            <div class="col-md-6"><ul><li>Medico (Commissione INPS)</li><li>Operatore Patronato</li><li>Medico di Medicina Generale</li><li>Medico Specialista</li></ul></div>
            <div class="col-md-6"><ul><li>Psicologo</li><li>Assistente Sociale</li><li>Operatore Sanitario</li><li>Altro</li></ul></div>
          </div>

          <h3>Sotto-tipi Proxy (11 opzioni)</h3>
          <div class="row">
            <div class="col-md-6"><ul><li>Coniuge/Partner</li><li>Figlio/Figlia</li><li>Genitore</li><li>Fratello/Sorella</li><li>Tutore</li><li>Amministratore di Sostegno</li></ul></div>
            <div class="col-md-6"><ul><li>Altro parente</li><li>Caregiver convivente</li><li>Assistente professionale</li><li>Altro</li></ul></div>
          </div>

          <h3>Determinazione Tipo Utente</h3>
          <ol>
            <li><strong>Registrazione:</strong> Utente seleziona tipo durante nuova registrazione (3 carte interattive)</li>
            <li><strong>Profilo:</strong> Salvato in DB (tabella <code>registered_users.user_type</code>)</li>
            <li><strong>JWT Claims:</strong> <code>user_type</code>, <code>interviewer_type</code>, <code>proxy_type</code></li>
            <li><strong>Keycloak Roles:</strong> Assegnati automaticamente (user/interviewer/proxy)</li>
            <li><strong>Frontend:</strong> <code>AuthService.getCurrentUser().userType</code> drive UI</li>
          </ol>

          <div class="alert alert-warning">
            <strong>Nota:</strong> Il tipo utente non è modificabile dall'utente stesso. Solo l'amministratore può cambiarlo dal pannello Gestione Utenti.
          </div>
        `
      },
      {
        id: 'registrazione',
        title: 'Registrazione Nuovo Utente',
        icon: 'fas fa-user-plus',
        keywords: ['registrazione', 'nuovo utente', 'iscrizione', 'account', 'tipo utente', 'sotto-tipo'],
        content: `
          <h2>Registrazione Self-Service v3.0.1</h2>
          <p>Il processo di registrazione è stato aggiornato per includere la <strong>selezione obbligatoria del tipo utente</strong>.</p>

          <h3>Accesso alla Registrazione</h3>
          <ol>
            <li>Vai a <code>https://localhost/login</code></li>
            <li>Click <strong>"Nuova registrazione"</strong> (in basso nel form login)</li>
            <li>Compila il form in 3 step logici</li>
          </ol>

          <h3>Step 1: Dati Anagrafici e Contatti</h3>
          <table class="table table-bordered table-sm">
            <thead><tr><th>Campo</th><th>Tipo</th><th>Obbligatorio</th><th>Validazione</th></tr></thead>
            <tbody>
              <tr><td>Nome</td><td>Testo</td><td>Sì</td><td>Max 100 char</td></tr>
              <tr><td>Cognome</td><td>Testo</td><td>Sì</td><td>Max 100 char</td></tr>
              <tr><td>Data di nascita</td><td>Data</td><td>Sì</td><td>GG/MM/AAAA, non futura</td></tr>
              <tr><td>Codice Fiscale</td><td>Testo</td><td>Sì</td><td>16 char alfanumerici, <strong>univoco</strong>, auto-maiuscolo</td></tr>
              <tr><td>Indirizzo</td><td>Testo</td><td>Sì</td><td>Via, numero civico</td></tr>
              <tr><td>CAP</td><td>Testo</td><td>Sì</td><td>5 cifre</td></tr>
              <tr><td>Comune</td><td>Testo</td><td>Sì</td><td>Comune residenza</td></tr>
              <tr><td>Città</td><td>Testo</td><td>Sì</td><td>Città/Provincia</td></tr>
              <tr><td>Telefono</td><td>Tel</td><td>Sì</td><td>Formato italiano</td></tr>
            </tbody>
          </table>

          <h3>Step 2: Credenziali Accesso</h3>
          <table class="table table-bordered table-sm">
            <thead><tr><th>Campo</th><th>Tipo</th><th>Obbligatorio</th><th>Validazione</th></tr></thead>
            <tbody>
              <tr><td>Username</td><td>Testo</td><td>Sì</td><td>Min 3 char, <strong>univoco</strong></td></tr>
              <tr><td>Email</td><td>Email</td><td>Sì</td><td>Formato valido, <strong>univoca</strong></td></tr>
              <tr><td>Password</td><td>Password</td><td>Sì</td><td>Min 6 char</td></tr>
              <tr><td>Conferma Password</td><td>Password</td><td>Sì</td><td>Deve coincidere</td></tr>
            </tbody>
          </table>
          <p class="small"><strong>Validazione real-time:</strong> Su blur di Email e CF, il sistema verifica unicità asincrona. Se già esistenti → modal avviso giallo.</p>

          <h3>Step 3: Tipo Utente (NUOVO v3.0.1)</h3>
          <p><strong>Obbligatorio:</strong> Seleziona una delle 3 carte cliccabili:</p>
          <div class="row">
            <div class="col-md-4">
              <div class="card border-3 border-primary mb-2">
                <div class="card-body text-center p-2">
                  <div class="rounded-circle mx-auto d-flex align-items-center justify-content-center bg-primary" style="width: 56px; height: 56px;">
                    <i class="fas fa-user-edit fa-2x text-white"></i>
                  </div>
                  <h6 class="mt-2 fw-bold">Utente Autonomo</h6>
                  <p class="small text-muted">Autosomministrazione</p>
                  <small class="d-block"><i class="fas fa-info-circle me-1"></i><strong>Accesso:</strong> Solo Manuale e Questionario</small>
                  <small class="d-block"><i class="fas fa-info-circle me-1"></i><strong>Questionario:</strong> Self 12/36 item</small>
                  <small class="d-block"><i class="fas fa-info-circle me-1"></i><strong>Sotto-tipo:</strong> Nessuno</small>
                </div>
              </div>
            </div>
            <div class="col-md-4">
              <div class="card border-3 border-success mb-2">
                <div class="card-body text-center p-2">
                  <div class="rounded-circle mx-auto d-flex align-items-center justify-content-center bg-success" style="width: 56px; height: 56px;">
                    <i class="fas fa-user-tie fa-2x text-white"></i>
                  </div>
                  <h6 class="mt-2 fw-bold">Utente Intervistatore</h6>
                  <p class="small text-muted">Somministra ad altri</p>
                  <small class="d-block"><i class="fas fa-info-circle me-1"></i><strong>Accesso:</strong> Menu completo</small>
                  <small class="d-block"><i class="fas fa-info-circle me-1"></i><strong>Questionario:</strong> Solo "Numero Domande"</small>
                  <small class="d-block text-warning"><i class="fas fa-exclamation-triangle me-1"></i><strong>Sotto-tipo OBBLIGATORIO</strong> (8 opzioni)</small>
                </div>
              </div>
            </div>
            <div class="col-md-4">
              <div class="card border-3 border-info mb-2">
                <div class="card-body text-center p-2">
                  <div class="rounded-circle mx-auto d-flex align-items-center justify-content-center bg-info" style="width: 56px; height: 56px;">
                    <i class="fas fa-user-friends fa-2x text-white"></i>
                  </div>
                  <h6 class="mt-2 fw-bold">Utente Proxy</h6>
                  <p class="small text-muted">Compila per conto</p>
                  <small class="d-block"><i class="fas fa-info-circle me-1"></i><strong>Accesso:</strong> Menu completo</small>
                  <small class="d-block"><i class="fas fa-info-circle me-1"></i><strong>Questionario:</strong> Solo 36 item (FISSO)</small>
                  <small class="d-block text-warning"><i class="fas fa-exclamation-triangle me-1"></i><strong>Sotto-tipo OBBLIGATORIO</strong> (11 opzioni)</small>
                </div>
              </div>
            </div>
          </div>

          <p>Se selezioni <strong>Intervistatore</strong> o <strong>Proxy</strong>, appare un dropdown obbligatorio per il sotto-tipo.</p>

          <h3>Invio e Auto-Login</h3>
          <ol>
            <li>Click <strong>"Registrati"</strong></li>
            <li>Validazione server-side (unicità, constraint)</li>
            <li>Se OK: <strong>Auto-login immediato</strong> → redirect a Dashboard/Questionario</li>
            <li>Se errore: messaggio dettagliato (es. "Email già associata")</li>
          </ol>

          <div class="alert alert-success">
            <strong>Completato!</strong> Account creato con tipo utente, ruoli Keycloak assegnati, utilizzabile subito.
          </div>
        `
      },
      {
        id: 'login',
        title: 'Accesso (Login) e Sessione',
        icon: 'fas fa-sign-in-alt',
        keywords: ['login', 'accesso', 'autenticazione', 'credenziali', 'password', 'sessione', 'jwt', 'keycloak'],
        content: `
          <h2>Accesso al Sistema e Gestione Sessione</h2>

          <h3>Pagina di Login</h3>
          <p>URL: <code>https://localhost/login</code></p>
          <ul>
            <li><strong>Username</strong> + <strong>Password</strong></li>
            <li><strong>"Password dimenticata?"</strong> → Reset via email (token 24h)</li>
            <li><strong>"Nuova registrazione"</strong> → Form registrazione con tipo utente</li>
            <li>Messaggio successo post-registrazione (banner verde)</li>
          </ul>

          <h3>Autenticazione Keycloak (SSO)</h3>
          <ul>
            <li>Realm: <code>whodas-realm</code></li>
            <li>Client: <code>whodas20-client</code> (confidential)</li>
            <li>Flow: Direct Access Grants (ROPC) + Standard Flow</li>
            <li>LDAP Federation: <code>ldap://ldap:389</code> (ou=users,dc=whodascompany,dc=local)</li>
          </ul>

          <h3>JWT Token e Claims Custom</h3>
          <p>Al login, Keycloak restituisce access_token (1h) + refresh_token (30gg con "Ricordami").</p>
          <p><strong>Claims custom nel token:</strong></p>
          <pre class="bg-light p-3 rounded"><code>{
  "sub": "uuid",
  "preferred_username": "mario.rossi",
  "given_name": "Mario",
  "family_name": "Rossi",
  "email": "mario@rossi.it",
  "realm_access": { "roles": ["user", "interviewer"] },
  "user_type": "UTENTE_INTERVISTATORE",
  "interviewer_type": "Medico (Commissione INPS)",
  "proxy_type": null
}</code></pre>

          <h3>Profilo Utente Frontend</h3>
          <p>Dopo login, il frontend fa fetch automatico a <code>GET /api/v1/registration/me?username=X</code> per ottenere profilo completo:</p>
          <pre class="bg-light p-3 rounded"><code>{
  "username": "mario.rossi",
  "firstName": "Mario",
  "lastName": "Rossi",
  "email": "mario@rossi.it",
  "userType": "UTENTE_INTERVISTATORE",
  "interviewerType": "Medico (Commissione INPS)",
  "proxyType": null,
  "roles": ["user", "interviewer"]
}</code></pre>

          <h3>Storage Locale (localStorage)</h3>
          <ul>
            <li><code>auth_token</code>: JWT access token</li>
            <li><code>auth_user</code>: Oggetto AuthUser completo (con userType, interviewerType, proxyType)</li>
            <li><code>auth_username</code>: Username per Basic Auth header</li>
          </ul>

          <h3>Gestione Sessione</h3>
          <ul>
            <li><strong>Access token:</strong> 1 ora, auto-refresh 5 min prima scadenza</li>
            <li><strong>Refresh token:</strong> 30 giorni (se "Ricordami"), altrimenti session-only</li>
            <li><strong>Timeout inattività:</strong> 30 min (configurabile)</li>
            <li><strong>Logout:</strong> Pulizia localStorage + redirect /login</li>
          </ul>

          <h3>Errori Comuni</h3>
          <table class="table table-bordered table-sm">
            <thead><tr><th>Errore</th><th>Causa</th><th>Soluzione</th></tr></thead>
            <tbody>
              <tr><td>Credenziali non valide</td><td>Username/password errati</td><td>Verifica maiuscole, riprova, o "Password dimenticata"</td></tr>
              <tr><td>Account bloccato</td><td>Troppi tentativi falliti</td><td>Attendi 15 min o contatta admin</td></tr>
              <tr><td>Sessione scaduta</td><td>Inattività > 1h</td><td>Rifai login (bozze DRAFT salvate)</td></tr>
              <tr><td>Redirect loop login</td><td>Cache/cookie corrotti</td><td>Pulisci cache, modalità incognito, verifica orario sistema</td></tr>
            </tbody>
          </table>

          <div class="alert alert-warning">
            <strong>Sicurezza:</strong> Non condividere credenziali. Logout esplicito su postazioni condivise.
          </div>
        `
      },
      {
        id: 'dashboard',
        title: 'Dashboard per Ruolo',
        icon: 'fas fa-tachometer-alt',
        keywords: ['dashboard', 'home', 'panoramica', 'statistiche', 'ruolo', 'autonomo', 'intervistatore', 'proxy'],
        content: `
          <h2>Dashboard - Differenze per Tipologia Utente</h2>

          <h3>UTENTE_AUTONOMO</h3>
          <div class="alert alert-info">
            <strong>Menu laterale:</strong> Solo <strong>Manuale</strong> e <strong>Questionario</strong> (Dashboard nascosta)
          </div>
          <ul>
            <li>Accesso diretto a <code>/questionario</code> dopo login</li>
            <li>Nessuna statistica aggregata visibile</li>
            <li>Dati filtrati automaticamente: <strong>solo propri assessment/report</strong></li>
            <li>Filtro lato client su <code>registeredUserUid</code> (fallback se backend non filtra)</li>
          </ul>

          <h3>UTENTE_INTERVISTATORE / UTENTE_PROXY</h3>
          <div class="alert alert-success">
            <strong>Accesso completo</strong> a tutte le sezioni e statistiche globali
          </div>
          <h4>Widget Dashboard</h4>
          <ul>
            <li><strong>Statistiche Pazienti/Richiedenti:</strong> Totali, nuovi mese, in carico</li>
            <li><strong>Assessment Recenti:</strong> Ultimi 5 creati/completati (tutti)</li>
            <li><strong>Certificati in Scadenza:</strong> Alert <30/15/7 giorni</li>
            <li><strong>Notifiche Non Lette:</strong> Badge real-time (campanella navbar)</li>
            <li><strong>Azioni Rapide:</strong> "Nuovo Paziente/Richiedente", "Nuovo Assessment", "Upload Documento"</li>
          </ul>

          <h3>Navigazione</h3>
          <ul>
            <li>Logo WHODAS 2.0 (top-left sidebar) → Dashboard</li>
            <li>Menu laterale adattivo per tipologia</li>
            <li>Navbar top: utente, tipo utente (badge), notifiche, logout</li>
          </ul>

          <h3>Badge Tipo Utente (Navbar)</h3>
          <p>Nella navbar in alto a destra appare un badge colorato:</p>
          <ul>
            <li><span class="badge bg-primary">Utente Autonomo</span> (blu)</li>
            <li><span class="badge bg-success">Utente Intervistatore</span> (verde)</li>
            <li><span class="badge bg-info">Utente Proxy</span> (azzurro)</li>
          </ul>
          <p>Click sul nome utente → Profilo (mostra tipo, sotto-tipo, ruoli)</p>
        `
      },
      {
        id: 'pazienti-richiedenti',
        title: 'Gestione Pazienti / Richiedenti',
        icon: 'fas fa-users',
        keywords: ['pazienti', 'richiedenti', 'anagrafica', 'crud', 'ricerca', 'codice fiscale', 'label dinamico'],
        content: `
          <h2>Gestione Pazienti (Intervistatore) / Richiedenti (Proxy, Autonomo)</h2>
          <p><strong>Terminologia adattiva:</strong> L'interfaccia usa "Paziente" per Intervistatore, "Richiedente" per Proxy e Autonomo.</p>

          <h3>Elenco (Pazienti / Richiedenti)</h3>
          <ul>
            <li>Tabella paginata, ordinabile per colonna (click header)</li>
            <li>Ricerca full-text: Cognome, Nome, Codice Fiscale</li>
            <li>Filtro stato: Attivo / Archiviato</li>
            <li>Esporta CSV/Excel</li>
            <li>Azioni per riga:</li>
          </ul>
          <table class="table table-bordered table-sm">
            <thead><tr><th>Azione</th><th>Intervistatore</th><th>Proxy</th><th>Autonomo</th></tr></thead>
            <tbody>
              <tr><td>Visualizza dettaglio</td><td>✅</td><td>✅</td><td>❌ (solo proprio)</td></tr>
              <tr><td>Modifica</td><td>✅</td><td>✅</td><td>❌</td></tr>
              <tr><td>Nuovo Assessment</td><td>✅</td><td>✅</td><td>✅ (auto)</td></tr>
              <tr><td>Documenti</td><td>✅</td><td>✅</td><td>❌</td></tr>
              <tr><td>Certificati</td><td>✅</td><td>✅</td><td>❌</td></tr>
              <tr><td>Elimina (soft)</td><td>✅</td><td>✅</td><td>❌</td></tr>
            </tbody>
          </table>

          <h3>Nuovo Paziente / Richiedente</h3>
          <p>Accesso: Menu → Pazienti/Richiedenti → "Nuovo"</p>
          <table class="table table-bordered table-sm">
            <thead><tr><th>Campo</th><th>Obbligatorio</th><th>Validazione</th></tr></thead>
            <tbody>
              <tr><td>Nome</td><td>Sì</td><td>Solo lettere, max 100</td></tr>
              <tr><td>Cognome</td><td>Sì</td><td>Solo lettere, max 100</td></tr>
              <tr><td>Codice Fiscale</td><td>Sì</td><td>16 char, algoritmo CIN, <strong>univoco</strong></td></tr>
              <tr><td>Data Nascita</td><td>Sì</td><td>Date picker, non futura</td></tr>
              <tr><td>Luogo Nascita</td><td>No</td><td>Testo libero</td></tr>
              <tr><td>Sesso</td><td>Sì</td><td>M/F</td></tr>
              <tr><td>Indirizzo</td><td>No</td><td>Testo libero</td></tr>
              <tr><td>Telefono</td><td>No</td><td>Formato italiano</td></tr>
              <tr><td>Email</td><td>No</td><td>Formato email valido</td></tr>
              <tr><td>Condizione Sanitaria</td><td>No</td><td>Note cliniche</td></tr>
              <tr><td>Note</td><td>No</td><td>Testo libero</td></tr>
            </tbody>
          </table>
          <p><strong>Validazione real-time:</strong> CF ed Email verificati per unicità su blur (modal avviso se duplicati).</p>

          <h3>Dettaglio Paziente / Richiedente</h3>
          <ul>
            <li>Scheda anagrafica completa</li>
            <li><strong>Storico Assessment</strong> con link diretto</li>
            <li>Certificati emessi</li>
            <li>Documenti caricati</li>
            <li>Azioni: Modifica, Elimina (soft), Nuovo Assessment</li>
          </ul>

          <h3>UTENTE_AUTONOMO - Caso Speciale</h3>
          <ul>
            <li>Non accede alla lista Pazienti/Richiedenti</li>
            <li>Mapping 1:1 <code>utente ↔ richiedente</code> via <code>registeredUserUid</code></li>
            <li>Auto-creazione/ricerca paziente all'avvio questionario</li>
            <li>Vede solo i propri dati (filtro backend + fallback frontend)</li>
          </ul>

          <div class="alert alert-info">
            <strong>Integrità:</strong> Impossibile eliminare entità con assessment, certificati o documenti associati.
          </div>
        `
      },
      {
        id: 'questionario-assessment',
        title: 'Questionario e Assessment',
        icon: 'fas fa-clipboard-list',
        keywords: ['questionario', 'assessment', 'whodas', '36 item', '12 item', 'domini', 'punteggio', 'compilazione', 'modalità', 'autosomministrato', 'intervistatore', 'proxy'],
        content: `
          <h2>Questionario WHODAS 2.0 - Somministrazione per Tipologia</h2>

          <h3>Modalità di Somministrazione</h3>
          <table class="table table-bordered table-sm">
            <thead class="table-light">
              <tr><th>Modalità</th><th>Codice UI</th><th>compileTypeId</th><th>Item</th><th>Descrizione</th><th>Utenti</th></tr>
            </thead>
            <tbody>
              <tr><td><strong>Autosomministrato 36</strong></td><td>self-36</td><td><strong>2</strong></td><td>36</td><td>Completo, paziente compila da solo</td><td>Autonomo</td></tr>
              <tr><td><strong>Autosomministrato 12</strong></td><td>self-12</td><td><strong>5</strong></td><td>12</td><td>Breve (screening), paziente compila da solo</td><td>Autonomo</td></tr>
              <tr><td><strong>Intervistatore 36</strong></td><td>interviewer-36</td><td><strong>7</strong> (12+24)</td><td>36</td><td>Completo, operatore guida (12+24 item)</td><td>Intervistatore</td></tr>
              <tr><td><strong>Intervistatore 12</strong></td><td>interviewer-12</td><td><strong>4</strong></td><td>12</td><td>Breve, operatore guida</td><td>Intervistatore</td></tr>
              <tr><td><strong>Proxy 36</strong></td><td>proxy-36</td><td><strong>3</strong></td><td>36</td><td>Completo, familiare/caregiver compila</td><td><strong>Solo Proxy</strong></td></tr>
            </tbody>
          </table>

          <h3>Flusso per Tipologia Utente</h3>

          <h4>UTENTE_AUTONOMO</h4>
          <ol>
            <li>Menu → <strong>Questionario</strong> (o auto-redirect post-login)</li>
            <li>Sistema auto-crea/cerca <strong>Richiedente 1:1</strong> (via registeredUserUid)</li>
            <li>Skip selezione paziente → Direttamente <strong>selezione item count</strong>: 12 o 36</li>
            <li>compileTypeId: <strong>5 (12)</strong> o <strong>2 (36)</strong></li>
            <li>Compilazione guidata step-by-step (1 item/schermata)</li>
            <li>Salvataggio auto bozza (DRAFT) → Finalizza (COMPLETED)</li>
          </ol>

          <h4>UTENTE_INTERVISTATORE</h4>
          <ol>
            <li>Menu → <strong>Questionario</strong> → <strong>Nuovo Assessment</strong></li>
            <li>Seleziona <strong>Paziente</strong> dall'elenco (ricerca CF/cognome)</li>
            <li><strong>Auto-mode: Interviewer</strong> → Selezione item count: 12 o 36</li>
            <li>compileTypeId: <strong>4 (12)</strong> o <strong>7 (36=12+24)</strong></li>
            <li>Compilazione per conto paziente</li>
            <li>Salvataggio con <code>mode='interviewer'</code>, <code>interviewerType</code> da profilo</li>
          </ol>

          <h4>UTENTE_PROXY</h4>
          <ol>
            <li>Menu → <strong>Questionario</strong> → <strong>Nuovo Assessment</strong></li>
            <li>Seleziona <strong>Richiedente</strong> dall'elenco</li>
            <li><strong>Auto-mode: Proxy</strong> → <strong>Solo 36 item (FISSO)</strong></li>
            <li>compileTypeId: <strong>3</strong></li>
            <li>Compilazione per conto richiedente</li>
            <li>Salvataggio con <code>mode='proxy'</code>, <code>proxyType</code> da profilo</li>
          </ol>

          <h3>Two-Step Type Selector (UI)</h3>
          <p>Per Intervistatore (e fallback):</p>
          <ol>
            <li><strong>Step 1:</strong> Modalità (Autosomministrato / Intervistatore / Proxy)</li>
            <li><strong>Step 2:</strong> Numero item (12 / 36) — <em>Proxy solo 36</em></li>
          </ol>

          <h3>Somministrazione Runner</h3>
          <ul>
            <li>Navigazione step-by-step (1 item per schermata)</li>
            <li>Barra progresso visiva (1-36 o 1-12)</li>
            <li>Scala Likert 0-4 per item:
              <ul>
                <li>0 = Nessuna difficoltà</li>
                <li>1 = Leggera</li>
                <li>2 = Moderata</li>
                <li>3 = Grave</li>
                <li>4 = Estrema / Impossibile</li>
              </ul>
            </li>
            <li>Campo "Giorni" opzionale (frequenza)</li>
            <li>Note libere per item</li>
            <li>Salvataggio automatico bozza (DRAFT)</li>
            <li>Navigazione: Avanti/Indietro, Salta a item, Scorciatoie tastiera (0-4, ←/→)</li>
            <li>Branching Dominio 5 (Attività vita): Lavoro/Studio → item extra se Sì</li>
          </ul>

          <h3>6 Domini WHODAS 2.0</h3>
          <table class="table table-bordered table-sm">
            <thead><tr><th>Dominio</th><th>Item</th><th>Descrizione</th></tr></thead>
            <tbody>
              <tr><td>D1 - Cognizione</td><td>6</td><td>Concentrazione, memoria, risoluzione problemi, apprendimento</td></tr>
              <tr><td>D2 - Mobilità</td><td>5</td><td>Spostarsi, stare in piedi, camminare, salire scale</td></tr>
              <tr><td>D3 - Cura di sé</td><td>4</td><td>Lavarsi, vestirsi, mangiare, igiene personale</td></tr>
              <tr><td>D4 - Relazioni</td><td>5</td><td>Interazioni sociali, relazioni familiari/amichevoli</td></tr>
              <tr><td>D5 - Attività vita</td><td>8</td><td>Lavoro, studio, faccende domestiche, ruolo sociale (+ branching)</td></tr>
              <tr><td>D6 - Partecipazione</td><td>8</td><td>Comunità, barriere ambientali, dignità, discriminazione</td></tr>
            </tbody>
          </table>

          <h3>Calcolo Punteggi e Interpretazione</h3>
          <ul>
            <li>Punteggio grezzo dominio: somma item (0-4) → scala 0-100</li>
            <li>Punteggio globale: media pesata 6 domini</li>
            <li>Interpretazione automatica:
              <ul>
                <li>0-4% = <span class="badge bg-success">NONE</span> (nessuna disabilità)</li>
                <li>5-24% = <span class="badge bg-info">MILD</span> (lieve)</li>
                <li>25-49% = <span class="badge bg-warning">MODERATE</span> (moderata)</li>
                <li>50-74% = <span class="badge bg-orange">SEVERE</span> (grave)</li>
                <li>75-100% = <span class="badge bg-danger">EXTREME</span> (estrema)</li>
              </ul>
            </li>
          </ul>

          <h3>Stati Assessment</h3>
          <ul>
            <li><span class="badge bg-secondary">DRAFT</span>: In compilazione, modificabile, salvataggio auto</li>
            <li><span class="badge bg-success">COMPLETED</span>: Finalizzato, genera certificato PDF automatico</li>
            <li><strong>Riprendi bozza:</strong> Click su assessment DRAFT → "Riprendi"</li>
            <li><strong>Elimina bozza:</strong> Solo DRAFT, conferma modal</li>
          </ul>

          <h3>Template Vuoti (Download)</h3>
          <p>Menu Questionario → "Modelli" → Seleziona versione (7 tipi) → Download PDF vuoto per stampa cartacea.</p>

          <div class="alert alert-success">
            <strong>Completamento:</strong> Al click "Finalizza", assessment → COMPLETED, certificato generato in background, notifiche inviate.
          </div>
        `
      },
      {
        id: 'documenti',
        title: 'Gestione Documenti',
        icon: 'fas fa-file-lines',
        keywords: ['documenti', 'upload', 'download', 'ocr', 'import', 'export', 'storico', 'paziente', 'richiedente'],
        content: `
          <h2>Gestione Documenti - Per Tipologia Utente</h2>

          <h3>Permessi per Tipologia</h3>
          <table class="table table-bordered table-sm">
            <thead><tr><th>Operazione</th><th>Intervistatore</th><th>Proxy</th><th>Autonomo</th></tr></thead>
            <tbody>
              <tr><td>Upload (per paziente/richiedente)</td><td>✅</td><td>✅</td><td>❌</td></tr>
              <tr><td>Download</td><td>✅</td><td>✅</td><td>❌</td></tr>
              <tr><td>Storico versioni</td><td>✅</td><td>✅</td><td>❌</td></tr>
              <tr><td>Eliminazione (soft)</td><td>✅</td><td>✅</td><td>❌</td></tr>
              <tr><td>Template vuoto</td><td>✅</td><td>✅</td><td>❌</td></tr>
            </tbody>
          </table>

          <h3>Categorie Documento</h3>
          <ul>
            <li><strong>Referto medico</strong> (PDF, JPG, PNG)</li>
            <li><strong>Documento identità</strong> (PDF, JPG, PNG)</li>
            <li><strong>Consenso informato</strong> (PDF)</li>
            <li><strong>Altro</strong> (max 10MB per file)</li>
          </ul>

          <h3>Upload Documento</h3>
          <ol>
            <li>Menu → <strong>Documenti</strong> → <strong>Nuovo</strong></li>
            <li>Seleziona <strong>Paziente/Richiedente</strong></li>
            <li>Scegli <strong>Categoria</strong></li>
            <li>Drag & drop o click per selezione multipla</li>
            <li>Descrizione opzionale</li>
            <li><strong>Carica</strong> → Validazione tipo/dimensione → Salvataggio</li>
          </ol>

          <h3>OCR ed Estrazione Dati</h3>
          <ul>
            <li>Motore OCR integrato per immagini/scannerizzati</li>
            <li>Estrazione automatica: anagrafica, CF, date, punteggi WHODAS</li>
            <li>Affidabilità per campo (0-100%)</li>
            <li>Revisione manuale prima conferma</li>
            <li>Creazione auto paziente/assessment se dati completi</li>
          </ul>

          <h3>Download Documenti</h3>
          <ul>
            <li>Filtri: Paziente/Richiedente, Categoria, Data, Stato</li>
            <li>Download singolo o multiplo (ZIP)</li>
            <li>Log download per audit trail</li>
          </ul>

          <h3>Storico Import/Export</h3>
          <ul>
            <li>Tabella: Filename, Paziente/Richiedente, Assessment, Metodo, Stato, Data</li>
            <li>Stati: <span class="badge bg-primary">PENDING</span> <span class="badge bg-success">COMPLETED</span> <span class="badge bg-danger">FAILED</span> <span class="badge bg-warning">REVIEW</span></li>
            <li>Dettaglio: Testo estratto, campi riconosciuti, item WHODAS identificati</li>
            <li>Rielaborazione OCR per falliti</li>
          </ul>

          <div class="alert alert-info">
            <strong>Privacy:</strong> Documenti memorizzati protetti, accessibili solo utenti autorizzati. Label "Paziente"/"Richiedente" adattiva.
          </div>
        `
      },
      {
        id: 'certificati',
        title: 'Certificati WHODAS',
        icon: 'fas fa-certificate',
        keywords: ['certificati', 'pdf', 'generazione', 'firma', 'stampa', 'validità', 'scadenza', 'revoca'],
        content: `
          <h2>Gestione Certificati WHODAS 2.0</h2>

          <h3>Generazione Automatica</h3>
          <ul>
            <li>Attivata al completamento assessment (status COMPLETED)</li>
            <li>Generazione automatica documento PDF ufficiale</li>
            <li>Numerazione progressiva univoca per anno</li>
            <li>Validità standard: 12 mesi dalla data emissione</li>
          </ul>

          <h3>Contenuto Certificato</h3>
          <ul>
            <li>Intestazione ufficiale WHODAS 2.0</li>
            <li>Dati anagrafici (nome, cognome, CF, data nascita)</li>
            <li>Tipo compilazione, lingua, data assessment, intervistatore/proxy (se applicabile)</li>
            <li>Punteggi 6 domini (0-100) + punteggio globale</li>
            <li>Interpretazione: NONE / MILD / MODERATE / SEVERE / EXTREME</li>
            <li>Ente certificatore, medico firmatario, timbro digitale</li>
            <li>QR code verifica autenticità (opzionale)</li>
          </ul>

          <h3>Gestione</h3>
          <ul>
            <li>Elenco con filtri: Paziente/Richiedente, Stato, Data emissione, Scadenza</li>
            <li>Stati: <span class="badge bg-success">VALIDO</span> <span class="badge bg-warning">IN SCADENZA</span> (<30gg) <span class="badge bg-danger">SCADUTO</span> <span class="badge bg-secondary">REVOCATO</span></li>
            <li>Azioni: <strong>Visualizza PDF</strong>, <strong>Download</strong>, <strong>Stampa</strong>, <strong>Revoke</strong> (solo admin)</li>
            <li>Rigenerazione se dati assessment modificati</li>
          </ul>

          <h3>Notifiche Automatiche</h3>
          <ul>
            <li>Email a paziente/medico all'emissione</li>
            <li>Alert 30/15/7 giorni prima scadenza</li>
            <li>Notifica in-app (badge navbar) per certificati in scadenza</li>
          </ul>

          <div class="alert alert-success">
            <strong>Standard:</strong> Certificati conformi specifiche WHO WHODAS 2.0, legalmente validi scopi amministrativi/sanitari.
          </div>
        `
      },
      {
        id: 'report-whodas',
        title: 'Report WHODAS (Analytics)',
        icon: 'fas fa-chart-bar',
        keywords: ['report', 'analytics', 'statistiche', 'whodas report', 'filtri', 'export', 'dashboard'],
        content: `
          <h2>Report WHODAS - Analisi Aggregata</h2>
          <p>Disponibile per <strong>Intervistatore</strong> e <strong>Proxy</strong> (Menu → Report WHODAS).</p>

          <h3>Filtri Disponibili</h3>
          <ul>
            <li>Numero Report</li>
            <li>Nome Paziente/Richiedente</li>
            <li>Codice Fiscale</li>
            <li>Assessment ID</li>
            <li>Data Somministrazione (range From/To)</li>
            <li><strong>Tipo Utente</strong> (Autonomo/Intervistatore/Proxy) — <em>NUOVO v3.0.1</em></li>
            <li><strong>Sotto-tipo</strong> (Intervistatore/Proxy) — <em>NUOVO v3.0.1</em></li>
            <li>Modalità (36/12 item)</li>
          </ul>

          <h3>Visualizzazioni</h3>
          <ul>
            <li>Tabella paginata, ordinabile, esportabile (CSV/Excel/PDF)</li>
            <li>Grafici: Trend punteggi nel tempo, Distribuzione domini, Confronto percentili</li>
            <li>Statistiche per intervistatore/proxy (top performer, carico lavoro)</li>
          </ul>

          <h3>Creazione Report Manuale</h3>
          <ol>
            <li>Click "Nuovo Report"</li>
            <li>Seleziona Assessment → Auto-popola dati</li>
            <li>Completa campi opzionali</li>
            <li>Salva → Report numerato, archiviato</li>
          </ul>

          <div class="alert alert-info">
            <strong>UTENTE_AUTONOMO:</strong> Non accede a questa sezione (menu nascosto).
          </div>
        `
      },
      {
        id: 'notifiche',
        title: 'Sistema Notifiche',
        icon: 'fas fa-bell',
        keywords: ['notifiche', 'campanella', 'badge', 'tempo reale', 'real-time', 'email', 'scadenza'],
        content: `
          <h2>Sistema Notifiche Real-Time</h2>

          <h3>Navbar - Campanella</h3>
          <ul>
            <li>Icona <i class="fas fa-bell"></i> top-right (sempre visibile se autenticato)</li>
            <li>Badge rosso: <strong>conteggio non lette</strong> (aggiornato real-time)</li>
            <li>Click → Dropdown: ultime 5 non lette</li>
            <li>Azioni dropdown: Marca letta, Elimina, <strong>Marca tutte lette</strong>, "Gestisci" → pagina completa</li>
          </ul>

          <h3>Pagina Notifiche Completa</h3>
          <ul>
            <li>Tabella paginata, filtri: Tipo, Stato, Data range</li>
            <li>Stati: <span class="badge bg-primary">SPEDITO</span> <span class="badge bg-success">LETTO</span> <span class="badge bg-warning">MODIFICATO</span> <span class="badge bg-danger">CANCELLATO</span></li>
            <li>Azioni bulk: Marca tutte lette, Elimina selezionate</li>
            <li>Dettaglio click: Modal contenuto completo</li>
          </ul>

          <h3>Tipi Notifica e Canali</h3>
          <table class="table table-bordered table-sm">
            <thead><tr><th>Tipo</th><th>Trigger</th><th>Canale</th></tr></thead>
            <tbody>
              <tr><td>Assessment completato</td><td>Assessment → COMPLETED</td><td>In-app + Email</td></tr>
              <tr><td>Certificato generato</td><td>Certificato creato</td><td>In-app + Email</td></tr>
              <tr><td>Certificato in scadenza</td><td>30/15/7 giorni prima</td><td>In-app + Email</td></tr>
              <tr><td>Nuovo paziente/richiedente assegnato</td><td>Admin assegna</td><td>In-app</td></tr>
              <tr><td>Documento elaborato (OCR)</td><td>OCR completato</td><td>In-app</td></tr>
              <tr><td>Sistema</td><td>Manutenzione, aggiornamenti</td><td>In-app + Email</td></tr>
            </tbody>
          </table>

          <h3>Real-Time</h3>
          <ul>
            <li>Connessione persistente per notifiche istantanee</li>
            <li>Riconnessione automatica se disconnessione</li>
            <li>Chiusura automatica al logout</li>
          </ul>
        `
      },
      {
        id: 'utenti-admin',
        title: 'Gestione Utenti (Solo Admin)',
        icon: 'fas fa-users-cog',
        keywords: ['utenti', 'admin', 'gestione', 'ruoli', 'abilitazione', 'disabilitazione', 'reset password', 'tipo utente'],
        content: `
          <h2>Gestione Utenti - Solo Amministratori</h2>
          <p>Menu → <strong>Utenti</strong> (visibile solo se ruolo <code>admin</code> in Keycloak)</p>

          <h3>Funzionalità</h3>
          <ul>
            <li>Elenco utenti con paginazione e ricerca (username, email, nome, cognome)</li>
            <li>Stato account: <span class="badge bg-success">ATTIVO</span> <span class="badge bg-warning">SCADUTO</span> <span class="badge bg-danger">CANCELLATO</span></li>
            <li>Sorgente: <span class="badge bg-info">Aziendale</span> (federati LDAP) / <span class="badge bg-primary">Locale</span> (self-service)</li>
            <li><strong>Tipo Utente:</strong> Visualizzazione e modifica <code>user_type</code>, <code>interviewer_type</code>, <code>proxy_type</code></li>
            <li>Azioni: <strong>Visualizza dettagli</strong>, <strong>Disabilita/Abilita</strong>, <strong>Reset Password</strong>, <strong>Elimina (soft)</strong></li>
            <li>Visualizzazione ruoli Keycloak assegnati</li>
            <li>Link diretto console Keycloak admin</li>
          </ul>

          <h3>Modifica Tipo Utente (Admin)</h3>
          <ol>
            <li>Click "Modifica" su riga utente</li>
            <li>Seleziona nuovo <code>user_type</code>: AUTONOMO / INTERVISTATORE / PROXY</li>
            <li>Se INTERVISTATORE/PROXY → Campo sotto-tipo obbligatorio</li>
            <li>Salva → Ruoli Keycloak aggiornati automaticamente</li>
          </ol>

          <h3>Reset Password Admin</h3>
          <ul>
            <li>Genera token temporaneo (validità 24h)</li>
            <li>Invia email con link reset univoco</li>
            <li>Utente imposta nuova password (policy: min 8 char, maiuscola, numero, speciale)</li>
          </ul>

          <div class="alert alert-warning">
            <strong>Attenzione:</strong> Disabilitazione utente revoca accesso immediato: scollegato alla prossima azione.
          </div>
        `
      },
      {
        id: 'password',
        title: 'Recupero e Reset Password',
        icon: 'fas fa-key',
        keywords: ['password', 'recupero', 'reset', 'dimenticata', 'token', 'email', 'policy'],
        content: `
          <h2>Recupero e Reset Password Self-Service</h2>

          <h3>Flusso "Password Dimenticata"</h3>
          <ol>
            <li>Pagina login → Click <strong>"Password dimenticata?"</strong></li>
            <li>Inserimento <strong>username</strong> o <strong>email</strong> registrata</li>
            <li>Sistema verifica esistenza → Invia email con link univoco</li>
            <li>Link reset univoco via email (validità 24 ore)</li>
            <li>Pagina reset: Inserimento <strong>nuova password</strong> (2x conferma)</li>
            <li>Validazione policy: <strong>min 8 char, 1 maiuscola, 1 numero, 1 speciale</strong></li>
            <li>Conferma → Login automatico con nuove credenziali</li>
          </ol>

          <h3>Token Reset Password</h3>
          <ul>
            <li>Memorizzato protetto (hash, non plain text)</li>
            <li>Utilizzabile una sola volta</li>
            <li>Scadenza automatica: 24 ore</li>
            <li>Limite richieste: max 3/ora per email</li>
          </ul>

          <h3>Cambio Password da Loggato</h3>
          <p>Non ancora implementato in UI. Attualmente solo tramite admin o flusso "dimenticata". Previsto roadmap.</p>

          <div class="alert alert-info">
            <strong>Policy Password:</strong> Min 8 caratteri, almeno 1 maiuscola, 1 minuscola, 1 numero, 1 carattere speciale (!@#$%^&*).
          </div>
        `
      },
      {
        id: 'sicurezza',
        title: 'Sicurezza e Privacy (GDPR)',
        icon: 'fas fa-shield-alt',
        keywords: ['sicurezza', 'privacy', 'gdpr', 'crittografia', 'token', 'sessione', 'logout', 'audit', 'diritto'],
        content: `
          <h2>Sicurezza, Privacy e GDPR Compliance</h2>

          <h3>Autenticazione e Autorizzazione</h3>
          <ul>
            <li>SSO Keycloak 23 (OIDC, SAML 2.0)</li>
            <li>Federazione LDAP aziendale (read-only)</li>
            <li>JWT RS256 (access token 1h, refresh 30gg)</li>
            <li>Ruoli: <code>user</code> (base), <code>interviewer</code>, <code>proxy</code>, <code>admin</code></li>
            <li>Claim custom: <code>user_type</code>, <code>interviewer_type</code>, <code>proxy_type</code></li>
          </ul>

          <h3>Protezione Dati e Trasporto</h3>
          <ul>
            <li>HTTPS/TLS 1.2+ obbligatorio (certificato auto-firmato dev)</li>
            <li>Password: Hash bcrypt (cost 10), mai in chiaro</li>
            <li>CORS: Solo <code>https://localhost</code></li>
            <li>CSP: <code>default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';</code></li>
            <li>Security Headers: HSTS, X-Frame-Options DENY, X-Content-Type-Options nosniff</li>
            <li>XSS Protection: Sanitizzazione input, Angular built-in</li>
            <li>CSRF: Token sincronizzati (Angular HttpClient)</li>
          </ul>

          <h3>Audit Trail</h3>
          <ul>
            <li>Tutte operazioni CRUD tracciate: utente, timestamp, azione, entità, IP</li>
            <li>Log accessi: login, logout, tentativi falliti, reset password</li>
            <li>Log sensibili: Visualizzazione certificati, download documenti, export dati</li>
          </ul>

          <h3>GDPR - Diritti Interessato</h3>
          <table class="table table-bordered table-sm">
            <thead><tr><th>Diritto</th><th>Implementazione</th></tr></thead>
            <tbody>
              <tr><td>Accesso (Art. 15)</td><td>Export dati utente (JSON/PDF) da profilo / admin</td></tr>
              <tr><td>Rettifica (Art. 16)</td><td>Modifica profilo utente / admin</td></tr>
              <tr><td>Cancellazione (Art. 17)</td><td>Soft delete (status CANCELLATO), anonimizzazione dati</td></tr>
              <tr><td>Limitazione (Art. 18)</td><td>Disabilitazione account (revoca accesso)</td></tr>
              <tr><td>Portabilità (Art. 20)</td><td>Export assessment/certificati/documenti (PDF/CSV)</td></tr>
              <tr><td>Opposizione (Art. 21)</td><td>Opt-out notifiche marketing, limitazione profiling</td></tr>
            </tbody>
          </table>

          <h3>Data Retention</h3>
          <ul>
            <li>Dati clinici (assessment, certificati): Default 10 anni</li>
            <li>Documenti: Default 10 anni</li>
            <li>Log audit: Default 7 anni</li>
            <li>Notifiche: Default 2 anni</li>
            <li>Configurabile per tipo dato via admin</li>
          </ul>

          <h3>Best Practices Utente</h3>
          <ul>
            <li>Password uniche, complesse, non riutilizzate</li>
            <li>Non condividere credenziali (personali e non cedibili)</li>
            <li>Logout esplicito su postazioni condivise</li>
            <li>Segnala accessi sospetti ad admin immediatamente</li>
            <li>Mantieni email/telefono aggiornati per notifiche</li>
            <li>Non aprire link sospetti in email "WHODAS"</li>
          </ul>
        `
      },
      {
        id: 'risoluzione-problemi',
        title: 'Risoluzione Problemi (FAQ)',
        icon: 'fas fa-tools',
        keywords: ['problemi', 'errori', 'troubleshooting', 'faq', 'assistenza', 'supporto', 'contatto'],
        content: `
          <h2>Risoluzione Problemi Comuni - FAQ</h2>

          <h3>Accesso e Login</h3>
          <table class="table table-bordered table-sm">
            <thead><tr><th>Problema</th><th>Soluzione</th></tr></thead>
            <tbody>
              <tr><td>"Credenziali non valide" ma sono corrette</td><td>Verifica Caps Lock, prova "Password dimenticata", contatta admin se account bloccato</td></tr>
              <tr><td>Redirect continuo a login</td><td>Pulisci cache/cookie browser, prova incognito, verifica orario sistema (sync NTP)</td></tr>
              <tr><td>Token scaduto durante lavoro</td><td>Normale dopo 1h inattività: rifai login, bozze DRAFT salvate automaticamente</td></tr>
              <tr><td>Non vedo menu Pazienti/Questionari</td><td>Verifica tipo utente: <strong>Autonomo ha menu ridotto</strong> (solo Manuale + Questionario)</td></tr>
            </tbody>
          </table>

          <h3>Registrazione e Tipo Utente</h3>
          <table class="table table-bordered table-sm">
            <thead><tr><th>Problema</th><th>Soluzione</th></tr></thead>
            <tbody>
              <tr><td>"Email già associata"</td><td>Usa altra email o recupera credenziali esistenti</td></tr>
              <tr><td>"CF già esistente"</td><td>Verifica CF, contatta admin se errore sistema</td></tr>
              <tr><td>Non posso selezionare sotto-tipo</td><td>Devi prima selezionare tipo utente (Intervistatore o Proxy)</td></tr>
              <tr><td>Errore "Seleziona tipo utente"</td><td>Obbligatorio: clicca su una delle 3 carte prima di inviare</td></tr>
            </tbody>
          </table>

          <h3>Questionario e Assessment</h3>
          <table class="table table-bordered table-sm">
            <thead><tr><th>Problema</th><th>Soluzione</th></tr></thead>
            <tbody>
              <tr><td>Item non salvati</td><td>Verifica connessione, salvataggio auto ogni cambio; ricarica pagina</td></tr>
              <tr><td>Punteggio non calcolato</td><td>Completa tutti item obbligatori (36 o 12); controlla campi "Giorni"</td></tr>
              <tr><td>Assessment bloccato in DRAFT</td><td>Verifica item mancanti (barra progresso), click "Finalizza" in fondo</td></tr>
              <tr><td>Questionario non si avvia</td><td>Intervistatore/Proxy: serve selezionare paziente/richiedente prima</td></tr>
              <tr><td>Solo 36 item disponibili</td><td>Normale per <strong>Utente Proxy</strong> (FISSO), Intervistatore ha 12 e 36</td></tr>
            </tbody>
          </table>

          <h3>Documenti e OCR</h3>
          <table class="table table-bordered table-sm">
            <thead><tr><th>Problema</th><th>Soluzione</th></tr></thead>
            <tbody>
              <tr><td>OCR non estrae testo</td><td>Qualità scansione min 300 DPI, formato supportato, riprova con PDF nativo</td></tr>
              <tr><td>Upload fallito</td><td>File > 10MB? Comprimi. Formato non supportato? Converti in PDF.</td></tr>
            </tbody>
          </table>

          <h3>Certificati</h3>
          <table class="table table-bordered table-sm">
            <thead><tr><th>Problema</th><th>Soluzione</th></tr></thead>
            <tbody>
              <tr><td>Certificato non generato</td><td>Assessment deve essere COMPLETED (non DRAFT). Controlla stato.</td></tr>
              <tr><td>Dati errati su certificato</td><td>Modifica assessment → Ricompleta → Rigenera certificato</td></tr>
            </tbody>
          </table>

          <h3>Notifiche</h3>
          <table class="table table-bordered table-sm">
            <thead><tr><th>Problema</th><th>Soluzione</th></tr></thead>
            <tbody>
              <tr><td>Badge non aggiornato</td><td>Riclicca campanella o ricarica: connessione si ripristina auto</td></tr>
              <tr><td>Email non ricevute</td><td>Controlla spam, verifica email profilo, contatta admin per config posta</td></tr>
            </tbody>
          </table>

          <h3>Contatto Supporto Tecnico</h3>
          <ul>
            <li>Email: <code>giuseppe_cerbone@hotmail.com</code></li>
            <li>Includi: username, browser/versione, ora esatta, screenshot errore, passi per riprodurre</li>
            <li>Log applicazione (solo admin): <code>docker logs whodas-gateway</code>, <code>whodas-keycloak</code>, <code>whodas-db</code></li>
          </ul>
        `
      },
      {
        id: 'scorciatoie',
        title: 'Scorciatoie da Tastiera',
        icon: 'fas fa-keyboard',
        keywords: ['scorciatoie', 'tastiera', 'shortcut', 'hotkey', 'accessibilità', 'a11y'],
        content: `
          <h2>Scorciatoie da Tastiera - Accessibilità ed Efficienza</h2>

          <h3>Globali (Tutte le Pagine)</h3>
          <table class="table table-bordered table-sm">
            <thead><tr><th>Combinazione</th><th>Azione</th></tr></thead>
            <tbody>
              <tr><td><kbd>Alt</kbd> + <kbd>H</kbd></td><td>Home / Dashboard</td></tr>
              <tr><td><kbd>Alt</kbd> + <kbd>P</kbd></td><td>Pazienti / Richiedenti</td></tr>
              <tr><td><kbd>Alt</kbd> + <kbd>Q</kbd></td><td>Questionario</td></tr>
              <tr><td><kbd>Alt</kbd> + <kbd>D</kbd></td><td>Documenti</td></tr>
              <tr><td><kbd>Alt</kbd> + <kbd>C</kbd></td><td>Certificati</td></tr>
              <tr><td><kbd>Alt</kbd> + <kbd>R</kbd></td><td>Report WHODAS</td></tr>
              <tr><td><kbd>Alt</kbd> + <kbd>N</kbd></td><td>Notifiche (focus campanella)</td></tr>
              <tr><td><kbd>Alt</kbd> + <kbd>U</kbd></td><td>Utenti (se admin)</td></tr>
              <tr><td><kbd>Alt</kbd> + <kbd>L</kbd></td><td>Logout</td></tr>
              <tr><td><kbd>Alt</kbd> + <kbd>M</kbd></td><td>Apri Manuale (questo modal)</td></tr>
              <tr><td><kbd>Esc</kbd></td><td>Chiudi modal/dropdown aperti</td></tr>
            </tbody>
          </table>

          <h3>Questionario Runner</h3>
          <table class="table table-bordered table-sm">
            <thead><tr><th>Combinazione</th><th>Azione</th></tr></thead>
            <tbody>
              <tr><td><kbd>→</kbd> / <kbd>Enter</kbd></td><td>Item successivo</td></tr>
              <tr><td><kbd>←</kbd></td><td>Item precedente</td></tr>
              <tr><td><kbd>0</kbd>-<kbd>4</kbd></td><td>Seleziona punteggio Likert (0-4)</td></tr>
              <tr><td><kbd>Alt</kbd> + <kbd>S</kbd></td><td>Salva bozza (DRAFT)</td></tr>
              <tr><td><kbd>Alt</kbd> + <kbd>F</kbd></td><td>Finalizza assessment (COMPLETED)</td></tr>
              <tr><td><kbd>G</kbd></td><td>Focus campo "Giorni"</td></tr>
              <tr><td><kbd>N</kbd></td><td>Focus campo "Note"</td></tr>
              <tr><td><kbd>Alt</kbd> + <kbd>1</kbd></td><td>Vai a Dominio 1 (Cognizione)</td></tr>
              <tr><td><kbd>Alt</kbd> + <kbd>6</kbd></td><td>Vai a Dominio 6 (Partecipazione)</td></tr>
            </tbody>
          </table>

          <h3>Form Generici (Registrazione, Pazienti, ecc.)</h3>
          <table class="table table-bordered table-sm">
            <thead><tr><th>Combinazione</th><th>Azione</th></tr></thead>
            <tbody>
              <tr><td><kbd>Tab</kbd></td><td>Campo successivo</td></tr>
              <tr><td><kbd>Shift</kbd> + <kbd>Tab</kbd></td><td>Campo precedente</td></tr>
              <tr><td><kbd>Enter</kbd></td><td>Submit form (se focus su button)</td></tr>
              <tr><td><kbd>Esc</kbd></td><td>Annulla/Chiudi modal</td></tr>
              <tr><td><kbd>Alt</kbd> + <kbd>↓</kbd></td><td>Apri dropdown (select, date picker)</td></tr>
            </tbody>
          </table>

          <h3>Navigazione Tabella</h3>
          <table class="table table-bordered table-sm">
            <thead><tr><th>Combinazione</th><th>Azione</th></tr></thead>
            <tbody>
              <tr><td><kbd>↑</kbd> / <kbd>↓</kbd></td><td>Riga precedente/successiva</td></tr>
              <tr><td><kbd>Enter</kbd></td><td>Apri dettaglio / Azione primaria</td></tr>
              <tr><td><kbd>Space</kbd></td><td>Seleziona/Deseleziona riga (multi-select)</td></tr>
              <tr><td><kbd>Ctrl</kbd> + <kbd>A</kbd></td><td>Seleziona tutte le righe</td></tr>
            </tbody>
          </table>

          <div class="alert alert-info">
            <strong>Accessibilità WCAG 2.1 AA:</strong> Tutti i componenti supportano screen reader (ARIA labels, roles), focus visible (outline 3px), contrasto colori 4.5:1, navigazione solo tastiera completa, skip links.
          </div>
        `
      }
    ];
  }

  getSectionById(id: string): GuidelineSection | undefined {
    return this.getAllSections().find(s => s.id === id);
  }
}