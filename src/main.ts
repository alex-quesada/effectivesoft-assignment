import './styles.scss';

const app = document.getElementById('app') as HTMLElement;

const render = () => {
    renderSignIn();
};

const cloneTemplate = (id: string): DocumentFragment => {
  const tpl = document.getElementById(id) as HTMLTemplateElement | null;
  if (!tpl) throw new Error(`Template ${id} not found`);
  return tpl.content.cloneNode(true) as DocumentFragment;
};

const renderSignIn = () => {
  app.innerHTML = '';
  app.appendChild(cloneTemplate('signin-template'));

}

render();