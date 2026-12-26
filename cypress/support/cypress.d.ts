declare namespace Cypress {
  interface Chainable {
    /** Registra o estado atual do teste ao executar npm run cy:evidencias. */
    evidencia(nome: string, painel?: "completo" | "api"): Chainable<void>;
  }
}
