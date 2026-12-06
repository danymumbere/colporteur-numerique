// ============================================================================
// Colporteur Numérique — Point d'entrée principal (app.js)
// Initialise l'application une fois le DOM complètement chargé.
// Studio graphique web intégré pour visuels d'apologétique et versets théologiques.
// ============================================================================

import { initUI } from "./ui.js";

/**
 * Fonction d'amorçage de l'application Colporteur Numérique.
 * Vérifie l'environnement du navigateur et lance l'interface utilisateur.
 */
function bootstrapApplication() {
  const version = "1.0.0";
  const environment = "client-standalone";
  console.log(`Démarrage de Colporteur Numérique v${version} [${environment}]`);
  
  try {
    initUI();
  } catch (initializationError) {
    console.error("Échec critique de l'initialisation UI:", initializationError);
    const statusEl = document.getElementById("status-msg");
    if (statusEl) {
      statusEl.textContent = "Erreur de chargement de l'application.";
    }
  }
}

// Écoute de l'événement DOMContentLoaded pour garantir la disponibilité du DOM
document.addEventListener("DOMContentLoaded", () => {
  bootstrapApplication();
});
