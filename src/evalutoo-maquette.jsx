import { useState, useId, useEffect } from "react";

const GREEN = "#00E276";
const DARK = "#1E1E1E";
const NAVY = "#1A2542";
const ORANGE = "#f0ae51";
const RED_DOC = "#C0392B";
const GRAY_DOC = "#888888";
const GREEN_DOC = "#1C7C54";

/** Liste fermée chauffage (aligner avec le formulaire dossier Evalutoo en production) */
const ENERGIE_CHAUFFAGE_OPTIONS = [
  "Fioul",
  "Électricité",
  "Bois (bûches, granulés, plaquettes)",
  "Gaz",
];

/* -- helpers -------------------------------- */
const pwdRequirements = [
  { label: "12 caractères minimum", test: v => v.length >= 12 },
  { label: "1 majuscule", test: v => /[A-Z]/.test(v) },
  { label: "1 chiffre", test: v => /\d/.test(v) },
  { label: "1 caractère spécial (!@#$…)", test: v => /[^A-Za-z0-9]/.test(v) },
];
const pwdValid = v => pwdRequirements.every(r => r.test(v));

const formatEuroFr = n => `${Number(n).toLocaleString("fr-FR")}€`;

/** Persistance locale maquette (localStorage). Un navigateur ne peut pas modifier les fichiers .jsx du projet : pour figer une démo dans le code, copiez le JSON depuis les outils développeur (stockage local) vers les constantes DEFAULT_* ci-dessous. */
const LS_MON_ENTREPRISE = "evalutoo.maquette.monEntreprise.v1";
const LS_MON_ESPACE = "evalutoo.maquette.monEspace.v1";

const readLsObject = key => {
  try {
    const raw = typeof localStorage === "undefined" ? null : localStorage.getItem(key);
    if (!raw) return null;
    const p = JSON.parse(raw);
    return p !== null && typeof p === "object" && !Array.isArray(p) ? p : null;
  } catch {
    return null;
  }
};

const DEFAULT_MON_ENTREPRISE_USERS = [
  { name: "Loïc DUMAS", role: "Direction", email: "loic@mail.fr", tel: "06 06 06 06 06", status: "active" },
  { name: "Marc DUBOIS", role: "Assistant", email: "marc@mail.fr", tel: "06 07 07 07 07", status: "active" },
  { name: "Jean PIERRE", role: "Commercial", email: "jean@mail.fr", tel: "06 08 08 08 08", status: "pending" },
  { name: "Sophie LEROY", role: "Commercial", email: "sophie@mail.fr", tel: "06 09 09 09 09", status: "inactive" },
];
const DEFAULT_COMPANY = {
  rs: "SARL DUPONT RÉNOV",
  siret: "123 456 789 00012",
  adresse: "12 rue de la Paix, 44000 Nantes",
  tel: "02 XX XX XX XX",
  email: "contact@dupont-renov.fr",
  password: "",
  passwordConfirm: "",
};
const DEFAULT_DIRIGEANT = {
  civ: "M",
  nom: "DUPONT",
  prenom: "Michel",
  email: "m.dupont@mail.fr",
  tel: "06 XX XX XX XX",
  fonction: "Dirigeant",
};
const DEFAULT_PREFS = {
  defaultUser: "responsable",
  commClient: 0,
  commCc: 0,
  commInterne: 0,
};
const DEFAULT_PROF_MON_ESPACE = {
  nom: "DUPONT",
  prenom: "Michel",
  email: "m.dupont@mail.fr",
  tel: "06 XX XX XX XX",
  password: "",
  passwordConfirm: "",
};

/** Jeux de dossiers maquette (liste, actions, simulation) — champs alignés produit Evalutoo */
const DOSSIERS_DEMO = [
  {
    id: "000125", name: "Loïc DUMAS", color: GREEN,
    cee: "CEE 4 000€", mpr: "MPR 5 000€", total: "9 000€",
    typeLogement: "Maison", anneeConstruction: 1985, surfaceHabitable: "142 m²",
    energieChauffage: "Fioul", equipementActuel: "Chaudière fioul",
    adresse: "12 rue des Tilleuls", codePostal: "69003", ville: "Lyon",
    statutDansLogement: "Propriétaire occupant", nombrePersonnesDansFoyer: "4", revenuFiscal: "28 500 €",
    projet1: "Chauffage", projet1Detail: "Pompe à chaleur air/eau",
    projet1SurfaceChauffee: "142 m²", projet1Etas: "Rendement saisonnier 135 %",
    projet2: "Isolation combles", projet2Detail: "Combles perdus",
    projet2SurfaceIsolee: "75 m²",
    raisonSocialeEntrepreneur: "THERMO CONFORT SARL", nDevis: "D-2026-0142",
  },
  {
    id: "000126", name: "Marie MARTIN", color: ORANGE,
    cee: "CEE 2 500€", mpr: "MPR 3 000€", total: "5 500€",
    typeLogement: "Appartement", anneeConstruction: 1998, surfaceHabitable: "68 m²",
    energieChauffage: ENERGIE_CHAUFFAGE_OPTIONS[3], equipementActuel: "Chaudière gaz murale",
    adresse: "44 avenue Victor Hugo", codePostal: "75016", ville: "Paris",
    statutDansLogement: "Propriétaire bailleur", nombrePersonnesDansFoyer: "1", revenuFiscal: "42 000 €",
    projet1: "Chauffage", projet1Detail: "Pompe à chaleur air/air",
    projet1SurfaceChauffee: "68 m²", projet1Etas: "SCOP 4,6",
    projet2: "Menuiseries", projet2Detail: "Fenêtres double vitrage",
    projet2SurfaceIsolee: "18 m² (ufe)",
    raisonSocialeEntrepreneur: "MENUISERIE MODERNE", nDevis: "D-2026-0089",
  },
  {
    id: "000127", name: "Paul DURAND", color: "#ccc",
    cee: "CEE 1 800€", mpr: "MPR 2 000€", total: "3 800€",
    typeLogement: "Maison", anneeConstruction: 1974, surfaceHabitable: "185 m²",
    energieChauffage: "Fioul", equipementActuel: "Chaudière fioul",
    adresse: "3 chemin de la Prairie", codePostal: "38240", ville: "Meylan",
    statutDansLogement: "Propriétaire occupant", nombrePersonnesDansFoyer: "5", revenuFiscal: "31 200 €",
    projet1: "Chauffage", projet1Detail: "Pompe à chaleur air/eau",
    projet1SurfaceChauffee: "165 m²", projet1Etas: "135 %",
    projet2: "Isolation murs extérieurs", projet2Detail: "ITE polystyrène graphite",
    projet2SurfaceIsolee: "120 m²",
    raisonSocialeEntrepreneur: "ISOL'PRO 38", nDevis: "D-2026-0198",
  },
  {
    id: "000128", name: "Sophie LEROY", color: GREEN,
    cee: "CEE 3 200€", mpr: "MPR 4 100€", total: "7 300€",
    typeLogement: "Maison", anneeConstruction: 2008, surfaceHabitable: "112 m²",
    energieChauffage: ENERGIE_CHAUFFAGE_OPTIONS[1], equipementActuel: "Radiateurs électriques",
    adresse: "8 lotissement Les Pins", codePostal: "13090", ville: "Aix-en-Provence",
    statutDansLogement: "Propriétaire occupant", nombrePersonnesDansFoyer: "3", revenuFiscal: "35 800 €",
    projet1: "ECS thermodynamique", projet1Detail: "Ballon thermodynamique 270 L",
    projet1SurfaceChauffee: "—", projet1Etas: "COP 3,4",
    projet2: "Ventilation", projet2Detail: "VMC double flux",
    projet2SurfaceIsolee: "112 m² déperditive",
    raisonSocialeEntrepreneur: "EFFORTLESS ÉNERGIE", nDevis: "D-2026-0234",
  },
  {
    id: "000129", name: "Jean DUPONT", color: ORANGE,
    cee: "CEE 5 100€", mpr: "MPR 6 800€", total: "11 900€",
    typeLogement: "Appartement", anneeConstruction: 1962, surfaceHabitable: "54 m²",
    energieChauffage: "Gaz", equipementActuel: "Chaudière gaz",
    adresse: "15 rue Nationale", codePostal: "59800", ville: "Lille",
    statutDansLogement: "Propriétaire occupant", nombrePersonnesDansFoyer: "2", revenuFiscal: "22 400 €",
    projet1: "Chauffage", projet1Detail: "Pompe à chaleur air/eau",
    projet1SurfaceChauffee: "54 m²", projet1Etas: "ETAS A+++",
    projet2: "Isolation combles", projet2Detail: "Rampants ouate de cellulose",
    projet2SurfaceIsolee: "42 m²",
    raisonSocialeEntrepreneur: "PAC NORD", nDevis: "D-2026-0101",
  },
  {
    id: "000130", name: "Claire MOREAU", color: "#ccc",
    cee: "CEE 980€", mpr: "MPR 1 200€", total: "2 180€",
    typeLogement: "Maison", anneeConstruction: 2012, surfaceHabitable: "96 m²",
    energieChauffage: ENERGIE_CHAUFFAGE_OPTIONS[2], equipementActuel: "Poêle à granulés",
    adresse: "21 route de Segré", codePostal: "49500", ville: "Segre-en-Anjou Bleu",
    statutDansLogement: "Propriétaire occupant", nombrePersonnesDansFoyer: "2", revenuFiscal: "26 100 €",
    projet1: "Isolation combles", projet1Detail: "Combles perdus : 300 mm laine de verre",
    projet1SurfaceChauffee: "—", projet1Etas: "—",
    projet2: "Isolation plancher bas", projet2Detail: "Sous-face crawl space",
    projet2SurfaceIsolee: "88 m²",
    raisonSocialeEntrepreneur: "ANJOU HABITAT PRO", nDevis: "D-2026-0276",
  },
  {
    id: "000131", name: "Marc PETIT", color: GREEN,
    cee: "CEE 4 400€", mpr: "MPR 5 500€", total: "9 900€",
    typeLogement: "Maison", anneeConstruction: 1991, surfaceHabitable: "128 m²",
    energieChauffage: "Gaz", equipementActuel: "Chaudière condensation",
    adresse: "5 impasse des Lilas", codePostal: "35000", ville: "Rennes",
    statutDansLogement: "Propriétaire occupant", nombrePersonnesDansFoyer: "4", revenuFiscal: "44 900 €",
    projet1: "Chauffage", projet1Detail: "Pompe à chaleur géothermique",
    projet1SurfaceChauffee: "128 m²", projet1Etas: "COP 5,1",
    projet2: "Isolation combles", projet2Detail: "Combles aménagés",
    projet2SurfaceIsolee: "35 m²",
    raisonSocialeEntrepreneur: "GEOCLIM BRETAGNE", nDevis: "D-2026-0310",
  },
  {
    id: "000132", name: "Isabelle ROUX", color: ORANGE,
    cee: "CEE 2 100€", mpr: "MPR 3 800€", total: "5 900€",
    typeLogement: "Appartement", anneeConstruction: 1988, surfaceHabitable: "73 m²",
    energieChauffage: ENERGIE_CHAUFFAGE_OPTIONS[1], equipementActuel: "Convecteurs",
    adresse: "90 cours de la Marne", codePostal: "33000", ville: "Bordeaux",
    statutDansLogement: "Copropiété — lot principal", nombrePersonnesDansFoyer: "2", revenuFiscal: "29 600 €",
    projet1: "Chauffage", projet1Detail: "Pompe à chaleur air/eau",
    projet1SurfaceChauffee: "73 m²", projet1Etas: "135 %",
    projet2: "Isolation ext. ITE", projet2Detail: "Facade nord uniquement",
    projet2SurfaceIsolee: "28 m²",
    raisonSocialeEntrepreneur: "FACADE SUD-OUEST", nDevis: "D-2026-0055",
  },
];

