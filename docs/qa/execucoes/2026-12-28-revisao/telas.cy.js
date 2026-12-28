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
      ['jogo','/game/1091500','[title="Recomendar preço"]'],
      ['alertas','/wishlist','main button'],
      ['sobre','/about','h1'],
      ['contato','/contact','main form'],
      ['privacidade','/privacy','h1']
    ]) {
      it(label + ' em ' + width, () => {
        cy.viewport(width,height);
        const game = painel.games.find(g => g.steamAppId === '1091500');
        expect(game).to.exist;
        cy.intercept('GET','/api/games/dashboard',{body:painel});
        cy.intercept('GET','/api/games/1091500',{body:{game}});
        cy.visit(route, {onBeforeLoad(win) {win.sessionStorage.setItem('gh_splash_shown','1');}});
        cy.get(selector).first().should('be.visible');
        if (label === 'lista') cy.get(selector).first().scrollIntoView({offset:{top:-160,left:0}});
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
