describe("SonarQube Cloud público", () => {
  it("confere a revisão e captura o painel da master", () => {
    cy.viewport(1550,1300);
    cy.visit("https://sonarcloud.io/summary/overall?id=Lucas-715_GAMEHunter&branch=master");
    cy.contains("28dd70c", {timeout:30000}).should("be.visible");
    cy.contains(/Reliability|Confiabilidade/).should("be.visible");
    cy.screenshot("painel-publico", {capture:"viewport",overwrite:true});
  });
  it("confere a lista de apontamentos", () => {
    cy.viewport(1550,1300);
    cy.visit("https://sonarcloud.io/project/issues?id=Lucas-715_GAMEHunter&branch=master");
    cy.contains(/77\b/, {timeout:30000}).should("be.visible");
    cy.contains(/\.ts(x)?\b/, {timeout:15000}).should("be.visible");
    cy.screenshot("lista-publica", {capture:"viewport",overwrite:true});
  });
});
