(function () {
  // Single source of truth for all chapters (add Chapter 5+ here later)
  const CHAPTERS = [
    {
      num: 'Ch.1',
      file: 'ch01_epipolar_and_F.html',
      title: '对极几何、基础矩阵 F 与 RANSAC'
    },
    {
      num: 'Ch.2',
      file: 'ch02_camera_projection.html',
      title: '针孔相机投影、内参 K 与反投影'
    },
    {
      num: 'Ch.3',
      file: 'ch03_essential_and_homography.html',
      title: '双视图重建、本质矩阵 E 与单应 H'
    },
    {
      num: 'Ch.4',
      file: 'ch04_svd_pose_and_world_coords.html',
      title: 'E 的 SVD 分解、位姿链路与世界坐标'
    }
  ];

  function getCurrentFile() {
    const p = window.location.pathname;
    const seg = p.split('/').pop() || 'index.html';
    if (!seg.includes('.')) return seg + '.html';
    return seg;
  }

  function cleanHeadingText(el) {
    // Prefer raw text without KaTeX duplicate mathml+html doubling
    const clone = el.cloneNode(true);
    clone.querySelectorAll('.katex-mathml').forEach(n => n.remove());
    return clone.textContent.replace(/\s+/g, ' ').trim();
  }

  function buildSidebar() {
    const currentFile = getCurrentFile();
    const currentIdx = CHAPTERS.findIndex(c => c.file === currentFile);

    // Collect h2 & h3 headings inside article.paper
    const paper = document.querySelector('article.paper');
    const headings = paper ? Array.from(paper.querySelectorAll('h2, h3')) : [];
    headings.forEach((h, idx) => {
      if (!h.id) h.id = 'sec-' + (idx + 1);
    });

    // Toggle button & backdrop for narrow screens
    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'sfm-toc-toggle';
    toggleBtn.type = 'button';
    toggleBtn.textContent = '☰ 目录';

    const backdrop = document.createElement('div');
    backdrop.className = 'sfm-toc-backdrop';

    const closeDrawer = () => document.body.classList.remove('sfm-toc-open');
    toggleBtn.addEventListener('click', () => document.body.classList.toggle('sfm-toc-open'));
    backdrop.addEventListener('click', closeDrawer);

    // Sidebar nav
    const nav = document.createElement('nav');
    nav.className = 'sfm-toc-sidebar';
    nav.setAttribute('aria-label', 'SfM 章节目录');

    const header = document.createElement('div');
    header.className = 'sfm-toc-header';
    header.innerHTML = '<a href="./index.html">SfM 学习笔记目录</a><span>4 章</span>';
    nav.appendChild(header);

    const chList = document.createElement('ul');
    chList.className = 'sfm-toc-chapters';

    const secLinks = [];

    CHAPTERS.forEach((ch, idx) => {
      const li = document.createElement('li');
      li.className = 'sfm-toc-chapter' + (idx === currentIdx ? ' is-current' : '');

      const a = document.createElement('a');
      a.className = 'sfm-toc-ch-link';
      a.href = './' + ch.file;
      a.innerHTML = `<span class="sfm-toc-ch-num">${ch.num}</span>${ch.title}`;
      li.appendChild(a);

      // Expand current chapter's in-page headings
      if (idx === currentIdx && headings.length > 0) {
        const subUl = document.createElement('ul');
        subUl.className = 'sfm-toc-sections';

        headings.forEach(h => {
          const subLi = document.createElement('li');
          const subA = document.createElement('a');
          subA.className = 'sfm-toc-sec-link ' + (h.tagName === 'H3' ? 'level-h3' : 'level-h2');
          subA.href = '#' + h.id;
          subA.textContent = cleanHeadingText(h);
          subA.addEventListener('click', closeDrawer);
          subLi.appendChild(subA);
          subUl.appendChild(subLi);
          secLinks.push({ id: h.id, el: h, link: subA });
        });

        li.appendChild(subUl);
      }

      chList.appendChild(li);
    });

    nav.appendChild(chList);

    // Sidebar bottom actions
    const actions = document.createElement('div');
    actions.className = 'sfm-toc-actions';

    const homeBtn = document.createElement('a');
    homeBtn.className = 'sfm-toc-btn';
    homeBtn.href = './index.html';
    homeBtn.textContent = '返回总目录页';
    actions.appendChild(homeBtn);

    const printBtn = document.createElement('button');
    printBtn.className = 'sfm-toc-btn';
    printBtn.type = 'button';
    printBtn.textContent = '打印 / 导出 PDF';
    printBtn.addEventListener('click', () => window.print());
    actions.appendChild(printBtn);

    nav.appendChild(actions);

    document.body.prepend(backdrop);
    document.body.prepend(nav);
    document.body.prepend(toggleBtn);

    // Add Prev / Next chapter pager before footer
    if (paper && currentIdx !== -1) {
      const footer = paper.querySelector('footer.paper-footer');
      const pager = document.createElement('div');
      pager.className = 'sfm-pager';

      const prevSpan = document.createElement('span');
      if (currentIdx > 0) {
        const prev = CHAPTERS[currentIdx - 1];
        prevSpan.innerHTML = `<a href="./${prev.file}">&larr; 上一章：${prev.num} ${prev.title}</a>`;
      }

      const nextSpan = document.createElement('span');
      if (currentIdx < CHAPTERS.length - 1) {
        const next = CHAPTERS[currentIdx + 1];
        nextSpan.innerHTML = `<a href="./${next.file}">下一章：${next.num} ${next.title} &rarr;</a>`;
      }

      pager.appendChild(prevSpan);
      pager.appendChild(nextSpan);
      if (footer) paper.insertBefore(pager, footer);
      else paper.appendChild(pager);
    }

    // ScrollSpy: highlight active section while scrolling
    if (secLinks.length > 0) {
      let ticking = false;
      function updateActive() {
        ticking = false;
        const scrollPos = window.scrollY + 120;
        let activeItem = secLinks[0];
        for (let i = 0; i < secLinks.length; i++) {
          if (secLinks[i].el.offsetTop <= scrollPos) {
            activeItem = secLinks[i];
          }
        }
        secLinks.forEach(item => {
          item.link.classList.toggle('is-active', item === activeItem);
        });
      }
      window.addEventListener('scroll', () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateActive);
        }
      }, { passive: true });
      updateActive();
    }
  }

  // Wait slightly after KaTeX auto-render so headings render cleanly
  window.addEventListener('load', buildSidebar);
})();
