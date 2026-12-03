import './index.css';
import html from './index.html?raw';
import script from './index.js?raw';
import { mount } from './mount.jsx';

// 在模块作用域生成链接，避免内联事件中的 URL 被 document.URL 遮蔽。
const directory = new URL(window.location.href);
directory.search = '';
directory.hash = '';
if (/\/index\.html$/.test(directory.pathname)) {
  directory.pathname = directory.pathname.slice(0, -'index.html'.length);
} else if (!directory.pathname.endsWith('/')) {
  directory.pathname += '/';
}

const template = document.createElement('template');
template.innerHTML = html;
const destinations = ['game-friction.html', 'game-coulomb.html'];
template.content.querySelectorAll('.node.playable').forEach((node, index) => {
  const destination = destinations[index];
  if (!destination) return;
  const link = document.createElement('a');
  for (const attribute of node.attributes) {
    if (attribute.name !== 'onclick') link.setAttribute(attribute.name, attribute.value);
  }
  link.href = new URL(destination, directory).href;
  link.style.color = 'inherit';
  link.style.textDecoration = 'none';
  link.append(...node.childNodes);
  node.replaceWith(link);
});
mount(template.innerHTML, script);
