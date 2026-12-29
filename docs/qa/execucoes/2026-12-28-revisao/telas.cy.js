describe("Revisão de telas", () => {
  let painel;
  before(() => {
    cy.request('/api/games/dashboard').then(({body}) => {
      expect(body.games).to.have.length.greaterThan(0);
      painel = body;
    });
  });
  for (const [width,height] of [[390,844],[1366,900]]) {
    for (const [label,route,selector] of [
      ['inicio','/','main h1'],
      ['lista','/','main table tbody tr'],
      ['jogo','/game','[title="Recomendar preço"]'],
      ['alertas','/wishlist','main button'],
      ['sobre','/about','h1'],
      ['contato','/contact','main form'],
      ['privacidade','/privacy','h1']
    ]) {
      it(label + ' em ' + width, () => {
        cy.viewport(width,height);
        let path = route;
        cy.intercept('GET','/api/games/dashboard',{body:painel});
        // A evidência do ganho de XP requer uma oferta com score de pelo menos 80.
        if (label === 'jogo') {
          const offers = painel.games.filter(g => g.priceSource !== 'reference' && g.opportunityScore >= 80);
          const game = offers.find(g => g.steamAppId === '1091500') ?? offers[0];
          expect(game, 'oferta elegível no painel').to.exist;
          path = '/game/' + encodeURIComponent(game.id);
          cy.intercept('GET','/api/games/' + encodeURIComponent(game.id),{body:{game}});
        }
        cy.visit(path, {onBeforeLoad(win) {win.sessionStorage.setItem('gh_splash_shown','1');}});
        cy.get(selector).first().should('be.visible');
        if (label === 'lista') cy.get(selector).first().scrollIntoView({offset:{top:-160,left:0}});
        if (label === 'jogo') {
          cy.contains('output[role="status"]', '+30 XP');
          if (width === 390) {
            cy.screenshot('xp-mobile', {capture:'viewport',overwrite:true});
            cy.contains('nav [data-link="rank"]', '+30 XP').should('be.visible');
            cy.get('output[role="status"]').should($text => {
              expect($text[0].getBoundingClientRect().width, 'área do aviso sobre o conteúdo').to.be.at.most(1);
            });
          }
          cy.get('output[role="status"]').should('be.empty');
          cy.get('nav [data-link="rank"] svg').should('be.visible');
        }
        cy.document().then(doc => doc.fonts.ready);
        cy.get('main').should($main => {
          const images = [...$main[0].querySelectorAll('img')];
          expect(images.filter(el => el.getBoundingClientRect().top < height && el.getBoundingClientRect().bottom > 0).every(el => el.complete)).to.eq(true);
        });
        cy.screenshot(label+'-'+width,{capture:'viewport',overwrite:true});
        cy.get('html').should($root => expect($root[0].scrollWidth).to.be.at.most($root[0].clientWidth+1));
      });
    }
  }
});
