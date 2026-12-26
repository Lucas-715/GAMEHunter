Cypress.Commands.add("evidencia", (nome: string, painel = "completo") => {
  if (Cypress.expose("evidencias")) {
    // As specs HTTP não abrem uma página. Capture só o log do Cypress no Chrome.
    cy.screenshot(nome, {
      capture: "runner",
      overwrite: true,
      ...(painel === "api" && { clip: { x: 0, y: 0, width: 450, height: 980 } }),
    });
  }
});
