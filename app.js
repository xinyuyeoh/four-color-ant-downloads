'use strict';

const byId = (id) => document.getElementById(id);
const releasesUrl = 'https://github.com/xinyuyeoh/four-color-ant-releases/releases';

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

function renderHistory(releases) {
  const query = byId('search').value.trim().toLowerCase();
  const matches = releases.filter((release) =>
    [release.version, release.name, release.date, ...release.changes]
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
    identity.append(element('h3', release.version), date);
    notes.append(changeList(release), element('p', release.name, 'file-name'));
    actions.append(
      link(release.download, '下载 ZIP', 'download'),
      element('span', packageSize(release), 'size'),
      link(release.release, 'GitHub 版本详情', 'release-detail'),
    );
    row.append(identity, notes, actions);
    fragment.append(row);
  }

  byId('releases').replaceChildren(fragment);
}

async function loadCatalog() {
  const response = await fetch('releases.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('版本信息无法读取');
  const catalog = await response.json();
  const latest = catalog.releases.find((release) => release.id === catalog.latest);
  if (!latest) throw new Error('版本目录缺少最新版');

  byId('latest').replaceChildren(
    element('span', '最新版', 'badge'),
    element('h2', latest.version),
    element('p', latest.date + ' ' + latest.time + '（北京时间） · ' + packageSize(latest), 'meta'),
    changeList(latest),
    link(latest.download, '下载最新版 ZIP', 'download'),
  );
  byId('updated').textContent = '最近改动 ' + latest.date;
  byId('search').addEventListener('input', () => renderHistory(catalog.releases));
  renderHistory(catalog.releases);
}

loadCatalog().catch(() => {
  byId('latest').replaceChildren(
    element('p', '版本目录暂时无法读取。'),
    link(releasesUrl, '在 GitHub 查看版本', 'download'),
  );
  byId('count').textContent = '版本加载失败';
});
