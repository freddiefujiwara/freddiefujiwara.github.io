// トップページの WebMCP ツール（ブラウザ内の AI エージェント向け）。
// ページに表示している内容（プロフィール、数字、リンク集、よく読まれて
// いる記事、シリーズ記事）を、クリックせずに JSON で読めるようにする。
// すべて読み取り専用で、新しい通信はしない（sns-count.js や
// popular-articles.js が差し替えた後の、いま見えている DOM を読む）。
// 表示言語（/en/・/zh/ や言語切り替え）に合わせた文言がそのまま返る。
// WebMCP の無いブラウザでは webmcp.js が何もしないので、影響はない。
(function () {
  var webMcp = window.SiteWebMcp;
  if (!webMcp) return;

  var MAX_TEXT = 300;

  function clean(el) {
    return el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  }

  function trim(text, max) {
    return text.length > max ? text.slice(0, max) + "…" : text;
  }

  function clamp(value, fallback, min, max) {
    var n = parseInt(value, 10);
    if (isNaN(n)) return fallback;
    return Math.min(Math.max(n, min), max);
  }

  function pageLang() {
    return (document.documentElement.lang || "ja").toLowerCase();
  }

  // フッターの見出しの data-i18n（foot.sns など）をグループ名にする。
  function footerGroups() {
    return Array.prototype.map.call(
      document.querySelectorAll("footer .foot-group"),
      function (group) {
        var title = group.querySelector(".foot-group-title");
        var key = ((title && title.getAttribute("data-i18n")) || "").replace(/^foot\./, "");
        return {
          group: key,
          title: clean(title),
          links: Array.prototype.map.call(
            group.querySelectorAll(".foot-links a"),
            function (a) {
              return { label: clean(a).replace(/\s*↗$/, ""), url: a.href };
            }
          ),
        };
      }
    );
  }

  function activityGroup() {
    var heading = document.querySelector("#activity h2");
    return {
      group: "activity",
      title: clean(heading),
      links: Array.prototype.map.call(
        document.querySelectorAll("#activity .hub-link"),
        function (a) {
          return {
            label: a.getAttribute("aria-label") || clean(a.querySelector(".hub-url")),
            url: a.href,
            description: trim(clean(a.querySelector(".hub-desc")), MAX_TEXT),
          };
        }
      ),
    };
  }

  var GROUPS = ["all", "activity", "sns", "reviews", "profile", "tools", "site"];

  var tools = [
    {
      name: "get_site_profile",
      description:
        "Profile of the site owner (Fumikazu Fujiwara, freddiefujiwara.com) as shown on the top page: name, tagline, location, lead text, profile facts, and the headline numbers (SNS followers, Instagram views and reach, site views) with their note.",
      inputSchema: { type: "object", properties: {} },
      annotations: { readOnlyHint: true },
      execute: async function () {
        return {
          lang: pageLang(),
          name: clean(document.querySelector(".hero h1 [data-i18n='brandName']")),
          roman_name: clean(document.querySelector(".hero h1 .roman")),
          tagline: clean(document.querySelector(".hero .catch")),
          location: clean(document.querySelector(".hero .place")),
          lead: trim(clean(document.querySelector(".hero .lead")), MAX_TEXT * 2),
          facts: Array.prototype.map.call(
            document.querySelectorAll(".profile-facts dt"),
            function (dt) {
              var dd = dt.nextElementSibling;
              return { label: clean(dt), value: clean(dd) };
            }
          ),
          stats: Array.prototype.map.call(
            document.querySelectorAll(".stats .stat"),
            function (stat) {
              return {
                label: clean(stat.querySelector(".label")),
                value: clean(stat.querySelector(".num")),
              };
            }
          ),
          stats_note: clean(document.querySelector(".stats-note")),
        };
      },
    },
    {
      name: "list_profile_links",
      description:
        "Links to the owner's places on the web, grouped as on the top page: activity (short URLs like /instagram with a description), sns, reviews, profile, tools (self-made web tools) and site. Returns label and url for each link.",
      inputSchema: {
        type: "object",
        properties: {
          group: {
            type: "string",
            enum: GROUPS,
            description: "Only this group (default all).",
          },
        },
      },
      annotations: { readOnlyHint: true },
      execute: async function (input) {
        var group = input && GROUPS.indexOf(input.group) >= 0 ? input.group : "all";
        var groups = [activityGroup()].concat(footerGroups());
        return {
          lang: pageLang(),
          groups: groups.filter(function (g) {
            return group === "all" || g.group === group;
          }),
        };
      },
    },
    {
      name: "list_popular_articles",
      description:
        "The blog's most-read articles as shown on the top page (refreshed from analytics every few hours): title, short note with the view count, and url.",
      inputSchema: {
        type: "object",
        properties: {
          limit: {
            type: "integer",
            minimum: 1,
            maximum: 20,
            default: 5,
            description: "Max articles to return (default 5).",
          },
        },
      },
      annotations: { readOnlyHint: true },
      execute: async function (input) {
        var limit = clamp(input && input.limit, 5, 1, 20);
        var cards = Array.prototype.slice.call(
          document.querySelectorAll("#articles .act-list .act"),
          0,
          limit
        );
        return {
          lang: pageLang(),
          heading: clean(document.querySelector("#articles h2")),
          articles: cards.map(function (a) {
            return {
              title: trim(clean(a.querySelector("h3")), MAX_TEXT),
              note: trim(clean(a.querySelector("p")), MAX_TEXT),
              url: a.href,
            };
          }),
        };
      },
    },
    {
      name: "list_series_posts",
      description:
        "Recent posts of the blog series shown on the top page (newest first): date, title and url.",
      inputSchema: {
        type: "object",
        properties: {
          limit: {
            type: "integer",
            minimum: 1,
            maximum: 50,
            default: 10,
            description: "Max posts to return (default 10).",
          },
        },
      },
      annotations: { readOnlyHint: true },
      execute: async function (input) {
        var limit = clamp(input && input.limit, 10, 1, 50);
        var links = Array.prototype.slice.call(
          document.querySelectorAll("#articles .series-list a"),
          0,
          limit
        );
        return {
          lang: pageLang(),
          series: clean(document.querySelector("#articles .series-head")),
          posts: links.map(function (a) {
            return {
              date: clean(a.querySelector(".series-date")),
              title: trim(clean(a.querySelector(".series-title")), MAX_TEXT),
              url: a.href,
            };
          }),
        };
      },
    },
  ];

  webMcp.registerWebMcpTools(tools);
})();
