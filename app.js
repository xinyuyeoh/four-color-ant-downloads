'use strict';

const byId = (id) => document.getElementById(id);
const latestReleaseUrl = 'https://github.com/xinyuyeoh/four-color-ant-releases/releases/latest';

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function link(url, text, className) {
  const anchor = element('a', text, className);
  anchor.href = url;
  return anchor;
}

function packageSize(release) {
  return (release.bytes / 1048576).toFixed(1) + ' MiB';
}

function changeList(release) {
  const list = element('ul', undefined, 'changes');
  for (const change of release.changes) list.append(element('li', change));
  return list;
}

function renderHistory({ releases, first }) {
  const query = byId('search').value.trim().toLowerCase();
  const matches = releases.filter((release) =>
    [release.version, release.kind, release.name, release.date, ...release.changes]
      .join(' ').toLowerCase().includes(query)
  );
  byId('count').textContent = matches.length + ' 个版本';
  byId('empty').hidden = matches.length > 0;
  const fragment = document.createDocumentFragment();

  for (const release of matches) {
    const row = element('article', undefined, 'release');
    const identity = element('div');
    const notes = element('div');
    const actions = element('div');
    const date = element('time', release.date + ' ' + release.time);
    date.dateTime = release.updatedAt;
    const label = release.id === first ? '第一版 · ' + release.kind : release.kind;
    identity.append(element('h3', release.version), element('span', label, 'tag'), date);
    notes.append(changeList(release), element('p', release.name, 'file-name'));
    actions.append(
      link(release.download, '下载此版本', 'download'),
      element('span', packageSize(release), 'size'),
      link(release.release, 'GitHub 版本详情', 'release-detail'),
    );
    row.append(identity, notes, actions);
    fragment.append(row);
  }

  byId('releases').replaceChildren(fragment);
}

async function readCatalog() {
  const embedded = byId('release-catalog')?.textContent.trim();
  if (embedded) return JSON.parse(embedded);
  const response = await fetch('releases.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('版本信息无法读取');
  return response.json();
}

async function loadCatalog() {
  const catalog = await readCatalog();
  const latest = catalog.releases.find((release) => release.id === catalog.latest);
  if (!latest) throw new Error('版本目录缺少最新版');

  byId('latest').replaceChildren(
    element('span', latest.id === catalog.first ? '最新版 · 第一版' : '最新版', 'badge'),
    element('h2', latest.version),
    element('div', latest.kind, 'type'),
    element('p', latest.date + ' ' + latest.time + '（北京时间） · ' + packageSize(latest), 'meta'),
    changeList(latest),
    link(latest.download, '下载最新版', 'download'),
  );
  byId('updated').textContent = '最近改动 ' + latest.date;
  byId('search').addEventListener('input', () => renderHistory(catalog));
  renderHistory(catalog);
}

loadCatalog().catch(() => {
  byId('latest').replaceChildren(
    element('p', '版本目录暂时无法读取。'),
    link(latestReleaseUrl, '在 GitHub 查看最新版', 'download'),
  );
  byId('count').textContent = '版本加载失败';
});
