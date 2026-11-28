// ===================================================
//  바로가기 카드 (사이트에서 직접 추가/삭제, 이 브라우저에 저장)
// ===================================================

addWidget({
  title: '🔗 바로가기',
  render(body) {
    let links = Hub.load('links', [
      { name: 'HoYoLAB', url: 'https://www.hoyolab.com/' },
      { name: '내 GitHub 레포', url: `https://github.com/${Hub.REPO}` },
    ]);

    function draw() {
      body.innerHTML = `
        <div class="list"></div>
        <div style="display:flex;gap:6px;margin-top:12px">
          <input class="name" placeholder="이름" style="width:90px">
          <input class="url" placeholder="https://..." style="flex:1">
          <button class="btn ghost add" style="padding:8px 12px">추가</button>
        </div>`;
      const list = body.querySelector('.list');
      links.forEach((l, i) => {
        const row = document.createElement('div');
        row.className = 'row';
        row.innerHTML = `<a class="link" target="_blank" rel="noopener"></a><button class="btn" style="background:none;color:var(--dim);padding:0 4px">✕</button>`;
        const a = row.querySelector('a');
        a.textContent = l.name;
        a.href = /^https?:\/\//.test(l.url) ? l.url : '#';
        row.querySelector('button').onclick = () => { links.splice(i, 1); Hub.save('links', links); draw(); };
        list.appendChild(row);
      });
      body.querySelector('.add').onclick = () => {
        const name = body.querySelector('.name').value.trim();
        const url = body.querySelector('.url').value.trim();
        if (!name || !/^https?:\/\//.test(url)) return;
        links.push({ name, url });
        Hub.save('links', links);
        draw();
      };
    }
    draw();
  },
});
