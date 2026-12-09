(function () {
  "use strict";
  const app = document.getElementById("app");
  const artists = window.COLLECTION;

  if (!Array.isArray(artists)) {
    app.textContent = "Не удалось прочитать data.js. Проверьте кавычки и запятые.";
    return;
  }

  // Создаёт элемент. Текст из data.js вставляется только как текст, не как HTML.
  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs || {})) node.setAttribute(key, value);
    node.append(...children.filter(Boolean));
    return node;
  }

  // Картинка или заглушка, если путь пуст или файл не найден.
  function picture(src, alt, label) {
    const stub = () => el("span", { class: "stub", "aria-hidden": "true" }, el("span", {}, label));
    if (!src) return stub();
    const img = el("img", { src, alt });
    img.addEventListener("error", () => img.replaceWith(stub()));
    return img;
  }

  function home() {
    const cards = artists.map((a) =>
      el("li", { class: "card" },
        el("a", { href: "#" + a.id },
          el("span", { class: "frame" }, el("span", { class: "shot" }, picture(a.photo, "", "фото"))),
          el("span", { class: "card-name" }, a.name))));
    return [
      el("header", { class: "masthead" },
      el("h1", {}, "МОИ ДРУЗЬЯ"),
      el("p", { class: "tagline" }, "рекомендую их послушать, умные вещи говорят")),
      el("ul", { class: "cards" }, ...cards),
    ];
  }

  function info(a) {
    const facts = a.facts || [];
    const links = (a.links || []).filter(([, url]) => /^https?:\/\//i.test(url));
    const bio = (a.bio || "Здесь будет биография или описание.").split(/\n\s*\n/);
    return el("aside", { class: "about" },
      el("div", { class: "portrait" }, picture(a.photo, a.name, "фото")),
      el("div", { class: "about-text" },
        el("h1", {}, a.name),
        el("p", { class: "summary" }, a.summary || "Краткая информация появится позже."),
        facts.length && el("dl", {}, ...facts.map(([k, v]) => el("div", {}, el("dt", {}, k), el("dd", {}, v)))),
        ...bio.map((p) => el("p", { class: "bio" }, p)),
        links.length && el("ul", { class: "links" }, ...links.map(([label, url]) =>
          el("li", {}, el("a", { href: url, target: "_blank", rel: "noopener" }, label))))));
  }

  function release(album) {
    const tracks = album.tracks || [];
    return el("article", { class: "release" },
      el("header", {},
        el("h2", {}, album.title || "Без названия"),
        album.year && el("span", { class: "year" }, String(album.year))),
      el("div", { class: "cover" }, picture(album.cover, "Обложка: " + album.title, "обложка")),
      tracks.length
        ? el("ol", { class: "tracks" }, ...tracks.map((t) => el("li", {}, el("span", {}, t))))
        : el("p", { class: "empty" }, "Список треков появится позже."));
  }

  function artistPage(a) {
    const albums = a.albums || [];
    return [
      el("nav", { class: "top" }, el("a", { href: "#" }, "МОИ ДРУЗЬЯ")),
      el("div", { class: "artist" },
        info(a),
        el("section", { class: "discography", "aria-label": "Дискография" },
          ...(albums.length ? albums.map(release) : [el("p", { class: "empty" }, "Релизы появятся позже.")]))),
    ];
  }

  function render() {
    const id = decodeURIComponentSafe(location.hash.slice(1));
    const artist = artists.find((a) => a.id === id);
    app.className = artist ? "page-artist" : "page-home";
    app.replaceChildren(...(artist ? artistPage(artist) : home()));
    document.title = artist ? artist.name + " | МОИ ДРУЗЬЯ" : "МОИ ДРУЗЬЯ";
    window.scrollTo(0, 0);
  }

  function decodeURIComponentSafe(s) {
    try { return decodeURIComponent(s); } catch { return s; }
  }

  window.addEventListener("hashchange", render);
  render();
})();