/* -- CSS ---------------------------------- */
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  body{font-family:'Poppins',sans-serif;background:#f5f5f5;color:${DARK};}
  .app{display:flex;flex-direction:column;min-height:100vh;}
  .header{background:#fff;border-bottom:1px solid #e8e8e8;padding:0 24px;height:52px;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:100;}
  .header-user{display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;font-weight:500;position:relative;}
  .header-user-menu{position:absolute;top:calc(100% + 8px);right:0;background:#fff;border:1px solid #e8e8e8;border-radius:10px;padding:6px;min-width:180px;box-shadow:0 4px 16px rgba(0,0,0,.08);z-index:200;}
  .header-user-menu a{display:block;padding:8px 12px;font-size:13px;cursor:pointer;border-radius:6px;color:${DARK};}
  .header-user-menu a:hover{background:#f5f5f5;}
  .layout{display:flex;flex:1;}
  .sidebar{width:56px;background:${DARK};display:flex;flex-direction:column;align-items:center;padding:16px 0;gap:4px;position:sticky;top:52px;height:calc(100vh - 52px);overflow:hidden;transition:width .2s;z-index:50;}
  .sidebar.open{width:230px;align-items:flex-start;}
  .sidebar-item{width:40px;height:40px;display:flex;align-items:center;justify-content:center;border-radius:10px;cursor:pointer;color:rgba(255,255,255,.6);transition:all .15s;position:relative;flex-shrink:0;}
  .sidebar-item:hover{background:rgba(255,255,255,.12);color:#fff;}
  .sidebar-item.active{background:${GREEN};color:${DARK};}
  .sidebar-item .badge{position:absolute;top:4px;right:4px;width:8px;height:8px;background:#ff4444;border-radius:50%;}
  .sidebar.open .sidebar-item{width:calc(100% - 16px);margin:0 8px;justify-content:flex-start;gap:12px;padding:0 10px;}
  .sidebar-label{font-size:13px;font-weight:500;white-space:nowrap;display:none;}
  .sidebar.open .sidebar-label{display:block;}
  .sidebar-toggle{margin-bottom:8px;}
  .main{flex:1;padding:24px;overflow-y:auto;}
  .page-title{font-size:20px;font-weight:700;margin-bottom:20px;display:flex;align-items:center;gap:10px;}
  .btn{display:inline-flex;align-items:center;gap:6px;padding:8px 18px;border-radius:20px;font-size:13px;font-weight:600;cursor:pointer;border:none;transition:transform .12s,opacity .12s;font-family:'Poppins',sans-serif;}
  .btn:hover{transform:scale(1.03);opacity:.88;}
  .btn:active{transform:scale(.97);opacity:1;}
  .btn-primary{background:${NAVY};color:#fff;}
  .btn-green{background:${GREEN};color:${DARK};}
  .btn-orange{background:${ORANGE};color:${DARK};}
  .btn-red{background:${RED_DOC};color:#fff;}
  .btn-gray-doc{background:${GRAY_DOC};color:#fff;}
  .btn-green-doc{background:${GREEN_DOC};color:#fff;}
  .btn-outline{background:transparent;border:1.5px solid #ddd;color:${DARK};}
  .btn-sm{padding:5px 12px;font-size:12px;}
  .card{background:#fff;border-radius:14px;border:1px solid #eee;padding:20px;}
  .input-wrap{display:flex;flex-direction:column;gap:4px;}
  .input-label{font-size:12px;font-weight:600;color:#666;text-transform:uppercase;letter-spacing:.5px;}
  .input-field{padding:10px 14px;border:1.5px solid #e0e0e0;border-radius:10px;font-size:14px;font-family:'Poppins',sans-serif;outline:none;transition:border-color .15s;background:#fff;color:${DARK};}
  .input-field:focus{border-color:${GREEN};}
  .input-field.error{border-color:#ff4444;}
  .input-field.valid{border-color:${GREEN_DOC};}
  .field-msg{font-size:11px;font-style:italic;margin-top:1px;}
  .field-msg.err{color:#ff4444;}
  .field-msg.ok{color:${GREEN_DOC};}
  .req-list{list-style:none;margin-top:4px;display:flex;flex-direction:column;gap:2px;}
  .req-list li{font-size:11px;font-style:italic;display:flex;align-items:center;gap:4px;}
  .req-list li.pass{color:${GREEN_DOC};}
  .req-list li.fail{color:#ff4444;}
  .chip{display:inline-flex;align-items:center;padding:4px 12px;border-radius:20px;font-size:12px;font-weight:600;}
  .chip-green{background:${GREEN};color:${DARK};}
  .chip-navy{background:${NAVY};color:#fff;}
  .chip-gray{background:#f0f0f0;color:#666;}
  .chip-orange{background:#ff9500;color:#fff;}
  .chip-red{background:#ff4444;color:#fff;}
  .stat-card{background:#fff;border-radius:12px;padding:16px;border:1px solid #eee;cursor:pointer;transition:box-shadow .15s;}
  .stat-card:hover{box-shadow:0 2px 12px rgba(0,0,0,.08);}
  .stat-val{font-size:26px;font-weight:700;}
  .stat-label{font-size:12px;color:#888;margin-top:2px;}
  .dossier-row{background:#fff;border:1px solid #eee;border-radius:12px;padding:14px 18px;display:flex;align-items:center;gap:12px;cursor:pointer;transition:box-shadow .15s;margin-bottom:8px;}
  .dossier-row:hover{box-shadow:0 2px 12px rgba(0,0,0,.07);}
  .dossier-amounts{display:flex;gap:10px;margin-left:auto;align-items:center;flex-wrap:wrap;}
  .amount-box{border:1.5px solid #e0e0e0;border-radius:8px;padding:4px 10px;font-size:12px;font-weight:600;white-space:nowrap;}
  .amount-box.total{border-color:${DARK};}
  .modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:300;}
  .modal{background:#fff;border-radius:16px;padding:28px;width:500px;max-width:95vw;border:2px solid ${GREEN};position:relative;}
  .modal-title{font-size:17px;font-weight:700;text-align:center;margin-bottom:20px;}
  .modal-upload-icon{width:52px;height:52px;background:${NAVY};border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 12px;}
  .modal-close{position:absolute;top:14px;right:14px;width:28px;height:28px;border-radius:50%;background:#ff4444;color:#fff;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;}
  .tab-bar{display:flex;gap:4px;margin-bottom:20px;background:#f0f0f0;padding:4px;border-radius:10px;width:fit-content;}
  .tab{padding:7px 16px;border-radius:8px;font-size:13px;font-weight:500;cursor:pointer;color:#666;transition:all .15s;}
  .tab.active{background:${NAVY};color:#fff;}
  .progress-bar{height:5px;background:#e0e0e0;border-radius:3px;margin-bottom:20px;}
  .progress-fill{height:100%;border-radius:3px;background:${GREEN};transition:width .3s;}
  .login-bg{background:${GREEN};min-height:100vh;display:flex;flex-direction:column;}
  .login-header{background:#fff;padding:0 24px;height:52px;display:flex;align-items:center;justify-content:center;}
  .login-body{flex:1;display:flex;align-items:center;justify-content:center;padding:40px 20px;position:relative;overflow:hidden;}
  .login-motif{position:absolute;inset:0;opacity:.12;pointer-events:none;}
  .login-card{background:#fff;border-radius:16px;padding:32px;width:420px;max-width:95vw;position:relative;z-index:2;}
  .login-footer{background:#fff;height:40px;display:flex;align-items:center;justify-content:center;font-size:12px;color:#888;}
  .alert-block{background:${NAVY};color:#fff;border-radius:12px;padding:12px 18px;font-size:13px;font-weight:600;margin-bottom:10px;display:flex;align-items:center;gap:10px;cursor:pointer;transition:opacity .15s;}
  .alert-block:hover{opacity:.85;}
  .user-row{background:#fff;border:1.5px solid #eee;border-radius:10px;padding:10px 16px;display:flex;align-items:center;gap:12px;margin-bottom:8px;position:relative;overflow:hidden;}
  .user-row::before{content:'';position:absolute;left:0;top:0;bottom:0;width:4px;}
  .user-row.active::before{background:${GREEN};}
  .user-row.pending::before{background:#ff9500;}
  .user-row.inactive::before{background:#ff4444;}
  .grid-2{display:grid;grid-template-columns:1fr 1fr;gap:12px;}
  .grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;}
  .separator{height:1px;background:#eee;margin:16px 0;}
  .filter-box{background:#fff;border:1.5px solid #e0e0e0;border-radius:12px;padding:16px;margin-bottom:16px;}
  .pref-table{width:100%;border-collapse:collapse;font-size:13px;}
  .pref-table th{background:${GREEN};color:${DARK};padding:10px 14px;font-weight:600;text-align:left;}
  .pref-table td{padding:10px 14px;border-bottom:1px solid #f0f0f0;vertical-align:top;}
  .radio-row{display:flex;align-items:flex-start;gap:6px;margin-bottom:6px;font-size:13px;cursor:pointer;}
  .radio-row input{accent-color:${GREEN};margin-top:2px;}
  .section-title{font-size:15px;font-weight:700;margin-bottom:12px;margin-top:20px;}
  .breadcrumb{font-size:12px;color:#888;margin-bottom:16px;display:flex;align-items:center;gap:6px;}
  .status-badge{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:6px;font-size:11px;font-weight:600;}
  .status-waiting{background:#fff3cd;color:#856404;height:50px;padding:5px 20px;}
  .status-valid{background:#d4edda;color:#155724;}
  .status-refused{background:#f8d7da;color:#721c24;}
  .donut-wrap{display:flex;align-items:center;gap:20px;}
  .legend-item{display:flex;align-items:center;gap:6px;font-size:12px;}
  .legend-dot{width:10px;height:10px;border-radius:50%;}
  .file-upload-area{border:2px dashed #ccc;border-radius:12px;padding:20px;text-align:center;cursor:pointer;transition:border-color .15s;margin-bottom:14px;}
  .file-upload-area:hover{border-color:${GREEN};}
  .msg-thread{display:flex;flex-direction:column;gap:10px;}
  .msg-bubble{max-width:85%;padding:10px 14px;border-radius:12px;font-size:13px;}
  .msg-admin{background:#f0f0f0;align-self:flex-start;border-top-left-radius:4px;}
  .msg-pro{background:${GREEN};color:${DARK};align-self:flex-end;border-top-right-radius:4px;}
  .msg-client{background:${NAVY};color:#fff;align-self:flex-start;border-top-left-radius:4px;}
  .msg-meta{font-size:10px;color:#888;margin-bottom:2px;display:flex;align-items:center;gap:6px;}
  .toolbox-result{background:#fff;border-radius:12px;padding:14px 16px;margin-bottom:10px;border:1px solid #eee;}
  .support-form{background:#fff;border-radius:16px;padding:28px;max-width:600px;}
  .page-error-card{background:#fff;border-radius:16px;padding:48px 32px;text-align:center;max-width:400px;margin:60px auto;border:1px solid #eee;}
  .stat-toggle{display:flex;gap:4px;}
  .stat-toggle button{padding:4px 10px;border-radius:6px;font-size:11px;font-weight:600;border:1px solid #ddd;cursor:pointer;background:#f5f5f5;color:#888;font-family:'Poppins',sans-serif;transition:all .12s;}
  .stat-toggle button.active{background:${NAVY};color:#fff;border-color:${NAVY};}
  .chart-bar{display:flex;align-items:center;gap:8px;margin-bottom:8px;font-size:12px;}
  .chart-bar-fill{height:16px;border-radius:4px;background:${GREEN};}
  .dossier-table{width:100%;border-collapse:collapse;font-size:12px;}
  .dossier-table th{padding:8px 10px;text-align:left;font-size:10px;font-weight:600;color:#888;text-transform:uppercase;letter-spacing:.5px;border-bottom:1px solid #eee;}
  .dossier-table td{padding:9px 10px;border-bottom:1px solid #f5f5f5;}
  .dossier-table tr:hover td{background:#fafafa;}
  .doc-status-row{background:#fff;border:1px solid #eee;border-radius:10px;padding:10px 14px;display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;}
  .info-field{background:#f8f8f8;border-radius:8px;padding:10px 14px;display:flex;flex-direction:column;gap:4px;}
  .comments-block{background:#f8f8f8;border-radius:10px;padding:14px 16px;border:1px solid #eee;}
  .comment-item{padding:8px 0;border-bottom:1px solid #eee;font-size:13px;}
  .comment-item:last-child{border-bottom:none;}
  .comment-meta{font-size:10px;color:#888;margin-bottom:4px;}
  @media(max-width:768px){.grid-2,.grid-3{grid-template-columns:1fr;}.main{padding:16px;}}
`;

/* -- Icons -------------------------------- */
const Icon = ({ name, size = 18 }) => {
  const s = { width: size, height: size, display: "inline-block", verticalAlign: "middle", flexShrink: 0 };
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 2 };
  const map = {
    bell: <svg style={s} viewBox="0 0 24 24" {...p}><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 01-3.46 0" /></svg>,
    dashboard: <svg style={s} viewBox="0 0 24 24" {...p}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>,
    folder: <svg style={s} viewBox="0 0 24 24" {...p}><path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z" /></svg>,
    building: <svg style={s} viewBox="0 0 24 24" {...p}><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16" /></svg>,
    user: <svg style={s} viewBox="0 0 24 24" {...p}><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>,
    toolbox: <svg style={s} viewBox="0 0 24 24" {...p}><rect x="2" y="7" width="20" height="15" rx="2" /><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2" /><line x1="12" y1="12" x2="12" y2="16" /><line x1="10" y1="14" x2="14" y2="14" /></svg>,
    support: <svg style={s} viewBox="0 0 24 24" {...p}><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>,
    menu: <svg style={s} viewBox="0 0 24 24" {...p}><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></svg>,
    chevronDown: <svg style={s} viewBox="0 0 24 24" {...p}><polyline points="6 9 12 15 18 9" /></svg>,
    chevronUp: <svg style={s} viewBox="0 0 24 24" {...p}><polyline points="18 15 12 9 6 15" /></svg>,
    plus: <svg style={s} viewBox="0 0 24 24" {...{ ...p, strokeWidth: 2.5 }}><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>,
    upload: <svg style={s} viewBox="0 0 24 24" {...p}><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>,
    download: <svg style={s} viewBox="0 0 24 24" {...p}><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>,
    eye: <svg style={s} viewBox="0 0 24 24" {...p}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>,
    eyeOff: <svg style={s} viewBox="0 0 24 24" {...p}><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19" /><line x1="1" y1="1" x2="23" y2="23" /></svg>,
    trash: <svg style={s} viewBox="0 0 24 24" {...p}><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2" /></svg>,
    edit: <svg style={s} viewBox="0 0 24 24" {...p}><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>,
    check: <svg style={s} viewBox="0 0 24 24" {...{ ...p, strokeWidth: 2.5 }}><polyline points="20 6 9 17 4 12" /></svg>,
    x: <svg style={s} viewBox="0 0 24 24" {...{ ...p, strokeWidth: 2.5 }}><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
    search: <svg style={s} viewBox="0 0 24 24" {...p}><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>,
    filter: <svg style={s} viewBox="0 0 24 24" {...p}><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" /></svg>,
    externalLink: <svg style={s} viewBox="0 0 24 24" {...p}><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>,
    send: <svg style={s} viewBox="0 0 24 24" {...p}><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>,
    paperclip: <svg style={s} viewBox="0 0 24 24" {...p}><path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" /></svg>,
    arrowLeft: <svg style={s} viewBox="0 0 24 24" {...p}><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>,
    star: <svg style={s} viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>,
    refresh: <svg style={s} viewBox="0 0 24 24" {...p}><polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" /></svg>,
  };
  return map[name] || null;
};

const Logo = ({ size = 20 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
    <svg width={size * 1.4} height={size * 1.4} viewBox="0 0 40 40">
      <circle cx="13" cy="20" r="11" fill={GREEN} />
      <circle cx="13" cy="20" r="5.5" fill="#fff" />
      <rect x="10" y="10" width="6" height="20" fill={GREEN} />
      <circle cx="27" cy="20" r="11" fill={GREEN} />
      <circle cx="27" cy="20" r="5.5" fill="#fff" />
    </svg>
    <span style={{ fontWeight: 800, fontSize: size, color: DARK, letterSpacing: -0.5 }}>
      evalut<span style={{ color: GREEN }}>oo</span>
    </span>
  </div>
);

const MotifBg = () => (
  <div className="login-motif">
    {Array.from({ length: 48 }).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: `${(i % 8) * 13}%`, top: `${Math.floor(i / 8) * 22}%` }}>
        <svg width="44" height="44" viewBox="0 0 44 44">
          <circle cx="13" cy="22" r="10" fill="none" stroke="#fff" strokeWidth="2.5" />
          <circle cx="31" cy="22" r="10" fill="none" stroke="#fff" strokeWidth="2.5" />
        </svg>
      </div>
    ))}
  </div>
);

/* -- Shared modals ---------------------------- */
const Modal = ({ title, children, onClose }) => (
  <div className="modal-overlay" onClick={onClose}>
    <div className="modal" onClick={e => e.stopPropagation()}>
      <button className="modal-close" onClick={onClose}><Icon name="x" size={13} /></button>
      {title && <div className="modal-title">{title}</div>}
      {children}
    </div>
  </div>
);

const SimulationModal = ({ dossier, onClose }) => {
  console.log(dossier)
  const d = dossier || {};
  const dash = v => {
    if (v == null) return "—";
    const s = String(v).trim();
    if (s === "" || s === "—") return "—";
    return s;
  };
  const surfaceHab = d.surfaceHabitable != null
    ? (typeof d.surfaceHabitable === "number" ? `${d.surfaceHabitable} m²` : String(d.surfaceHabitable))
    : "";
  const annee = d.anneeConstruction != null ? String(d.anneeConstruction) : "";

  const SimSection = ({ title, tight }) => (
    <div style={{ fontSize: 13, fontWeight: 700, color: NAVY, marginTop: tight ? 4 : 16, marginBottom: 10, paddingBottom: 6, borderBottom: "1px solid #eee" }}>{title}</div>
  );
  const SimField = ({ label, value, full }) => (
    <div className="info-field" style={full ? { gridColumn: "1 / -1" } : undefined}>
      <span className="input-label">{label}</span>
      <span style={{ fontSize: 14, fontWeight: 600 }}>{dash(value)}</span>
    </div>
  );
  const ProjetCard = ({ index, categorie, detail, extra }) => {
    const has = [categorie, detail, ...(extra || []).map(e => e.value)].some(v => v != null && String(v).trim() !== "" && String(v).trim() !== "—");
    if (!has) return null;
    return (
      <div style={{ border: "1px solid #e8e8e8", borderRadius: 10, padding: 12, marginBottom: 10, background: "#fafafa" }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: "#888", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>Projet {index}</div>
        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>{dash(categorie)}</div>
        <div style={{ fontSize: 13, color: "#555", marginBottom: 10 }}>{dash(detail)}</div>
        {(extra || []).map(({ label, value }) => (
          <div key={label} style={{ fontSize: 13, marginTop: 6, display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span style={{ color: "#888", flexShrink: 0 }}>{label}</span>
            <span style={{ fontWeight: 600 }}>{dash(value)}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <Modal title="Récapitulatif de la simulation" onClose={onClose}>
      <p style={{ fontSize: 14, color: "#888", textAlign: "center", marginTop: -14, marginBottom: 12, fontStyle: "italic" }}>
        Paramètres du dossier
      </p>
      <div style={{ maxHeight: "min(70vh, 520px)", overflowY: "auto", paddingRight: 6, marginBottom: 16 }}>
        <SimSection title="Dossier" tight />
        <div className="grid-2" style={{ marginBottom: 4 }}>
          <SimField label="N° dossier" value={d.id} />
          <SimField label="Nom du client" value={d.name} />
        </div>

        <SimSection title="Logement" />
        <div className="grid-2" style={{ marginBottom: 4 }}>
          <SimField label="Type de logement" value={d.typeLogement} />
          <SimField label="Année de construction" value={annee} />
          <SimField label="Surface habitable" value={surfaceHab} full />
        </div>

        <SimSection title="Chauffage actuel" />
        <div className="grid-2" style={{ marginBottom: 4 }}>
          <SimField label="Énergie de chauffage" value={d.energieChauffage} />
          <SimField label="Équipement actuel" value={d.equipementActuel} />
        </div>

        <SimSection title="Adresse du chantier" />
        <div className="grid-2" style={{ marginBottom: 4 }}>
          <SimField label="Adresse" value={d.adresse} full />
          <SimField label="Code postal" value={d.codePostal} />
          <SimField label="Ville" value={d.ville} />
        </div>

        <SimSection title="Occupant & fiscalité" />
        <div className="grid-2" style={{ marginBottom: 4 }}>
          <SimField label="Statut dans le logement" value={d.statutDansLogement} full />
          <SimField label="Personnes dans le foyer" value={d.nombrePersonnesDansFoyer} />
          <SimField label="Revenu fiscal de référence" value={d.revenuFiscal} full />
        </div>

        <SimSection title="Travaux retenus (projet)" />
        <ProjetCard
          index={1}
          categorie={d.projet1}
          detail={d.projet1Detail}
          extra={[
            { label: "Surface chauffée / périmètre", value: d.projet1SurfaceChauffee },
            { label: "Rendement, étiquette ou performance", value: d.projet1Etas },
          ]}
        />
        <ProjetCard
          index={2}
          categorie={d.projet2}
          detail={d.projet2Detail}
          extra={[{ label: "Surfaces ou périmètre (m², façade…)", value: d.projet2SurfaceIsolee }]}
        />

        <SimSection title="Entreprise & devis" />
        <div className="grid-2" style={{ marginBottom: 4 }}>
          <SimField label="Raison sociale" value={d.raisonSocialeEntrepreneur} full />
          <SimField label="N° devis" value={d.nDevis} />
        </div>

        <SimSection title="Primes estimées" />
        <div className="grid-2" style={{ marginBottom: 4 }}>
          <SimField label="Prime CEE" value={d.cee} />
          <SimField label="Prime MPR" value={d.mpr} />
          <SimField label="Total primes" value={d.total} full />
        </div>
      </div>
      <button type="button" className="btn btn-outline" style={{ width: "100%", justifyContent: "center" }} onClick={onClose}>Fermer</button>
    </Modal>
  );
};

const ConfirmModal = ({ message, onConfirm, onClose }) => (
  <Modal onClose={onClose}>
    <div style={{ width: 52, height: 52, borderRadius: "50%", background: RED_DOC, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", color: "#fff" }}>
      <Icon name="trash" size={22} />
    </div>
    <p style={{ textAlign: "center", fontWeight: 600, fontSize: 15, marginBottom: 20 }}>{message}</p>
    <div style={{ display: "flex", gap: 10 }}>
      <button className="btn btn-outline" style={{ flex: 1, justifyContent: "center" }} onClick={onClose}>Annuler</button>
      <button className="btn btn-red" style={{ flex: 1, justifyContent: "center" }} onClick={() => { onConfirm?.(); onClose(); }}>Supprimer</button>
    </div>
  </Modal>
);

const UploadModal = ({ docName, fields = [], onClose }) => {
  const inputId = useId();
  const [fileName, setFileName] = useState("");
  const onPickFiles = files => {
    const f = files?.[0];
    setFileName(f ? f.name : "");
  };
  return (
    <Modal title="Charger votre document" onClose={onClose}>
      <div className="modal-upload-icon"><Icon name="upload" size={22} /></div>
      <p style={{ textAlign: "center", fontWeight: 600, marginBottom: 16, fontSize: 14 }}>{docName}</p>
      <p style={{ fontSize: 12, color: "#888", textAlign: "center", marginTop: -8, marginBottom: 12, fontStyle: "italic" }}>
        Formats pris en charge : <strong>PDF, JPEG, PNG.</strong>
      </p>
      <label
        htmlFor={inputId}
        className="file-upload-area"
        style={{ display: "block", cursor: "pointer" }}
        onDragOver={e => e.preventDefault()}
        onDrop={e => {
          e.preventDefault();
          onPickFiles(e.dataTransfer.files);
        }}
      >
        <input
          id={inputId}
          type="file"
          accept=".pdf,.jpeg,.jpg,.png,application/pdf,image/jpeg,image/png"
          style={{ display: "none" }}
          onChange={e => onPickFiles(e.target.files)}
        />
        <Icon name="upload" size={22} />
        <p style={{ fontSize: 12, color: "#888", marginTop: 6 }}>Cliquez ou glissez votre fichier ici</p>
        {fileName ? (
          <p style={{ fontSize: 12, color: NAVY, fontWeight: 600, marginTop: 8 }}>{fileName}</p>
        ) : null}
      </label>
      {fields.length > 0 && (
        <div className="grid-2" style={{ marginBottom: 16 }}>
          {fields.map((f, i) => (
            <div key={i} className="input-wrap" style={f.full ? { gridColumn: "1/-1" } : {}}>
              <label className="input-label">{f.label}{f.required && " *"}</label>
              <input className="input-field" placeholder={f.placeholder || f.label} style={{ fontSize: 13 }} />
            </div>
          ))}
        </div>
      )}
      <button type="button" className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }}>Valider</button>
    </Modal>
  );
};

/* Doc button with download option */
const DocStatusBtn = ({ status, onClick, onDownload }) => {
  if (status === "none") return (
    <button className="btn btn-red btn-sm" style={{ gap: 4, fontSize: 11 }} onClick={onClick}>
      <Icon name="upload" size={10} /> Attente chargement doc
    </button>
  );
  if (status === "pending") return (
    <div style={{ display: "flex", gap: 6 }}>
      <button className="btn btn-gray-doc btn-sm" style={{ gap: 4, fontSize: 11 }} onClick={onClick}>
        <Icon name="upload" size={10} /> Attente validation doc
      </button>
      <button className="btn btn-outline btn-sm" style={{ padding: "4px 8px" }} title="Télécharger" onClick={onDownload}>
        <Icon name="download" size={12} />
      </button>
    </div>
  );
  if (status === "valid") return (
    <div style={{ display: "flex", gap: 6 }}>
      <span className="btn-green-doc btn-sm" style={{ gap: 4, fontSize: 11, borderRadius: 20 }}>
        <Icon name="check" size={10} />
      </span>

      <button className="btn btn-outline btn-sm" style={{ padding: "4px 8px" }} title="Télécharger" onClick={onDownload}>
        <Icon name="download" size={12} />
      </button>
    </div>
  );
  if (status === "refused") return (
    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
      <span className="status-badge status-refused">✗ Refusé</span>
      <button className="btn btn-orange btn-sm" style={{ gap: 4, fontSize: 11 }} onClick={onClick}>
        <Icon name="refresh" size={10} /> Recharger
      </button>
    </div>
  );
  return null;
};

/* -- Password field with requirements ------------------ */
const PwdField = ({ label, value, onChange, placeholder = "Mot de passe", showReqs = false }) => {
  const [show, setShow] = useState(false);
  const touched = value.length > 0;
  const valid = pwdValid(value);
  return (
    <div className="input-wrap">
      <label className="input-label">{label} *</label>
      <div style={{ position: "relative" }}>
        <input
          className={`input-field${touched && !valid ? " error" : touched && valid ? " valid" : ""}`}
          type={show ? "text" : "password"}
          placeholder={placeholder}
          value={value}
          onChange={e => onChange(e.target.value)}
          style={{ width: "100%", paddingRight: 44 }}
        />
        <button onClick={() => setShow(s => !s)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#888" }}>
          <Icon name={show ? "eye" : "eyeOff"} size={15} />
        </button>
      </div>
      {touched && !valid && <span className="field-msg err">Mot de passe non valide</span>}
      {showReqs && touched && (
        <ul className="req-list">
          {pwdRequirements.map(r => (
            <li key={r.label} className={r.test(value) ? "pass" : "fail"}>
              {r.test(value) ? "✓" : "✗"} {r.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

/* -- PAGES -------------------------------- */

/* LOGIN */
const LoginPage = ({ onLogin, onGoRegister }) => {
  const [mode, setMode] = useState("login");
  const [showPwd, setShowPwd] = useState(false);
  return (
    <div className="login-bg">
      <div className="login-header"><Logo size={22} /></div>
      <div className="login-body">
        <MotifBg />
        {mode === "login" && (
          <div className="login-card">
            <h2 style={{ textAlign: "center", marginBottom: 20, fontSize: 20, fontWeight: 700, color: GREEN }}>Bienvenue !</h2>
            <div className="input-wrap" style={{ marginBottom: 12 }}>
              <input className="input-field" placeholder="Email" type="email" />
            </div>
            <div className="input-wrap" style={{ marginBottom: 8, position: "relative" }}>
              <input className="input-field" placeholder="Mot de passe" type={showPwd ? "text" : "password"} style={{ paddingRight: 44 }} />
              <button onClick={() => setShowPwd(s => !s)} style={{ position: "absolute", right: 12, top: 10, background: "none", border: "none", cursor: "pointer", color: "#888" }}>
                <Icon name={showPwd ? "eye" : "eyeOff"} size={16} />
              </button>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <label style={{ fontSize: 12, display: "flex", gap: 6, alignItems: "center", cursor: "pointer" }}>
                <input type="checkbox" style={{ accentColor: GREEN }} /> Se souvenir de moi
              </label>
              <button onClick={() => setMode("forgot")} style={{ background: "none", border: "none", color: GREEN, fontSize: 12, cursor: "pointer", fontWeight: 600 }}>Mot de passe oublié</button>
            </div>
            <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center", borderRadius: 10, padding: 11 }} onClick={onLogin}>Se connecter</button>
            <p style={{ textAlign: "center", marginTop: 14, fontSize: 12, color: "#888" }}>Pas de compte ? <button onClick={onGoRegister} style={{ background: "none", border: "none", color: GREEN, fontWeight: 600, cursor: "pointer", fontSize: 12 }}>S'inscrire</button></p>
          </div>
        )}
        {mode === "forgot" && (
          <div className="login-card">
            <button onClick={() => setMode("login")} style={{ background: "none", border: "none", cursor: "pointer", color: "#888", marginBottom: 16, display: "flex", alignItems: "center", gap: 4, fontSize: 13 }}>
              <Icon name="arrowLeft" size={14} /> Retour
            </button>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Mot de passe oublié ?</h2>
            <p style={{ fontSize: 13, color: "#666", marginBottom: 16 }}>Indiquez l'email de votre compte, nous vous enverrons un lien pour configurer un nouveau mot de passe :</p>
            <input className="input-field" placeholder="Entrez votre email" style={{ width: "100%", marginBottom: 16 }} />
            <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }} onClick={() => setMode("forgot-sent")}>Envoyer</button>
          </div>
        )}
        {mode === "forgot-sent" && (
          <div className="login-card" style={{ textAlign: "center" }}>
            <div style={{ fontSize: 40, marginBottom: 16 }}>🎉</div>
            <div style={{ background: GREEN, borderRadius: 12, padding: "14px 18px", fontWeight: 600, color: DARK, fontSize: 14 }}>Un email vous a été envoyé pour réinitialiser votre mot de passe.</div>
            <button onClick={() => setMode("login")} className="btn btn-outline" style={{ marginTop: 20, width: "100%", justifyContent: "center" }}>Retour à la connexion</button>
          </div>
        )}
      </div>
      <div className="login-footer">© EVALUTOO – 2026</div>
    </div>
  );
};

/* REGISTER */
const RegisterPage = ({ onBack }) => {
  const [step, setStep] = useState(1);
  const [siret, setSiret] = useState("");
  const [pwd, setPwd] = useState("");
  const [pwd2, setPwd2] = useState("");
  const [newsLetter, setNewsLetter] = useState(false);
  const [newsReg, setNewsReg] = useState(true);

  const siretOk = siret.length === 14;
  const siretErr = siret.length > 0 && siret.length < 14;
  const pwdOk = pwdValid(pwd);
  const pwdMatch = pwdOk && pwd2.length > 0 && pwd === pwd2;
  const pwdDiff = pwd2.length > 0 && pwd !== pwd2;

  return (
    <div className="login-bg">
      <div className="login-header"><Logo size={22} /></div>
      <div className="login-body">
        <MotifBg />
        {step < 4 ? (
          <div className="login-card" style={{ width: 580 }}>
            <div className="progress-bar"><div className="progress-fill" style={{ width: `${[33, 66, 100][step - 1]}%` }} /></div>
            <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 15 }}>
              {step === 1 && "Informations à renseigner — Entreprise"}
              {step === 2 && "Informations à renseigner — Adresse"}
              {step === 3 && "Dirigeant"}
            </h3>

            {step === 1 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div className="grid-2">
                  {/* SIRET */}
                  <div className="input-wrap">
                    <label className="input-label">SIRET *</label>
                    <input className={`input-field${siretErr ? " error" : siretOk ? " valid" : ""}`}
                      placeholder="14 chiffres" maxLength={14} value={siret}
                      onChange={e => setSiret(e.target.value.replace(/\D/g, ""))} />
                    {siretErr && <span className="field-msg err">Merci d'indiquer un SIRET valide (14 chiffres)</span>}
                  </div>
                  <div className="input-wrap"><label className="input-label">Raison sociale *</label><input className="input-field" placeholder="Raison sociale" /></div>
                  <div className="input-wrap"><label className="input-label">Email *</label><input className="input-field" type="email" placeholder="email@entreprise.fr" /></div>
                  <div className="input-wrap"><label className="input-label">Téléphone *</label><input className="input-field" placeholder="0X XX XX XX XX" maxLength={10} /></div>
                  {/* Password with requirements */}
                  <PwdField label="Mot de passe" value={pwd} onChange={setPwd} placeholder="Min. 12 car." showReqs />
                  <div className="input-wrap">
                    <label className="input-label">Confirmer MDP *</label>
                    <input className={`input-field${pwdDiff ? " error" : pwdMatch ? " valid" : ""}`}
                      type="password" placeholder="Confirmer" value={pwd2} onChange={e => setPwd2(e.target.value)} />
                    {pwdDiff && <span className="field-msg err">Les mots de passe sont différents</span>}
                    {pwdMatch && <span className="field-msg ok">Les mots de passe sont identiques</span>}
                  </div>
                </div>
                {/* Communication prefs at step 1 */}
                <div style={{ background: "#f8f8f8", borderRadius: 10, padding: "12px 14px", marginTop: 4 }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: "#666", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 }}>Préférences de communication</p>
                  <label style={{ display: "flex", alignItems: "flex-start", gap: 8, cursor: "pointer", fontSize: 13, marginBottom: 6 }}>
                    <input type="checkbox" checked={newsReg} onChange={e => setNewsReg(e.target.checked)} style={{ accentColor: GREEN, marginTop: 2, flexShrink: 0 }} />
                    <span>Je souhaite recevoir les communications d'évolutions réglementaires par email</span>
                  </label>
                  <label style={{ display: "flex", alignItems: "flex-start", gap: 8, cursor: "pointer", fontSize: 13 }}>
                    <input type="checkbox" checked={newsLetter} onChange={e => setNewsLetter(e.target.checked)} style={{ accentColor: GREEN, marginTop: 2, flexShrink: 0 }} />
                    <span>Je souhaite recevoir la newsletter d'Evalutoo (1x par mois)</span>
                  </label>
                </div>
              </div>
            )}

            {step === 2 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div className="input-wrap">
                  <label className="input-label">Adresse <span style={{ fontSize: 10, color: GREEN, fontWeight: 600, textTransform: "none", letterSpacing: 0 }}>🔍 Auto-complétion Google</span></label>
                  <input className="input-field" placeholder="Commencez à taper votre adresse..." />
                </div>
                <label style={{ fontSize: 12, display: "flex", gap: 6, alignItems: "center", cursor: "pointer", color: "#666" }}>
                  <input type="checkbox" style={{ accentColor: GREEN }} /> Je n'ai pas trouvé mon adresse — saisir manuellement
                </label>
                <div className="grid-2">
                  <div className="input-wrap"><label className="input-label">Code postal</label><input className="input-field" placeholder="44000" /></div>
                  <div className="input-wrap"><label className="input-label">Ville</label><input className="input-field" placeholder="Ville" /></div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Civilité *</p>
                  <div style={{ display: "flex", gap: 20 }}>
                    <label className="radio-row"><input type="radio" name="civ" defaultChecked style={{ accentColor: GREEN }} /> M.</label>
                    <label className="radio-row"><input type="radio" name="civ" style={{ accentColor: GREEN }} /> Mme</label>
                  </div>
                </div>
                <div className="grid-2">
                  <div className="input-wrap"><label className="input-label">Nom *</label><input className="input-field" /></div>
                  <div className="input-wrap"><label className="input-label">Prénom *</label><input className="input-field" /></div>
                  <div className="input-wrap"><label className="input-label">Email *</label><input className="input-field" type="email" /></div>
                  <div className="input-wrap"><label className="input-label">Téléphone *</label><input className="input-field" maxLength={10} /></div>
                </div>
                <div className="input-wrap">
                  <label className="input-label">Fonction *</label>
                  <select className="input-field"><option>Dirigeant</option><option>Gérant</option></select>
                </div>
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20 }}>
              {step > 1 ? <button className="btn btn-outline" onClick={() => setStep(step - 1)}>Retour</button> : <button className="btn btn-outline" onClick={onBack}>Annuler</button>}
              <button className="btn btn-primary" onClick={() => setStep(step + 1)}>{step === 3 ? "Finaliser" : "Étape suivante"}</button>
            </div>
          </div>
        ) : (
          <div className="login-card" style={{ textAlign: "center" }}>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Félicitations !</h2>
            <p style={{ fontSize: 13, color: "#666", marginBottom: 16 }}>Votre compte a bien été créé</p>
            <div style={{ fontSize: 40, marginBottom: 16 }}>🎉</div>
            <div style={{ background: GREEN, borderRadius: 12, padding: 14, fontWeight: 600, color: DARK, fontSize: 13 }}>Un email vous a été envoyé pour finaliser la création de votre compte.</div>
            <button className="btn btn-primary" style={{ marginTop: 20, width: "100%", justifyContent: "center" }} onClick={onBack}>Se connecter</button>
          </div>
        )}
      </div>
      <div className="login-footer">© EVALUTOO – 2026</div>
    </div>
  );
};

/* ACTIONS */
const ActionsPage = ({ onOpenDossier, initFilter }) => {
  const [selected, setSelected] = useState(initFilter || null);
  const actions = [
    { id: "devis", label: "Attente devis signé", count: 3, color: NAVY },
    { id: "facture", label: "Attente facture", count: 5, color: NAVY },
    { id: "ah", label: "Attente AH signée", count: 2, color: NAVY },
    { id: "msgs", label: "Messages non-lus", count: 7, color: GREEN_DOC },
    { id: "inconforme", label: "Document inconforme", count: 1, color: RED_DOC },
    { id: "controle", label: "Contrôle sur site inconforme", count: 0, color: "#888" },
  ];
  const dossiers = DOSSIERS_DEMO.slice(0, 3);
  return (
    <div>
      <div className="page-title"><Icon name="bell" /> {selected ? `Alertes — ${actions.find(a => a.id === selected)?.label}` : "Mes actions"}</div>
      {!selected ? (
        <div className="grid-3" style={{ gap: 12 }}>
          {actions.map(a => (
            <div key={a.id} className="alert-block" style={{ background: a.count === 0 ? "#888" : a.color, cursor: a.count > 0 ? "pointer" : "default" }} onClick={() => a.count > 0 && setSelected(a.id)}>
              <Icon name="bell" size={16} /><span style={{ flex: 1 }}>{a.label}</span>
              <span style={{ background: "rgba(255,255,255,.25)", borderRadius: "50%", width: 26, height: 26, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, flexShrink: 0 }}>{a.count}</span>
            </div>
          ))}
        </div>
      ) : (
        <div>
          <button className="btn btn-outline btn-sm" style={{ marginBottom: 16 }} onClick={() => setSelected(null)}>← Retour aux alertes</button>
          <div style={{ background: NAVY, color: "#fff", borderRadius: 12, padding: "10px 18px", fontWeight: 600, marginBottom: 16, fontSize: 14 }}>
            {actions.find(a => a.id === selected)?.label} ({actions.find(a => a.id === selected)?.count})
          </div>
          {dossiers.map((d, i) => (
            <div key={i} className="dossier-row" onClick={() => onOpenDossier(d)}>
              <span style={{ fontWeight: 700, fontSize: 14, minWidth: 120 }}>{d.name}</span>
              <span className="chip chip-navy" style={{ fontSize: 11 }}>Travaux</span>
              <div className="dossier-amounts">
                <div><div style={{ fontSize: 10, color: "#888" }}>CEE</div><div className="amount-box">{d.cee}</div></div>
                <div><div style={{ fontSize: 10, color: "#888" }}>MPR</div><div className="amount-box">{d.mpr}</div></div>
                <div><div style={{ fontSize: 10, color: "#888" }}>Total primes</div><div className="amount-box total">{d.total}</div></div>
                <button className="btn btn-green btn-sm">{selected === "msgs" ? "Visualiser / répondre" : "Visualiser"}</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* DASHBOARD */
const DashboardPage = ({ onGoActions, onGoDossiers }) => {
  const [toggle, setToggle] = useState("€");
  const bars = [
    { label: "Isolation Thermique Ext.", pct: 72 }, { label: "PAC AIR/EAU", pct: 60 },
    { label: "Isolation combles perdus", pct: 45 }, { label: "Menuiseries", pct: 38 }, { label: "Ballon Thermodynamique", pct: 28 },
  ];
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <div className="page-title" style={{ marginBottom: 0 }}>Tableau de bord</div>
        <button className="btn btn-green" style={{ gap: 8 }}><Icon name="plus" size={14} /> <a href="http://app.evalutoo.fr/dossiers/creer" target="_blank">Créer un dossier</a> <Icon name="externalLink" size={12} /></button>
      </div>
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <span style={{ fontWeight: 600, fontSize: 13 }}>Montant et quantité de primes</span>
            <div className="stat-toggle">{["Nombre", "€", "GWh"].map(t => <button key={t} className={toggle === t ? "active" : ""} onClick={() => setToggle(t)}>{t}</button>)}</div>
          </div>
          <div className="donut-wrap">
            <svg width="120" height="120" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="50" fill="none" stroke="#f0f0f0" strokeWidth="16" />
              <circle cx="60" cy="60" r="50" fill="none" stroke={GREEN} strokeWidth="16" strokeDasharray="188 126" strokeDashoffset="25" transform="rotate(-90 60 60)" />
              <circle cx="60" cy="60" r="50" fill="none" stroke="#ff9500" strokeWidth="16" strokeDasharray="63 251" strokeDashoffset="-163" transform="rotate(-90 60 60)" />
              <circle cx="60" cy="60" r="50" fill="none" stroke={NAVY} strokeWidth="16" strokeDasharray="41 273" strokeDashoffset="-226" transform="rotate(-90 60 60)" />
              <text x="60" y="65" textAnchor="middle" fontWeight="700" fontSize="18" fill={DARK}>251</text>
            </svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {[{ label: "En cours", color: GREEN }, { label: "Annulés", color: "#ff9500" }, { label: "Incomplets", color: NAVY }, { label: "Clôturés", color: "#ccc" }].map(l => (
                <div key={l.label} className="legend-item"><div className="legend-dot" style={{ background: l.color }} />{l.label}</div>
              ))}
            </div>
          </div>
        </div>
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
            <span style={{ fontWeight: 600, fontSize: 13 }}>Évolution des demandes</span>
            <div className="stat-toggle">{["Nombre", "€"].map(t => <button key={t} className={toggle === t ? "active" : ""}>{t}</button>)}</div>
          </div>
          <svg width="100%" height="130" viewBox="0 0 300 130">
            <line x1="0" y1="120" x2="300" y2="120" stroke="#eee" strokeWidth="1" />
            <polyline fill="none" stroke={GREEN} strokeWidth="2" points="0,90 50,70 100,80 150,50 200,40 250,30 300,35" />
            <polyline fill="none" stroke={NAVY} strokeWidth="2" strokeDasharray="4" points="0,100 50,95 100,90 150,85 200,70 250,65 300,60" />
            <polyline fill="none" stroke="#ccc" strokeWidth="1.5" points="0,110 50,105 100,100 150,95 200,92 250,88 300,85" />
            {["Jan", "Fév", "Mars", "Avr", "Mai", "Juin"].map((m, i) => <text key={m} x={10 + i * 52} y="132" fontSize="9" fill="#888">{m}</text>)}
          </svg>
          <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
            {[{ l: "2022", c: "#ccc" }, { l: "2023", c: NAVY }, { l: "2024", c: GREEN }].map(x => <div key={x.l} className="legend-item"><div style={{ width: 16, height: 2, background: x.c }} />{x.l}</div>)}
          </div>
        </div>
      </div>
      <div className="grid-2">
        <div className="card">
          <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 12 }}>Classement répartition des travaux</div>
          {bars.map((b, i) => (
            <div key={i} className="chart-bar">
              <div style={{ width: 145, fontSize: 11, color: "#555", textAlign: "right", flexShrink: 0 }}>{b.label}</div>
              <div className="chart-bar-fill" style={{ width: `${b.pct * 1.8}px` }} />
              <span style={{ fontSize: 11, color: "#888" }}>{b.pct}%</span>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div className="card" style={{ padding: 16 }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: NAVY, marginBottom: 10 }}>Dossiers en attente d'action</div>
            {[
              { label: "Att. devis signé : 3", id: "devis" },
              { label: "Att. facture : 5", id: "facture" },
              { label: "Att. AH signée : 2", id: "ah" },
              { label: "Documents incomplets : 1", id: "inconforme" },
            ].map(s => (
              <div key={s.label} onClick={() => onGoActions(s.id)} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, padding: "6px 0", cursor: "pointer", borderBottom: "1px solid #f5f5f5" }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: GREEN, flexShrink: 0 }} />
                <span style={{ flex: 1 }}>{s.label}</span>
                <span style={{ color: GREEN, fontSize: 12 }}>→</span>
              </div>
            ))}
            <button onClick={() => onGoActions(null)} className="btn btn-outline btn-sm" style={{ marginTop: 10, width: "100%", justifyContent: "center" }}>Voir toutes mes actions</button>
          </div>
          <div className="card" style={{ padding: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {/* Dossiers en cours → liste dossiers */}
              <div className="stat-card" onClick={() => onGoDossiers("dossiers")}>
                <div className="stat-val" style={{ fontSize: 22, color: GREEN }}>142</div>
                <div className="stat-label">Dossiers en cours →</div>
              </div>
              <div className="stat-card">
                <div className="stat-val" style={{ fontSize: 22 }}>89</div>
                <div className="stat-label">Dossiers clôturés</div>
              </div>
              {/* Att. action → page actions */}
              <div className="stat-card" onClick={() => onGoActions(null)}>
                <div className="stat-val" style={{ fontSize: 22, color: RED_DOC }}>12</div>
                <div className="stat-label">Att. action →</div>
              </div>
              {/* Incomplets → action inconforme */}
              <div className="stat-card" onClick={() => onGoActions("inconforme")}>
                <div className="stat-val" style={{ fontSize: 22, color: "#ff9500" }}>8</div>
                <div className="stat-label">Incomplets →</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* DOSSIERS LIST */
const DossiersPage = ({ onOpenDossier }) => {
  const [showFilter, setShowFilter] = useState(false);
  const pros = ["Michel DUPONT", "Loïc DUMAS", "Jean PIERRE", "Sophie LEROY"];
  const dossiers = DOSSIERS_DEMO;
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <div className="page-title" style={{ marginBottom: 0 }}><Icon name="folder" /> Dossiers</div>
        <button className="btn btn-green" style={{ marginLeft: "auto", gap: 6 }}><Icon name="plus" size={14} /> <a href="http://app.evalutoo.fr/dossiers/creer" target="_blank">Créer un dossier</a> <Icon name="externalLink" size={12} /></button>
      </div>
      <div style={{ display: "flex", gap: 20, marginBottom: 16, fontSize: 13, flexWrap: "wrap" }}>
        {[{ i: "folder", l: `${dossiers.length} Dossiers au total`, c: GREEN, w: 600 }, { i: "folder", l: "142 Dossiers en cours", c: "#555", w: 400 }, { i: "check", l: "89 Dossiers déposés", c: "#555", w: 400 }].map((s, idx) => (
          <div key={idx} style={{ display: "flex", alignItems: "center", gap: 6, color: s.c, fontWeight: s.w }}><Icon name={s.i} size={14} />{s.l}</div>
        ))}
      </div>
      <button className="btn btn-outline btn-sm" style={{ gap: 6, borderRadius: 8, marginBottom: 12 }} onClick={() => setShowFilter(!showFilter)}>
        <Icon name="filter" size={13} /> Filtrer {showFilter && <Icon name="x" size={12} />}
      </button>
      {showFilter && (
        <div className="filter-box">
          <div className="grid-1" style={{ marginBottom: 10 }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 12, marginBottom: 8 }}>Date création :</div>
              <div className="grid-2" style={{ marginBottom: 8 }}>
                <div className="input-wrap"><label className="input-label">Nom client</label><input className="input-field" style={{ fontSize: 12 }} /></div>
                <div className="input-wrap"><label className="input-label">N° devis</label><input className="input-field" style={{ fontSize: 12 }} /></div>
              </div>
              <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                <div className="input-wrap" style={{ flex: 1 }}><label className="input-label">Créé du</label><input className="input-field" type="date" style={{ fontSize: 12 }} /></div>
                <div className="input-wrap" style={{ flex: 1 }}><label className="input-label">Créé au</label><input className="input-field" type="date" style={{ fontSize: 12 }} /></div>
              </div>
              <div className="input-wrap">
                <label className="input-label">CRÉÉ PAR :</label>
                <select className="input-field" style={{ fontSize: 12 }}>
                  <option value="">- Utilisateur -</option>
                  <option>Loïc DUMAS</option>
                  <option>Marc DUBOIS</option>
                  <option>Jean PIERRE</option>
                  <option>Sophie LEROY</option>
                </select>
              </div>

            </div>
          </div>
        </div>
      )}
      {dossiers.map((d, i) => (
        <div key={i} className="dossier-row" onClick={() => onOpenDossier(d)}>
          <div style={{ width: 4, height: 40, borderRadius: 2, background: d.color, flexShrink: 0 }} />
          <span style={{ fontWeight: 700, fontSize: 14, minWidth: 130 }}>{d.name}</span>
          <span className="chip chip-navy" style={{ fontSize: 11 }}>Travaux</span>
          <div className="dossier-amounts">
            <div><div style={{ fontSize: 10, color: "#888" }}>CEE</div><div className="amount-box">{d.cee}</div></div>
            <div><div style={{ fontSize: 10, color: "#888" }}>MPR</div><div className="amount-box">{d.mpr}</div></div>
            <div><div style={{ fontSize: 10, color: "#888" }}>Total primes</div><div className="amount-box total">{d.total}</div></div>
          </div>
        </div>
      ))}
    </div>
  );
};

/* DOSSIER DETAIL */
const DossierDetailPage = ({ dossier, onBack }) => {
  const travauxBrut = [
    { nom: "Pompe à chaleur air-eau", nb: "1", travauxEuro: 17000, ceeEuro: 4000, mprEuro: 5000 },
    { nom: "Isolation combles perdus", nb: "75 m²", travauxEuro: 3202, ceeEuro: 521, mprEuro: 0 },
    { nom: "Isolation murs ext.", nb: "150 m²", travauxEuro: 22000, ceeEuro: 968, mprEuro: 7500 },
  ];
  const [docModal, setDocModal] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showSimulationModal, setShowSimulationModal] = useState(false);
  const [msg, setMsg] = useState("");
  const [readStatus, setReadStatus] = useState({ 0: true, 1: true, 2: false });
  const [chantierStatutDraft, setChantierStatutDraft] = useState(() => travauxBrut.map(() => ""));
  const [chantierStatutCommitted, setChantierStatutCommitted] = useState(() => travauxBrut.map(() => ""));

  const travaux = travauxBrut.map(t => {
    const totalEuro = t.ceeEuro + t.mprEuro;
    const resteEuro = t.travauxEuro - totalEuro;
    return {
      nom: t.nom,
      nb: t.nb,
      travaux: formatEuroFr(t.travauxEuro),
      cee: `CEE ${formatEuroFr(t.ceeEuro)}`,
      mpr: `MPR ${formatEuroFr(t.mprEuro)}`,
      total: formatEuroFr(totalEuro),
      reste: formatEuroFr(resteEuro),
    };
  });
  const totauxTravaux = travauxBrut.reduce(
    (acc, t) => {
      acc.travauxEuro += t.travauxEuro;
      acc.ceeEuro += t.ceeEuro;
      acc.mprEuro += t.mprEuro;
      return acc;
    },
    { travauxEuro: 0, ceeEuro: 0, mprEuro: 0 }
  );
  const primesTotalesEuro = totauxTravaux.ceeEuro + totauxTravaux.mprEuro;
  const resteTotalProjetEuro = totauxTravaux.travauxEuro - primesTotalesEuro;
  const docs = [
    { name: "Devis", status: "none", fields: [{ label: "Date édition du devis", placeholder: "JJ/MM/AAAA" }, { label: "Date de signature", placeholder: "JJ/MM/AAAA", required: true }] },
    { name: "Justificatif propriété (taxe foncière)", status: "pending", fields: [] },
    { name: "Attestation indivision MPR", status: "refused", fields: [{ label: "Date de naissance", placeholder: "JJ/MM/AAAA", required: true }] },
    { name: "Mandat MPR", status: "none", fields: [] },
    { name: "Avis d'imposition", status: "none", fields: [{ label: "Revenu fiscal de référence", required: true }, { label: "Nb de personnes dans le foyer", required: true }] },
    { name: "Attestation consentement MPR", status: "valid", fields: [] },
    { name: "Facture", status: "none", fields: [{ label: "Date de la facture", placeholder: "JJ/MM/AAAA" }, { label: "Numéro de facture" }] },
    { name: "RIB", status: "pending", fields: [{ label: "IBAN", placeholder: "FR XX XXXX XXXX XXXX XXXX XXX", full: true }, { label: "BIC", placeholder: "XXXXXXXX" }] },
  ];
  const comments = [
    { author: "Admin EVA", date: "18/03/2026", text: "Dossier bien reçu. En attente du devis signé pour traitement." },
    { author: "Admin EVA", date: "20/03/2026", text: "L'attestation d'indivision MPR est refusée - document illisible, merci de recharger." },
  ];
  const msgThread = [
    { who: "Admin EVA", txt: "Bonjour, nous avons besoin du devis signé pour ce dossier.", date: "14/03" },
    { who: "Pro", txt: "Bien reçu, je l'envoie rapidement.", date: "14/03" },
    { who: "Client", txt: "Je transmets les documents ce soir.", date: "15/03" },
  ];
  return (
    <div>
      {docModal && <UploadModal docName={docModal.name} fields={docModal.fields} onClose={() => setDocModal(null)} />}
      {showSimulationModal && <SimulationModal dossier={dossier} onClose={() => setShowSimulationModal(false)} />}
      {showDeleteModal && (
        <Modal title="Pourquoi voulez-vous supprimer ce dossier ?" onClose={() => setShowDeleteModal(false)}>
          <div style={{ width: 52, height: 52, borderRadius: "50%", background: RED_DOC, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", color: "#fff" }}>
            <Icon name="trash" size={22} />
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginBottom: 20, marginTop: 8 }}>
            {["Doublon / Erreur", "Projet abandonné", "Autre acteur CEE"].map(r => (
              <button key={r} className="btn btn-outline btn-sm" style={{ borderRadius: 20 }}>{r}</button>
            ))}
          </div>
          <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }}>Valider</button>
        </Modal>
      )}
      <div className="breadcrumb">
        <span onClick={onBack} style={{ cursor: "pointer", color: GREEN }}>← Dossiers</span> / {dossier?.name || "Loïc DUMAS"}
      </div>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700 }}>{dossier?.name || "Loïc DUMAS"}</h2>
          <p style={{ fontSize: 13, color: "#888" }}>Dossier n°{dossier?.id ?? "000125"}</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" className="btn btn-green btn-sm" onClick={() => setShowSimulationModal(true)}><Icon name="eye" size={13} /> Voir simulation</button>
          <button className="btn btn-outline btn-sm" style={{ color: RED_DOC, borderColor: RED_DOC }} onClick={() => setShowDeleteModal(true)}><Icon name="trash" size={13} /> Annuler le dossier</button>
        </div>
      </div>

      {/* Tableau travaux */}
      <div className="card" style={{ marginBottom: 16, overflowX: "auto" }}>
        <table className="dossier-table">
          <thead>
            <tr><th style={{ textAlign: "center" }}>Projet</th><th style={{ textAlign: "center" }}>Nb/m²</th><th style={{ textAlign: "center" }}>Montant travaux</th><th style={{ textAlign: "center" }}>Prime CEE</th><th style={{ textAlign: "center" }}>Prime MPR</th><th style={{ textAlign: "center" }}>Reste à charge</th><th style={{ textAlign: "center" }}>Statut chantier</th><th style={{ textAlign: "center" }}>Statut CEE</th><th style={{ textAlign: "center" }}  >Statut MaPrimeRénov'</th></tr>
          </thead>
          <tbody>
            {travaux.map((t, i) => (
              <tr key={i}>
                <td style={{ fontWeight: 500 }}>{t.nom}</td><td>{t.nb}</td>
                <td><div className="amount-box">{t.travaux}</div></td>
                <td><div className="amount-box">{t.cee}</div></td>
                <td><div className="amount-box">{t.mpr}</div></td>
                <td><div className="amount-box">{t.reste}</div></td>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
                    <select
                      className="input-field"
                      style={{ fontSize: 12, minWidth: 0, flex: "1 1 160px", maxWidth: 280 }}
                      value={chantierStatutDraft[i]}
                      onChange={e =>
                        setChantierStatutDraft(d => {
                          const n = [...d];
                          n[i] = e.target.value;
                          return n;
                        })
                      }
                    >
                      <option value="">- Indiquer le statut du chantier -</option>
                      <option value="attenteSignature">Attente signature</option>
                      <option value="enCours">Devis signé - chantier en cours</option>
                      <option value="facture">Facturé à 100%</option>
                      <option value="annule">Annulé</option>
                    </select>
                    {chantierStatutDraft[i] !== chantierStatutCommitted[i] && (
                      <button
                        type="button"
                        className="btn btn-sm btn-green"
                        style={{ padding: "6px 10px", flexShrink: 0 }}
                        title="Enregistrer ce statut"
                        onClick={() =>
                          setChantierStatutCommitted(c => {
                            const n = [...c];
                            n[i] = chantierStatutDraft[i];
                            return n;
                          })
                        }
                      >
                        <Icon name="check" size={14} />
                      </button>
                    )}
                  </div>
                </td>
                <td><span className="status-badge status-waiting">Att. signature</span></td>
                <td><span className="status-badge status-waiting">Att. signature</span></td>
              </tr>
            ))}
            <tr style={{ fontWeight: 700, background: "#fafafa" }}>
              <td>Total</td>
              <td />
              <td><div className="amount-box">{formatEuroFr(totauxTravaux.travauxEuro)}</div></td>
              <td><div className="amount-box">{formatEuroFr(totauxTravaux.ceeEuro)}</div></td>
              <td><div className="amount-box">{formatEuroFr(totauxTravaux.mprEuro)}</div></td>
              <td><div className="amount-box total">{formatEuroFr(resteTotalProjetEuro)}</div></td>
              <td />
              <td colSpan={2} />
            </tr>
          </tbody>
        </table>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 310px", gap: 16 }}>
        <div>
          {/* Documents */}
          <div style={{ fontWeight: 700, marginBottom: 12, fontSize: 15 }}>Documents</div>
          <div className="grid-2">
            {docs.map((d, i) => (
              <div key={i} className="doc-status-row">
                <span style={{ flex: 1, fontSize: 12, fontWeight: 500 }}>{d.name}</span>
                <DocStatusBtn status={d.status} onClick={() => setDocModal(d)} onDownload={() => { }} />
              </div>
            ))}
          </div>

          {/* Commentaires Evalutoo — lecture seule */}
          <div style={{ marginTop: 16 }}>
            <div style={{ fontWeight: 700, marginBottom: 10, fontSize: 14, display: "flex", alignItems: "center", gap: 8 }}>
              Commentaires Evalutoo
              <span style={{ fontSize: 11, color: "#888", fontWeight: 400, fontStyle: "italic" }}>— lecture seule</span>
            </div>
            <div className="comments-block">
              {comments.map((c, i) => (
                <div key={i} className="comment-item">
                  <div className="comment-meta">{c.author} — {c.date}</div>
                  <div>{c.text}</div>
                </div>
              ))}
              {comments.length === 0 && <p style={{ fontSize: 13, color: "#aaa", fontStyle: "italic" }}>Aucun commentaire pour le moment.</p>}
            </div>
          </div>
        </div>

        {/* Fil de discussion */}
        <div>
          <div style={{ fontWeight: 700, marginBottom: 12, fontSize: 14 }}>Fil de discussion</div>
          <div className="msg-thread" style={{ marginBottom: 12 }}>
            {msgThread.map((m, i) => (
              <div key={i}>
                <div className="msg-meta">
                  <span>{m.who} — {m.date}</span>
                  <button onClick={() => setReadStatus(r => ({ ...r, [i]: !r[i] }))}
                    style={{ background: "none", border: "none", cursor: "pointer", color: readStatus[i] ? GREEN_DOC : "#bbb", display: "flex", alignItems: "center" }}
                    title={readStatus[i] ? "Marquer non-lu" : "Marquer lu"}>
                    <Icon name={readStatus[i] ? "eye" : "eyeOff"} size={12} />
                  </button>
                </div>
                <div className={`msg-bubble ${m.who === "Pro" ? "msg-pro" : m.who === "Client" ? "msg-client" : "msg-admin"}`}>{m.txt}</div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <input className="input-field" placeholder="Votre message..." value={msg} onChange={e => setMsg(e.target.value)} style={{ flex: 1, fontSize: 12 }} />
            <button className="btn btn-primary" style={{ padding: "8px 12px" }}><Icon name="send" size={14} /></button>
          </div>
        </div>
      </div>
    </div>
  );
};

const parseUserDisplayName = name => {
  if (!name?.trim()) return { nom: "", prenom: "" };
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return { nom: "", prenom: parts[0] };
  return { nom: parts[parts.length - 1], prenom: parts.slice(0, -1).join(" ") };
};
const joinUserDisplayName = (prenom, nom) => [prenom, nom].filter(Boolean).join(" ").trim();

/* USER FORM MODAL (add / edit) */
const UserFormModal = ({ title, initial, onClose, onSave }) => {
  const { nom: nomInit, prenom: prenomInit } = parseUserDisplayName(initial?.name);
  const [nom, setNom] = useState(nomInit);
  const [prenom, setPrenom] = useState(prenomInit);
  const [email, setEmail] = useState(initial?.email ?? "");
  const [tel, setTel] = useState(initial?.tel ?? "");
  const [role, setRole] = useState(initial?.role ?? "Direction");

  const submit = () => {
    const payload = {
      name: joinUserDisplayName(prenom, nom),
      email: email.trim(),
      tel: tel.trim(),
      role,
    };
    if (!payload.name || !payload.email) return;
    onSave?.(payload);
    onClose();
  };

  return (
    <Modal title={title} onClose={onClose}>
      <div style={{ width: 52, height: 52, borderRadius: "50%", background: "#f0f0f0", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
        <Icon name="user" size={22} />
      </div>
      <div className="grid-2" style={{ marginBottom: 12 }}>
        <div className="input-wrap"><label className="input-label">Nom *</label><input className="input-field" value={nom} onChange={e => setNom(e.target.value)} /></div>
        <div className="input-wrap"><label className="input-label">Prénom *</label><input className="input-field" value={prenom} onChange={e => setPrenom(e.target.value)} /></div>
        <div className="input-wrap"><label className="input-label">Email *</label><input className="input-field" type="email" value={email} onChange={e => setEmail(e.target.value)} /></div>
        <div className="input-wrap"><label className="input-label">Téléphone *</label><input className="input-field" value={tel} onChange={e => setTel(e.target.value)} /></div>
      </div>
      <div className="input-wrap" style={{ marginBottom: 16 }}>
        <label className="input-label">Fonction *</label>
        <select className="input-field" value={role} onChange={e => setRole(e.target.value)}>
          {["Direction", "Administratif", "Resp. commercial", "Resp. technique", "Commercial", "Assistant"].map(r => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <button type="button" className="btn btn-outline" style={{ flex: 1, justifyContent: "center" }} onClick={onClose}>Annuler</button>
        <button type="button" className="btn btn-green" style={{ flex: 1, justifyContent: "center" }} onClick={submit}>{initial ? "Modifier" : "Ajouter"}</button>
      </div>
    </Modal>
  );
};

/** Ligne éditable : affichage seul + crayon ; édition + coche / Annuler */
const InlineEditTextRow = ({ label, value, onCommit, full, type = "text" }) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value ?? ""));
  useEffect(() => {
    if (!editing) setDraft(String(value ?? ""));
  }, [value, editing]);
  const open = () => { setDraft(String(value ?? "")); setEditing(true); };
  const cancel = () => { setDraft(String(value ?? "")); setEditing(false); };
  const save = () => { onCommit(draft); setEditing(false); };
  const display = value !== "" && value != null ? String(value) : "—";
  return (
    <div className="input-wrap" style={full ? { gridColumn: "1/-1" } : {}}>
      <label className="input-label">{label}</label>
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        {editing ? (
          <>
            <input className="input-field" style={{ flex: 1, minWidth: 160, fontSize: 13 }} type={type} value={draft} onChange={e => setDraft(e.target.value)} />
            <button type="button" className="btn btn-sm btn-green" style={{ padding: "6px 10px" }} onClick={save} title="Valider"><Icon name="check" size={14} /></button>
            <button type="button" className="btn btn-sm btn-red" style={{ padding: "6px 10px" }} onClick={cancel}>Annuler</button>
          </>
        ) : (
          <>
            <span style={{ flex: 1, fontSize: 14, fontWeight: 600, minWidth: 0 }}>{display}</span>
            <button type="button" className="btn btn-outline btn-sm" style={{ padding: "6px 10px" }} onClick={open} title="Modifier"><Icon name="edit" size={14} /></button>
          </>
        )}
      </div>
    </div>
  );
};

const InlineEditPasswordRow = ({ label, committedPassword, onCommit, full }) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const open = () => { setDraft(String(committedPassword ?? "")); setShowPwd(false); setEditing(true); };
  const cancel = () => { setEditing(false); setDraft(""); setShowPwd(false); };
  const save = () => { onCommit(draft); setEditing(false); setShowPwd(false); };
  const hasPwd = committedPassword != null && String(committedPassword).length > 0;
  return (
    <div className="input-wrap" style={full ? { gridColumn: "1/-1" } : {}}>
      <label className="input-label">{label}</label>
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        {editing ? (
          <>
            <div style={{ position: "relative", flex: 1, minWidth: 160 }}>
              <input
                type={showPwd ? "text" : "password"}
                autoComplete="new-password"
                className="input-field"
                style={{ fontSize: 13, width: "100%", paddingRight: 40 }}
                value={draft}
                onChange={e => setDraft(e.target.value)}
                placeholder="Saisir le mot de passe"
              />
              <button type="button" onClick={() => setShowPwd(s => !s)} style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#888", padding: 0 }} title={showPwd ? "Masquer" : "Afficher"}>
                <Icon name={showPwd ? "eyeOff" : "eye"} size={15} />
              </button>
            </div>
            <button type="button" className="btn btn-sm btn-green" style={{ padding: "6px 10px" }} onClick={save} title="Valider"><Icon name="check" size={14} /></button>
            <button type="button" className="btn btn-sm btn-red" style={{ padding: "6px 10px" }} onClick={cancel}>Annuler</button>
          </>
        ) : (
          <>
            <span style={{ flex: 1, fontSize: 14, fontWeight: 600, letterSpacing: hasPwd ? 3 : 0 }}>{hasPwd ? "••••••••" : "—"}</span>
            <button type="button" className="btn btn-outline btn-sm" style={{ padding: "6px 10px" }} onClick={open} title="Modifier"><Icon name="edit" size={14} /></button>
          </>
        )}
      </div>
    </div>
  );
};

const InlineEditCivilityRow = ({ value, onCommit }) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  useEffect(() => {
    if (!editing) setDraft(value);
  }, [value, editing]);
  const open = () => { setDraft(value); setEditing(true); };
  const cancel = () => { setDraft(value); setEditing(false); };
  const save = () => { onCommit(draft); setEditing(false); };
  const label = value === "F" ? "Madame" : "Monsieur";
  return (
    <div className="input-wrap" style={{ gridColumn: "1/-1" }}>
      <label className="input-label">Civilité</label>
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        {editing ? (
          <>
            <div style={{ display: "flex", gap: 16, flex: 1, flexWrap: "wrap" }}>
              <label className="radio-row">
                <input type="radio" name="civ-inline" checked={draft === "M"} onChange={() => setDraft("M")} style={{ accentColor: GREEN }} />
                Monsieur
              </label>
              <label className="radio-row">
                <input type="radio" name="civ-inline" checked={draft === "F"} onChange={() => setDraft("F")} style={{ accentColor: GREEN }} />
                Madame
              </label>
            </div>
            <button type="button" className="btn btn-sm btn-green" style={{ padding: "6px 10px" }} onClick={save} title="Valider"><Icon name="check" size={14} /></button>
            <button type="button" className="btn btn-sm btn-red" style={{ padding: "6px 10px" }} onClick={cancel}>Annuler</button>
          </>
        ) : (
          <>
            <span style={{ flex: 1, fontSize: 14, fontWeight: 600 }}>{label}</span>
            <button type="button" className="btn btn-outline btn-sm" style={{ padding: "6px 10px" }} onClick={open} title="Modifier"><Icon name="edit" size={14} /></button>
          </>
        )}
      </div>
    </div>
  );
};

const MonEntreprisePage = ({ onGoMonEspace }) => {
  const storedMe = readLsObject(LS_MON_ENTREPRISE);
  const validTab = t => ["entreprise", "utilisateurs", "documents", "mon espace"].includes(t);

  const [tab, setTab] = useState(() => (validTab(storedMe?.tab) ? storedMe.tab : "entreprise"));
  const [showAddUser, setShowAddUser] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [deleteUser, setDeleteUser] = useState(null);
  const [deleteDoc, setDeleteDoc] = useState(null);
  const [docModal, setDocModal] = useState(null);
  const [prefsDirty, setPrefsDirty] = useState(false);

  const [users, setUsers] = useState(() =>
    Array.isArray(storedMe?.users) && storedMe.users.length ? storedMe.users : [...DEFAULT_MON_ENTREPRISE_USERS],
  );
  const companyDocs = [
    { name: "Assurance RC Pro", status: "valid", uploadFields: [{ label: "N° d'assurance", required: true }] },
    { name: "Assurance décennale", status: "none", uploadFields: [] },
    { name: "Attestation URSSAF", status: "pending", uploadFields: [] },
    { name: "RIB", status: "none", uploadFields: [{ label: "IBAN", placeholder: "FR XX XXXX XXXX XXXX XXXX XXX", full: true }, { label: "BIC", placeholder: "XXXXXXXX" }] },
    { name: "Kbis", status: "valid", uploadFields: [] },
    { name: "RGE", status: "pending", uploadFields: [{ label: "N° RGE", required: true }, { label: "Travaux" }, { label: "Organisme qualificateur" }, { label: "Date début", placeholder: "JJ/MM/AAAA" }, { label: "Date fin", placeholder: "JJ/MM/AAAA" }] },
  ];
  const PREF_COMM_CLIENT = ["au client uniquement", "au client + contact interne en cc", "au client + créateur du dossier en cc"];
  const PREF_COMM_CC = ["au contact interne", "au créateur du dossier"];
  const PREF_COMM_INTERNE = ["au contact interne + client en cc", "au créateur du dossier + client en cc"];

  const [company, setCompany] = useState(() => ({ ...DEFAULT_COMPANY, ...storedMe?.company }));
  const [dirigeant, setDirigeant] = useState(() => ({ ...DEFAULT_DIRIGEANT, ...storedMe?.dirigeant }));
  const [prefs, setPrefs] = useState(() => ({ ...DEFAULT_PREFS, ...storedMe?.prefs }));

  useEffect(() => {
    try {
      localStorage.setItem(
        LS_MON_ENTREPRISE,
        JSON.stringify({ tab, users, company, dirigeant, prefs }),
      );
    } catch {
      /* quota / mode privé */
    }
  }, [tab, users, company, dirigeant, prefs]);

  const touchPrefs = () => setPrefsDirty(true);
  const savePrefsBlock = () => setPrefsDirty(false);

  const companyRows = [
    { key: "rs", label: "Raison sociale" },
    { key: "siret", label: "SIRET" },
    { key: "adresse", label: "Adresse postale", full: true },
    { key: "tel", label: "Téléphone" },
    { key: "email", label: "Email" },
  ];
  const dirigeantRows = [
    { key: "nom", label: "Nom" },
    { key: "prenom", label: "Prénom" },
    { key: "email", label: "Email" },
    { key: "tel", label: "Téléphone" },
    { key: "fonction", label: "Fonction" },
  ];
  return (
    <div>
      {showAddUser && (
        <UserFormModal
          key="add-user"
          title="Ajouter un utilisateur"
          onClose={() => setShowAddUser(false)}
          onSave={payload => setUsers(u => [...u, { ...payload, status: "pending" }])}
        />
      )}
      {editUser && (
        <UserFormModal
          key={editUser.email}
          title="Modifier l'utilisateur"
          initial={editUser}
          onClose={() => setEditUser(null)}
          onSave={payload =>
            setUsers(u => u.map(x => (x.email === editUser.email ? { ...x, ...payload, status: x.status } : x)))
          }
        />
      )}
      {deleteUser && (
        <ConfirmModal
          message={`Supprimer l'utilisateur ${deleteUser.name} ?`}
          onConfirm={() => {
            const email = deleteUser.email;
            setUsers(u => u.filter(x => x.email !== email));
            setEditUser(e => (e?.email === email ? null : e));
          }}
          onClose={() => setDeleteUser(null)}
        />
      )}
      {deleteDoc && <ConfirmModal message={`Confirmer la suppression du document "${deleteDoc}" ?`} onConfirm={() => { }} onClose={() => setDeleteDoc(null)} />}
      {docModal && <UploadModal docName={docModal.name} fields={docModal.uploadFields || []} onClose={() => setDocModal(null)} />}

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div className="page-title" style={{ marginBottom: 0 }}><Icon name="user" /> Mon entreprise</div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span className="chip" style={{ background: "#d4edda", color: "#155724", fontSize: 12, padding: 10 }}>✓ Compte validé</span>
          <button className="btn btn-green" style={{ gap: 6 }}><Icon name="plus" size={14} /> <a href="http://app.evalutoo.fr/dossiers/creer" target="_blank">Créer un dossier</a> <Icon name="externalLink" size={12} /></button>
        </div>
      </div>
      <div className="tab-bar">
        {["entreprise", "utilisateurs", "documents", "mon espace"].map(t => (
          <div key={t} className={`tab${tab === t ? " active" : ""}`} onClick={() => setTab(t)} style={{ textTransform: "capitalize" }}>{t}</div>
        ))}
      </div>

      {/* - Onglet Entreprise - */}
      {tab === "entreprise" && (
        <div className="card">
          <div className="section-title" style={{ marginTop: 0 }}>Informations entreprise</div>
          <div className="grid-2" style={{ marginBottom: 12 }}>
            {companyRows.map(row => (
              <InlineEditTextRow
                key={row.key}
                label={row.label}
                value={company[row.key]}
                full={row.full}
                type={row.key === "email" ? "email" : "text"}
                onCommit={v => setCompany(c => ({ ...c, [row.key]: v }))}
              />
            ))}
            <InlineEditPasswordRow label="Mot de passe (compte entreprise)*" committedPassword={company.password} onCommit={v => setCompany(c => ({ ...c, password: v }))} />
            <InlineEditPasswordRow label="Confirmer le mot de passe *" committedPassword={company.passwordConfirm} onCommit={v => setCompany(c => ({ ...c, passwordConfirm: v }))} />

          </div>
          <div className="separator" />
          <div className="section-title">Dirigeant</div>
          <div className="grid-2" style={{ marginBottom: 12 }}>
            <InlineEditCivilityRow value={dirigeant.civ} onCommit={civ => setDirigeant(d => ({ ...d, civ }))} />
            {dirigeantRows.map(row => (
              <InlineEditTextRow
                key={row.key}
                label={row.label}
                value={dirigeant[row.key]}
                type={row.key === "email" ? "email" : "text"}
                onCommit={v => setDirigeant(d => ({ ...d, [row.key]: v }))}
              />
            ))}

          </div>
          <div className="separator" />
          <div
            style={{
              border: `1.5px solid ${GREEN}`,
              borderRadius: 12,
              padding: 16,
              background: prefsDirty ? "#fffef5" : "#fafafa",
            }}
          >
            <div className="section-title" style={{ marginTop: 0 }}>Mes préférences</div>
            {prefsDirty && (
              <div style={{ fontSize: 12, color: "#856404", marginBottom: 12, fontWeight: 600 }}>
                Ce cadre contient des changements — enregistrez avec le bouton en bas.
              </div>
            )}
            <p style={{ fontSize: 13, color: "#555", marginBottom: 10 }}>Je sélectionne l&apos;utilisateur à qui les communications seront envoyées :</p>
            <select
              className="input-field"
              style={{ width: "100%", maxWidth: 400, marginBottom: 20 }}
              value={prefs.defaultUser}
              onChange={e => { setPrefs(p => ({ ...p, defaultUser: e.target.value })); touchPrefs(); }}
            >
              <option value="responsable">Utilisateur par défaut : responsable</option>
              {users.map(u => (
                <option key={u.email} value={u.email}>{u.name}</option>
              ))}
            </select>
            <p style={{ fontSize: 13, color: "#555", marginBottom: 12 }}>Je souhaite que les communications concernant les dossiers soient envoyées :</p>
            <div style={{ overflowX: "auto" }}>
              <table className="pref-table" style={{ minWidth: 500 }}>
                <thead><tr><th>Client</th><th>Client en copie</th><th>Interne à mon entreprise</th></tr></thead>
                <tbody>
                  <tr>
                    <td>
                      {PREF_COMM_CLIENT.map((label, i) => (
                        <label key={label} className="radio-row">
                          <input
                            type="radio"
                            name="pref-p1"
                            checked={prefs.commClient === i}
                            onChange={() => { setPrefs(p => ({ ...p, commClient: i })); touchPrefs(); }}
                            style={{ accentColor: GREEN }}
                          />
                          {label}
                        </label>
                      ))}
                    </td>
                    <td>
                      {PREF_COMM_CC.map((label, i) => (
                        <label key={label} className="radio-row">
                          <input
                            type="radio"
                            name="pref-p2"
                            checked={prefs.commCc === i}
                            onChange={() => { setPrefs(p => ({ ...p, commCc: i })); touchPrefs(); }}
                            style={{ accentColor: GREEN }}
                          />
                          {label}
                        </label>
                      ))}
                    </td>
                    <td>
                      {PREF_COMM_INTERNE.map((label, i) => (
                        <label key={label} className="radio-row">
                          <input
                            type="radio"
                            name="pref-p3"
                            checked={prefs.commInterne === i}
                            onChange={() => { setPrefs(p => ({ ...p, commInterne: i })); touchPrefs(); }}
                            style={{ accentColor: GREEN }}
                          />
                          {label}
                        </label>
                      ))}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <button type="button" className="btn btn-primary" style={{ marginTop: 16, width: "100%", justifyContent: "center" }} onClick={savePrefsBlock}>
              Enregistrer les modifications (ce bloc uniquement)
            </button>
          </div>
        </div>
      )}

      {/* - Onglet Utilisateurs - */}
      {tab === "utilisateurs" && (
        <div>
          <button className="btn btn-green btn-sm" style={{ marginBottom: 16, gap: 6 }} onClick={() => setShowAddUser(true)}><Icon name="plus" size={13} /> Ajouter</button>
          {users.map((u, i) => (
            <div key={i} className={`user-row ${u.status}`}>
              <span style={{ fontWeight: 700, fontSize: 13, minWidth: 120 }}>{u.name}</span>
              <span className="chip chip-gray" style={{ fontSize: 11 }}>{u.role}</span>
              <span style={{ fontSize: 12, color: "#666" }}>{u.email}</span>
              <span style={{ fontSize: 12, color: "#666", marginLeft: "auto" }}>{u.tel}</span>
              <span className={`chip ${u.status === "active" ? "chip-green" : u.status === "pending" ? "chip-orange" : "chip-red"}`} style={{ fontSize: 11 }}>
                {u.status === "active" ? "Actif" : u.status === "pending" ? "En cours" : "Inactif"}
              </span>
              <button className="btn btn-outline btn-sm" style={{ padding: "4px 8px" }} onClick={() => setEditUser(u)}><Icon name="edit" size={13} /></button>
              <button className="btn btn-outline btn-sm" style={{ padding: "4px 8px", color: RED_DOC, borderColor: RED_DOC }} onClick={() => setDeleteUser(u)}><Icon name="trash" size={13} /></button>
            </div>
          ))}
        </div>
      )}

      {/* - Onglet Documents - */}
      {tab === "documents" && (
        <div>
          <div className="grid-3" style={{ marginBottom: 16 }}>
            {companyDocs.map((d, i) => (
              <div key={i} style={{ background: "#fff", border: "1px solid #eee", borderRadius: 10, padding: "12px 14px", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span style={{ fontSize: 12, fontWeight: 500, flex: 1 }}>{d.name}</span>
                <DocStatusBtn status={d.status} onClick={() => setDocModal(d)} onDownload={() => { }} />
                <button className="btn btn-outline btn-sm" style={{ padding: "4px 8px", color: RED_DOC, borderColor: RED_DOC }} onClick={() => setDeleteDoc(d.name)}><Icon name="trash" size={12} /></button>
              </div>
            ))}
          </div>
          <button className="btn btn-green" style={{ gap: 6 }} onClick={() => setDocModal({ name: "Nouveau document", uploadFields: [] })}><Icon name="plus" size={14} /> Ajouter un document</button>
        </div>
      )}

      {/* - Onglet Mon espace - */}
      {tab === "mon espace" && (
        <div className="card" style={{ maxWidth: 600 }}>
          <div style={{ marginBottom: 16, padding: "8px 12px", background: "#fff3cd", borderRadius: 8, fontSize: 12, color: "#856404", fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
            <Icon name="star" size={14} /> Contact préférentiel pour alertes dossiers clients
          </div>
          <div className={`user-row active`} style={{ marginBottom: 16 }}>
            <span style={{ fontWeight: 700 }}>Michel DUPONT</span>
            <span className="chip chip-gray" style={{ fontSize: 11 }}>Direction</span>
            <span style={{ fontSize: 12, color: "#666" }}>m.dupont@mail.fr</span>
            <span className="chip chip-green" style={{ fontSize: 11, marginLeft: "auto" }}>Actif</span>
          </div>
          <button className="btn btn-primary" style={{ gap: 6 }} onClick={onGoMonEspace}><Icon name="edit" size={14} /> Modifier mon profil</button>
        </div>
      )}
    </div>
  );
};

/* MON ESPACE */
const MonEspacePage = () => {
  const stored = readLsObject(LS_MON_ESPACE);
  const [prof, setProf] = useState(() => ({ ...DEFAULT_PROF_MON_ESPACE, ...stored }));

  useEffect(() => {
    try {
      localStorage.setItem(LS_MON_ESPACE, JSON.stringify(prof));
    } catch {
      /* quota / mode privé */
    }
  }, [prof]);

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <div className="page-title" style={{ marginBottom: 0 }}><Icon name="user" /> Mon espace</div>
        <span style={{ padding: "5px 14px", borderRadius: 20, border: `1.5px solid ${GREEN}`, fontSize: 12, color: GREEN_DOC, fontWeight: 600 }}>
          <Icon name="star" size={12} /> Contact préférentiel pour alertes dossiers clients
        </span>
      </div>
      <div className="card" style={{ maxWidth: 640 }}>
        <div className="section-title" style={{ marginTop: 0 }}>Mes informations</div>
        <div className="grid-2" style={{ marginBottom: 16 }}>
          <InlineEditTextRow label="Nom *" value={prof.nom} onCommit={v => setProf(p => ({ ...p, nom: v }))} />
          <InlineEditTextRow label="Prénom *" value={prof.prenom} onCommit={v => setProf(p => ({ ...p, prenom: v }))} />
          <InlineEditTextRow label="Email *" value={prof.email} type="email" onCommit={v => setProf(p => ({ ...p, email: v }))} />
          <InlineEditTextRow label="Téléphone *" value={prof.tel} onCommit={v => setProf(p => ({ ...p, tel: v }))} />
          <InlineEditPasswordRow label="Mot de passe *" committedPassword={prof.password} onCommit={v => setProf(p => ({ ...p, password: v }))} full />
          <InlineEditPasswordRow label="Confirmer le mot de passe *" committedPassword={prof.passwordConfirm} onCommit={v => setProf(p => ({ ...p, passwordConfirm: v }))} full />
        </div>
        <div className="separator" />
        <div className="section-title">Préférences de communication</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <label style={{ display: "flex", alignItems: "flex-start", gap: 10, cursor: "pointer", fontSize: 13 }}>
            <input type="checkbox" defaultChecked style={{ accentColor: GREEN, marginTop: 2, flexShrink: 0 }} />
            <span>Je souhaite recevoir les communications d'évolutions réglementaires par email</span>
          </label>
          <label style={{ display: "flex", alignItems: "flex-start", gap: 10, cursor: "pointer", fontSize: 13 }}>
            <input type="checkbox" style={{ accentColor: GREEN, marginTop: 2, flexShrink: 0 }} />
            <span>Je souhaite recevoir la newsletter d'Evalutoo (1x par mois)</span>
          </label>
        </div>
        <button className="btn btn-primary" style={{ marginTop: 16 }}>Valider</button>
      </div>
    </div>
  );
};

const BoiteOutilsPage = () => {
  const [q, setQ] = useState("Pompe à chaleur");
  const results = [
    { title: "Pompe à chaleur air-eau", desc: "aide MaPrimeRénov' et CEE — critères d'éligibilité 2025" },
    { title: "Guide installation PAC", desc: "réglementation et normes d'installation à respecter" },
    { title: "PAC géothermique", desc: "critères RGE, montants CEE et MPR applicables" },
  ];
  return (
    <div>
      <div className="page-title"><Icon name="toolbox" /> Boîte à outils</div>
      <p style={{ fontSize: 14, color: "#666", marginBottom: 20, textAlign: "center" }}>Tapez ici ce que vous recherchez...</p>
      <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#fff", border: `1.5px solid ${GREEN}`, borderRadius: 10, padding: "10px 14px", marginBottom: 24, maxWidth: 600, margin: "0 auto 24px" }}>
        <Icon name="search" size={16} />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Ex : Pompe à chaleur, isolation, MaPrimeRénov'..." style={{ border: "none", outline: "none", flex: 1, fontFamily: "'Poppins',sans-serif", fontSize: 14, background: "transparent" }} />
      </div>
      {q && results.map((r, i) => (
        <div key={i} className="toolbox-result">
          <strong style={{ color: NAVY }}>{r.title}</strong> <span style={{ color: "#888", fontSize: 13 }}>— {r.desc}</span>
          <p style={{ fontSize: 12, color: "#666", marginTop: 6 }}>Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua...</p>
          <button className="btn btn-primary btn-sm" style={{ marginTop: 8 }}>voir</button>
        </div>
      ))}
    </div>
  );
};

const AssistancePage = () => (
  <div>
    <div className="page-title"><Icon name="support" /> Assistance technique</div>
    <div className="support-form card">
      <div className="input-wrap" style={{ marginBottom: 12 }}>
        <label className="input-label">Email demandeur *</label>
        <input className="input-field" value="m.dupont@dupont-renov.fr" readOnly style={{ background: "#f8f8f8" }} />
      </div>
      <div className="input-wrap" style={{ marginBottom: 12 }}>
        <label className="input-label">Objet du ticket *</label>
        <input className="input-field" placeholder="Objet de votre demande" />
      </div>
      <div className="input-wrap" style={{ marginBottom: 12 }}>
        <label className="input-label">Type de ticket *</label>
        <select className="input-field">
          <option>Sélectionnez un type</option>
          <option>Bug technique</option>
          <option>Question fonctionnelle</option>
          <option>Demande d'amélioration</option>
          <option>Autre</option>
        </select>
      </div>
      <div className="input-wrap" style={{ marginBottom: 12 }}>
        <label className="input-label">Description *</label>
        <textarea className="input-field" rows={4} placeholder="Décrivez votre problème en détail..." />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20, cursor: "pointer", fontSize: 13, color: "#666" }}>
        <Icon name="paperclip" size={14} /> Pièce jointe
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <button className="btn btn-outline">Annuler</button>
        <button className="btn btn-primary" style={{ gap: 6 }}><Icon name="send" size={14} /> Envoyer</button>
      </div>
    </div>
  </div>
);

const ErrorPage = ({ onBack }) => (
  <div className="page-error-card">
    <div style={{ fontSize: 52, marginBottom: 16 }}>???</div>
    <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>La page demandée n'existe pas ou a été déplacée</h2>
    <button className="btn btn-primary" style={{ marginTop: 20, width: "100%", justifyContent: "center" }} onClick={onBack}>Retourner à l'accueil</button>
  </div>
);

/* -- APP SHELL ------------------------------ */
export default function App() {
  const [auth, setAuth] = useState("login");
  const [page, setPage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [openDossier, setOpenDossier] = useState(null);
  const [actionFilter, setActionFilter] = useState(null);

  if (auth === "login") return <><style>{css}</style><LoginPage onLogin={() => setAuth("app")} onGoRegister={() => setAuth("register")} /></>;
  if (auth === "register") return <><style>{css}</style><RegisterPage onBack={() => setAuth("login")} /></>;

  const navItems = [
    { id: "actions", icon: "bell", label: "Mes actions", badge: true },
    { id: "dashboard", icon: "dashboard", label: "Tableau de bord" },
    { id: "dossiers", icon: "folder", label: "Mes dossiers" },
    { id: "entreprise", icon: "building", label: "Mon entreprise" },
    { id: "monespace", icon: "user", label: "Mon espace" },
    { id: "outils", icon: "toolbox", label: "Boîte à outils" },
    { id: "support", icon: "support", label: "Support informatique" },
  ];

  const goTo = (p) => { setPage(p); setSidebarOpen(false); setOpenDossier(null); setActionFilter(null); };
  const goToActions = (filterId) => { setActionFilter(filterId); setPage("actions"); setSidebarOpen(false); setOpenDossier(null); };
  const goToOpenDossier = (dossier) => { setOpenDossier(dossier); setPage("dossiers"); setSidebarOpen(false); };

  return (
    <>
      <style>{css}</style>
      <div className="app">
        <header className="header">
          <Logo size={20} />
          <div style={{ position: "relative" }}>
            <div className="header-user" onClick={() => setUserMenuOpen(!userMenuOpen)}>
              <div style={{ width: 30, height: 30, borderRadius: "50%", background: GREEN, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 12, color: DARK }}>MD</div>
              <span>Michel DUPONT</span>
              <Icon name={userMenuOpen ? "chevronUp" : "chevronDown"} size={14} />
            </div>
            {userMenuOpen && (
              <div className="header-user-menu">
                <a onClick={() => { goTo("entreprise"); setUserMenuOpen(false); }}>Mon entreprise</a>
                <a onClick={() => { goTo("monespace"); setUserMenuOpen(false); }}>Mon espace</a>
                <a style={{ color: RED_DOC }} onClick={() => { setAuth("login"); setUserMenuOpen(false); }}>Se déconnecter</a>
              </div>
            )}
          </div>
        </header>
        <div className="layout">
          <nav className={`sidebar${sidebarOpen ? " open" : ""}`}>
            <div className="sidebar-item sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)} style={{ color: "#fff" }}>
              <Icon name="menu" size={18} />
              {sidebarOpen && <span className="sidebar-label" style={{ fontWeight: 700 }}>Réduire</span>}
            </div>
            {navItems.map(item => (
              <div key={item.id} className={`sidebar-item${page === item.id ? " active" : ""}`} onClick={() => goTo(item.id)}>
                <Icon name={item.icon} size={18} />
                {item.badge && page !== item.id && <span className="badge" />}
                <span className="sidebar-label">{item.label}</span>
              </div>
            ))}
          </nav>
          <main className="main">
            {page === "actions" && <ActionsPage onOpenDossier={goToOpenDossier} initFilter={actionFilter} />}
            {page === "dashboard" && <DashboardPage onGoActions={goToActions} onGoDossiers={goTo} />}
            {page === "dossiers" && !openDossier && <DossiersPage onOpenDossier={goToOpenDossier} />}
            {page === "dossiers" && openDossier && <DossierDetailPage dossier={openDossier} onBack={() => setOpenDossier(null)} />}
            {page === "entreprise" && <MonEntreprisePage onGoMonEspace={() => goTo("monespace")} />}
            {page === "monespace" && <MonEspacePage />}
            {page === "outils" && <BoiteOutilsPage />}
            {page === "support" && <AssistancePage />}
            {page === "error" && <ErrorPage onBack={() => goTo("dashboard")} />}
          </main>
        </div>
        <footer style={{ background: "#fff", borderTop: "1px solid #eee", padding: "10px 24px", fontSize: 12, color: "#888", textAlign: "center" }}>
          © EVALUTOO – 2026
        </footer>
      </div>
    </>
  );
}
