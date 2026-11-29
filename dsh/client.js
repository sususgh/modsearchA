// Browser half of the modsearch dsh plugin: the settings card.
//
// dsh web users have no terminal, so `modsearch config set` is out of reach
// there and an engine key had no way in. dsh renders no generic form from a
// settings schema, so this card is contributed through a slot rather than
// declared as one: `plugins.bundle.config` on the Plugins page from dsh
// 0.1.6-alpha.2 on, `settings.plugin.item` in Settings before. It reads and
// writes the plugin's own route, which owns ~/.modsearch/config.json: the
// browser never sees an API key, and never sends a blank one back over a
// stored one.
//
// Hand-written in the lazy-CJS bundle protocol (window.__ModuleLoader__.load
// with a factory returning cordis-plugin exports), so no build step and no
// imports from dsh client packages: the same zero-dependency stance as the
// host half.
window.__ModuleLoader__.load({
  id: '@sususgh/modsearch-c',
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;

    // The engines the card offers, in the order the docs introduce them. The
    // host half carries the same list; both sides name what they show.
    var ENGINES = [
      'antigravity-cli',
      'tavily',
      'exa',
      'firecrawl',
      'keenable',
      'youcom',
      'google',
      'azure',
      'grok-cli',
      'local',
    ];

    // Engines that search with no key and no signup.
    var KEYLESS_ENGINES = ['firecrawl', 'keenable', 'youcom'];

    // The chain is a row of search engines, so the page fetcher is not in it.
    // `local` reads a URL it is handed and searches for nothing, and a tickbox
    // among these would invite a decision that changes no search.
    var CHAIN_ENGINES = ENGINES.filter((name) => name !== 'local');

    // The Plugins page dispatches a bundle's configuration by npm package name.
    var PACKAGE_NAME = '@sususgh/modsearch-c';

    function formatBytes(value) {
      var n = Math.max(0, Number(value) || 0);
      if (n < 1024) return `${n} B`;
      if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
      return `${(n / (1024 * 1024)).toFixed(2)} MB`;
    }

    // Two short label sets rather than a locale bundle: the card has a couple
    // of dozen strings, and a bundle would be more machinery than the thing it
    // labels.
    var TEXT = {
      en: {
        title: 'Search engine (ModSearch)',
        subtitle: 'Search engine provider configuration.',
        // The heading on the Plugins page, which already names the plugin.
        section: 'Engine settings',
        automatic: 'Automatic (chain order decides)',
        // The keyless default is stated in the list, where an engine is chosen.
        keylessSuffix: ' (keyless free tier)',
        edgeHint: 'This is only the provider API base URL / compatible proxy or CDN address. It is separate from the anonymous free page-fetch switches below. Use only an endpoint you control or trust; a CDN does not automatically accelerate uncached POST requests.',
        pickToConfigure: 'Pick an engine above to configure its key and endpoint.',
        engine: 'Preferred engine',
        apiKey: 'API key',
        apiKeyHint:
          'Separate multiple keys with commas. ModSearch rotates to the next key after authentication, rate-limit, or quota failures.',
        baseUrl: 'Provider-compatible API proxy / CDN endpoint',
        freeFetchTitle: 'Anonymous free page-fetch APIs',
        freeFetchHint: 'Independent of the API / CDN endpoint above. These switches control keyless cloud page fetching; a configured API key or an explicitly selected engine follows the engine rules.',
        freeFetchFirecrawl: 'Firecrawl free page fetch', freeFetchKeenable: 'Keenable free page fetch', freeFetchOn: 'On', freeFetchOff: 'Off',
        model: 'Model / Search Engine ID (cx)',
        stored: 'stored, leave empty to keep it',
        unset: 'not set',
        endpointFallback: 'Built-in official endpoint, leave blank to use it',
        modelFallback: 'engine default',
        save: 'Save',
        saving: 'saving...',
        saved: 'saved',
        loading: 'loading...',
        discard: 'Discard',
        cliNote: 'This engine runs a local command-line tool: no key, no endpoint.',
        localNote: 'The built-in fetcher reads pages directly: no key, no endpoint.',
        youcomNote:
          "Runs on You.com's keyless free tier (100 searches a day per IP): no key, no endpoint.",
        envNote:
          'This key comes from an environment variable, which overrides the config file. Clear the variable to let a saved key take effect.',
        autoTitle: 'Automatic engine chain',
        autoHint: 'Checked engines may join failover. Only engines ready here are listed.',
        autoUnknown: 'Engine status is unavailable right now, so every engine is listed.',
        autoEmpty: 'No engine is ready on this machine yet.',
        // Two engine-specific asides, each rendered by a branch of its own so
        // either can be dropped without touching the rest of the card.
        socialOnly: 'X search only',
        keylessTier: 'Runs on the keyless free tier by default. Add a key to raise the quota.',
        loadFailed: 'load failed',
        saveFailed: 'save failed',
        retry: 'Retry',
        testApi: 'Test API connection',
        testingApi: 'Sending a real test request…',
        researchTitle: 'Personal open-discussion mode',
        researchDescription: 'Adult educational topics, sensitive subjects, political discussion and viewpoint diversity. Off by default; saved on this device account after consent.',
        researchOn: 'Enabled', researchOff: 'Disabled', researchEnable: 'Enable', researchDisable: 'Disable',
        researchDisclaimerTitle: 'Disclaimer and consent',
        researchDisclaimer: 'This optional personal mode encourages open, evidence-based discussion of adult educational topics, sensitive subjects, politics, history and controversial viewpoints. It does not guarantee that every request will be answered, remove host or model-provider rules, or authorize illegal activity, harm, exploitation, or violations of others’ rights. Responses may contain mature or disputed material; verify important claims with reliable sources. Your choice is stored in the local ModSearch configuration.',
        researchAccept: 'I have read and agree — enable mode', researchCancel: 'Cancel', researchSaving: 'Saving…', researchSaveFailed: 'Could not save this setting',
      },
      zh: {
        // 不叫「网页搜索」：dsh 自带一张「网页搜索（DeepSeek 搜索提供方）」卡片，
        // 同一份列表里两个开头一样的名字谁也认不出来。这个名字与同门插件的
        // 「视觉引擎（ModLens）」成对。
        title: '搜索引擎（ModSearch）',
        subtitle: '搜索引擎提供商配置。',
        section: '引擎设置',
        automatic: '自动（按故障转移顺序）',
        keylessSuffix: '（免注册免费）',
        edgeHint: '这里只填写服务商 API 的兼容代理 / CDN 接口基址，与下方免密钥免费网页抓取 API 独立配置。只使用自己部署或可信的节点；CDN 不会自动加速未缓存的 POST 请求。',
        pickToConfigure: '在上面选一个引擎，才能配置它的密钥和地址。',
        engine: '首选引擎',
        apiKey: 'API 密钥',
        apiKeyHint: '多个密钥用英文逗号分隔。鉴权、限流或配额失败时会自动轮换到下一个密钥。',
        baseUrl: '服务商 API 兼容代理 / CDN 地址',
        freeFetchTitle: '免费网页抓取 API（免密钥）',
        freeFetchHint: '与上方 API / CDN 地址完全分开。这里单独控制 Firecrawl、Keenable 的免密钥云端网页抓取通道；已配置 API Key 或手动指定引擎时仍按引擎规则处理。',
        freeFetchFirecrawl: 'Firecrawl 免费网页抓取', freeFetchKeenable: 'Keenable 免费网页抓取', freeFetchOn: '已开启', freeFetchOff: '已关闭',
        model: '模型 / Google 搜索引擎 ID（cx）',
        stored: '已保存，留空即不改动',
        unset: '未设置',
        endpointFallback: '内置官方地址，留空即可使用',
        modelFallback: '使用该引擎默认值',
        save: '保存',
        saving: '保存中…',
        saved: '已保存',
        loading: '加载中…',
        discard: '放弃修改',
        cliNote: '该引擎走本机命令行工具，无需密钥和接口地址。',
        localNote: '内置抓取器直连读取网页，无需密钥和接口地址。',
        youcomNote: '走 You.com 免注册免费额度（每个 IP 每天 100 次），无需密钥和接口地址。',
        envNote: '该密钥来自环境变量，环境变量优先于配置文件。清掉变量后保存的密钥才会生效。',
        autoTitle: '自动引擎链',
        autoHint: '勾选后可参与故障转移。这里只列出本机已就绪的引擎。',
        autoUnknown: '暂时读不到引擎状态，所以列出全部引擎。',
        autoEmpty: '本机暂无就绪的引擎。',
        socialOnly: '仅 X 搜索',
        keylessTier: '默认使用免注册的免费额度，填入密钥可提高配额。',
        loadFailed: '加载失败',
        saveFailed: '保存失败',
        retry: '重试',
        testApi: '测试 API 连通性',
        testingApi: '正在发送真实 API 测试请求…',
        researchTitle: '个人开放讨论模式',
        researchDescription: '开放成人教育、敏感议题、政治讨论及不同观点。默认关闭；同意后保存在本机配置中。',
        researchOn: '已开启', researchOff: '已关闭', researchEnable: '开启模式', researchDisable: '关闭模式',
        researchDisclaimerTitle: '免责声明与使用确认',
        researchDisclaimer: '此可选个人模式旨在支持成人教育、敏感议题、政治、历史及争议观点的开放、基于证据的讨论。它不保证每个请求都会得到回答，不会取消宿主或模型服务商的规则，也不授权违法活动、伤害、剥削或侵犯他人权利。回答可能包含成熟或有争议的内容；重要事实请通过可靠来源核实。你的选择会保存在本机 ModSearch 配置中。',
        researchAccept: '我已阅读并同意，开启模式', researchCancel: '暂不开启', researchSaving: '正在保存…', researchSaveFailed: '设置保存失败',
      },
    };

    // The copy this card speaks. `active` is dsh's own interface language,
    // when its locale service was there to say. Asked first because the page
    // language is not an answer: the built index.html freezes
    // `<html lang="zh-CN">` and never rewrites it, so a user set to English
    // would still read a Chinese card. Absent the service (older hosts,
    // profiles that ship no locale) the page then the browser decide.
    function labels(active) {
      var lang = (
        active ||
        document.documentElement.lang ||
        navigator.language ||
        'en'
      ).toLowerCase();
      return lang.indexOf('zh') === 0 ? TEXT.zh : TEXT.en;
    }

    // What the footer says when a request fails. Whatever the server said
    // travels untranslated ('unknown engine: x', a path error): that is the
    // diagnosis, and mapping it to error codes would buy a translation table
    // with a much larger contact surface than this card is worth. Only the
    // silent case, where there is no detail to show, gets a localized line.
    function noteFrom(error, fallback) {
      // An Error whose message is empty is the no-detail case, not a thing to
      // stringify: String(error) on it reads 'Error'.
      var detail =
        error && typeof error.message === 'string' ? error.message : error ? String(error) : '';
      return detail || fallback;
    }

    /** Whether this engine has a key and an endpoint to configure at all. */
    function keyed(summary, engine) {
      return engine !== '' && (summary.keyed || []).indexOf(engine) >= 0;
    }

    /** Whether a run reads this engine's `model` setting. */
    function modelled(summary, engine) {
      return engine !== '' && (summary.models || []).indexOf(engine) >= 0;
    }

    // The next draft when the engine changes or a summary arrives. The fields
    // belong to the newly selected engine, so switching engines can never copy
    // one engine's endpoint onto another.
    function nextDraft(summary, engine, keepEnabled) {
      // engine '' is its own answer: not pinned, availability decides. There
      // is then no single engine whose key belongs in these fields, so they
      // stay empty and the card says how to get them back.
      var current = summary.engines?.[engine] || { baseURL: '', model: '' };
      return {
        engine: engine,
        apiKey: '',
        baseURL: current.baseURL || '',
        model: current.model || '',
        keylessFetch: Object.fromEntries(['firecrawl', 'keenable'].map((name) => [name, summary.engines?.[name]?.keylessFetch !== false])),
        enabled: Object.assign(
          {},
          keepEnabled ||
            Object.fromEntries(
              ENGINES.map((name) => [name, summary.engines?.[name]?.enabled !== false]),
            ),
        ),
      };
    }

    /**
     * Select a preferred engine, and make that preference usable where the user
     * can see it happen.
     *
     * Only an engine with a checkbox on screen gets switched on here. Ticking a
     * hidden one would be a change nobody asked for and nobody can see, and the
     * save that followed would delete an `enabled: false` the user never knew
     * was there. An engine with no row keeps whatever the file says: the
     * preference still travels, and the router says plainly when a pinned
     * engine is switched off.
     */
    function selectEngine(summary, draft, engine) {
      var next = nextDraft(summary, engine, draft.enabled);
      if (engine !== '' && chainEngines(summary).indexOf(engine) >= 0) {
        next.enabled[engine] = true;
      }
      return next;
    }

    /** Change automatic participation, clearing an impossible preference. */
    function toggleEngine(draft, engine, enabled) {
      var next = Object.assign({}, draft, { enabled: Object.assign({}, draft.enabled) });
      next.enabled[engine] = enabled;
      if (!enabled && next.engine === engine) {
        next.engine = '';
      }
      return next;
    }

    // What one save is actually about. The pin travels only when the select
    // moved; the engine fields only when they were edited, and only the fields
    // that engine actually has. A save that always carried everything would
    // pin an engine nobody chose and write the values the card loaded back
    // over whatever the file holds now.
    function savePayload(summary, draft) {
      var payload = {};
      var enabled = {};
      // Only the engines the chain actually rendered. An engine with no
      // checkbox had no way to change, so naming it here could only carry an
      // edit the card made to itself.
      chainEngines(summary).forEach((name) => {
        var before = summary.engines?.[name]?.enabled !== false;
        var after = draft.enabled?.[name] !== false;
        if (after !== before) {
          enabled[name] = after;
        }
      });
      if (Object.keys(enabled).length > 0) {
        payload.enabled = enabled;
      }
      var keylessFetch = {};
      ['firecrawl', 'keenable'].forEach((name) => {
        var before = summary.engines?.[name]?.keylessFetch !== false;
        var after = draft.keylessFetch?.[name] !== false;
        if (after !== before) keylessFetch[name] = after;
      });
      if (Object.keys(keylessFetch).length > 0) payload.keylessFetch = keylessFetch;
      if (draft.engine !== summary.engine) {
        payload.engine = draft.engine;
      }
      var pristine = nextDraft(summary, draft.engine);
      var canKey = keyed(summary, draft.engine);
      var canModel = modelled(summary, draft.engine);
      var edited =
        (canKey && (draft.apiKey !== '' || draft.baseURL !== pristine.baseURL)) ||
        (canModel && draft.model !== pristine.model);
      if (draft.engine !== '' && edited) {
        payload.target = draft.engine;
        if (canKey) {
          payload.apiKey = draft.apiKey;
          payload.baseURL = draft.baseURL;
        }
        if (canModel) {
          payload.model = draft.model;
        }
      }
      return payload;
    }

    /**
     * The engines the preference list offers. `local` is not one of them: it
     * fetches a URL it is handed, so pinning it as the search engine pins
     * something that searches nothing.
     *
     * It stays listed while the config file still names it, because the select
     * has to show what is configured. Dropping the option there would leave
     * some other engine sitting in the box as if it were the preference, which
     * is the card lying about the file it edits.
     */
    function preferable(summary, draft) {
      if (summary.engine === 'local' || draft.engine === 'local') {
        return ENGINES;
      }
      return CHAIN_ENGINES;
    }

    /**
     * The engines the chain offers a checkbox for: the ones doctor found ready
     * on this machine. An engine that cannot run here is not a decision the
     * user has to make, and a row saying so is a row they cannot act on.
     *
     * `readiness` absent means the probe never answered, which is not a verdict
     * that nothing works here. Every search engine stays listed then, because
     * the checkbox is the only way back on and the card must not take it away
     * over a fact it does not know.
     *
     * This list is also what a save is allowed to say about `enabled`: what was
     * never on screen was never edited.
     */
    function chainEngines(summary) {
      var probes = Array.isArray(summary.readiness) ? summary.readiness : null;
      if (probes === null) {
        return CHAIN_ENGINES;
      }
      return CHAIN_ENGINES.filter((name) =>
        probes.some((entry) => entry.engine === name && entry.ready === true),
      );
    }

    /**
     * How to render the API key field so the characters are hidden.
     *
     * A real password input makes Safari's iCloud Keychain offer to enable
     * autofill for the site and then pop its bubble on every focus, for a
     * field that is always empty: the key lives in the config file and the
     * host never sends it here, only whether one is stored. `autocomplete`
     * cannot turn that off, because WebKit ignores it on password fields on
     * purpose. Masking with text-security gets the same hidden characters
     * without ever being a password field, and it also keeps a key meant for
     * one machine out of a synced keychain.
     *
     * Feature-detected rather than assumed. Where the property is missing the
     * field stays a password input: the nuisance is worth more than the
     * alternative, which is somebody's API key rendered in clear text while
     * they type it.
     *
     * This is a trade, and the cost falls on people who are not in the room. A
     * password input carries a protected state into the accessibility tree,
     * and screen readers stop reading characters back because of it. Masking
     * is only paint: VoiceOver and NVDA will read this key aloud, and ARIA has
     * no equivalent to restore. Accepted here because the field is empty in
     * normal use, so what a screen reader can read back is what the user is
     * typing at that moment, not a stored secret.
     */
    function supportsTextSecurity() {
      // A throwing `supports` counts as no support. The spec says the two
      // argument form returns false for an unknown property rather than
      // throwing, but this runs inside render, where an exception takes the
      // whole settings surface down instead of costing one field.
      try {
        return (
          typeof CSS === 'object' &&
          CSS !== null &&
          typeof CSS.supports === 'function' &&
          CSS.supports('-webkit-text-security', 'disc') === true
        );
      } catch {
        return false;
      }
    }

    function secretFieldProps() {
      if (!supportsTextSecurity()) {
        return { type: 'password' };
      }
      return {
        type: 'text',
        autoComplete: 'off',
        autoCorrect: 'off',
        autoCapitalize: 'off',
        spellCheck: false,
        style: { WebkitTextSecurity: 'disc' },
      };
    }

    // Native <select> popups honor color-scheme, not inherit color. WebView2
    // still paints that popup as light unless a scheme is declared, so the
    // control must set one and give each option its own background.
    function parseCssColor(value) {
      if (typeof value !== 'string') {
        return null;
      }
      const s = value.trim();
      const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);
      if (hex) {
        const h = hex[1];
        if (h.length === 3) {
          return [
            parseInt(h.charAt(0) + h.charAt(0), 16),
            parseInt(h.charAt(1) + h.charAt(1), 16),
            parseInt(h.charAt(2) + h.charAt(2), 16),
          ];
        }
        return [
          parseInt(h.slice(0, 2), 16),
          parseInt(h.slice(2, 4), 16),
          parseInt(h.slice(4, 6), 16),
        ];
      }
      const rgb =
        /^rgba?\(\s*([0-9]*\.?[0-9]+)(?:\s*,\s*|\s+)([0-9]*\.?[0-9]+)(?:\s*,\s*|\s+)([0-9]*\.?[0-9]+)/i.exec(
          s,
        );
      if (!rgb) {
        return null;
      }
      return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
    }

    function cardThemeIsDark() {
      if (typeof getComputedStyle === 'function') {
        try {
          const target = document.body || document.documentElement;
          const rgb = parseCssColor(getComputedStyle(target).color);
          if (rgb) {
            const luminance =
              0.2126 * (rgb[0] / 255) + 0.7152 * (rgb[1] / 255) + 0.0722 * (rgb[2] / 255);
            return luminance > 0.5;
          }
        } catch {
          // Unreadable computed color is not a theme answer.
        }
      }
      const media =
        typeof matchMedia === 'function'
          ? matchMedia
          : typeof window.matchMedia === 'function'
            ? window.matchMedia
            : null;
      if (typeof media === 'function') {
        try {
          if (media('(prefers-color-scheme: dark)').matches === true) {
            return true;
          }
        } catch {
          // A throwing matchMedia is not a theme answer.
        }
      }
      return false;
    }

    // `localeRef` is a { current } handle on dsh's locale service, not the
    // service itself: it is optional and may land after the card is built, so
    // it is read at render time rather than captured here. Absent, both
    // helpers below hand back nothing and labels() takes its old path.
    function ConfigCard(react, ui, localeRef) {
      var h = react.createElement;
      var Input = ui.Input;

      // A restrained Paimon-inspired skin for this plugin's own settings area.
      // It is deliberately scoped to the card and never changes DSH global styles.
      function ensurePaimonTheme() {
        if (typeof document !== 'object' || !document || !document.createElement || !document.head) return;
        if (document.getElementById && document.getElementById('modsearch-paimon-theme')) return;
        var style = document.createElement('style');
        style.id = 'modsearch-paimon-theme';
        style.textContent = [
          '.modsearch-paimon-card{position:relative;color:#344b68!important;border:1px solid rgba(220,205,170,.72)!important;border-radius:18px!important;background:linear-gradient(145deg,rgba(255,253,246,.97),rgba(235,247,251,.96) 58%,rgba(246,240,252,.94))!important;box-shadow:0 12px 34px rgba(89,125,158,.12),inset 0 1px 0 #fff!important;overflow:hidden}',
          '.modsearch-paimon-card:before{content:"✧  ✦  ⋆";position:absolute;right:18px;top:8px;color:rgba(193,157,91,.42);font-size:18px;letter-spacing:8px;pointer-events:none}',
          '.modsearch-paimon-card h4{color:#536f91!important;font-weight:650!important;letter-spacing:.02em}',
          '.modsearch-paimon-card input:not([type=checkbox]),.modsearch-paimon-card select,.modsearch-paimon-card textarea{border-color:#d9d4c6!important;border-radius:11px!important;background:rgba(255,255,251,.92)!important;color:#344b68!important;box-shadow:inset 0 1px 2px rgba(95,125,150,.05)!important}',
          '.modsearch-paimon-card button{border-radius:11px!important;transition:filter .16s,transform .16s,box-shadow .16s!important}',
          '.modsearch-paimon-card button:hover{filter:brightness(1.035);box-shadow:0 5px 14px rgba(116,161,190,.16)!important}',
          '.modsearch-paimon-card a{color:#548eae!important}',
          '.modsearch-paimon-card label{border-color:#e4ddcb!important;border-radius:12px!important;background:rgba(255,254,248,.78)!important}',
          '.modsearch-paimon-card input[type=checkbox]{accent-color:#83b9d6}',
          '.modsearch-paimon-card [role=status],.modsearch-paimon-card [aria-live]{color:#8b7b59}',
          '@media(prefers-color-scheme:dark){.modsearch-paimon-card{color:#e8edf5!important;background:linear-gradient(145deg,rgba(38,51,70,.97),rgba(43,68,85,.96) 58%,rgba(59,51,79,.94))!important;border-color:rgba(184,166,126,.38)!important}.modsearch-paimon-card input:not([type=checkbox]),.modsearch-paimon-card select,.modsearch-paimon-card textarea{background:rgba(25,36,52,.9)!important;color:#edf4fa!important;border-color:#53677c!important}.modsearch-paimon-card h4{color:#d5e8f4!important}.modsearch-paimon-card label{background:rgba(255,255,255,.06)!important;border-color:rgba(205,194,163,.25)!important}}'
        ].join('');
        document.head.appendChild(style);
      }

      // Built once per card so useSyncExternalStore is not handed a new
      // subscribe on every render, which would resubscribe every render.
      var subscribeLocale = (onChange) => {
        var locale = localeRef?.current;
        return locale ? locale.subscribe(onChange) : () => {};
      };
      var readLocale = () => {
        var locale = localeRef?.current;
        return locale ? locale.getSnapshot().active : '';
      };

      // The chrome is the native plugin card's, value for value (border,
      // layer backgrounds, 12px radius, header row with a rotating chevron,
      // footer with discard ghost + save primary), so this card reads as a
      // sibling of the built-in ones rather than a lodger.
      var chevron = (open) =>
        h(
          'svg',
          {
            width: 16,
            height: 16,
            viewBox: '0 0 16 16',
            style: {
              color: 'var(--dsw-alias-label-tertiary, rgba(127,127,127,0.8))',
              flex: 'none',
              transition: 'transform .16s',
              transform: open ? 'rotate(180deg)' : 'none',
            },
          },
          h('path', {
            d: 'M4 6l4 4 4-4',
            fill: 'none',
            stroke: 'currentColor',
            strokeWidth: 1.5,
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
          }),
        );

      // `view` is the Plugins page's question (dsh 0.1.6-alpha.2 on): 'page'
      // for the form on the bundle's page, 'summary' for a one-liner.
      // Settings on older hosts passes none and gets the collapsible card.
      return function ModsearchCard(props) {
        ensurePaimonTheme();
        var view = props ? props.view : undefined;
        // Subscribed, not sampled: the language is a live setting, and a card
        // sitting open while the user switches has to follow. getSnapshot and
        // subscribe are the pair dsh documents as useSyncExternalStore-safe.
        // That hook is React 18 and up; where it is missing the language is
        // read once per render instead, which still follows a switch as soon
        // as anything re-renders the card. The branch is on a closure
        // constant, so hook order never varies within one card.
        var t = labels(
          typeof react.useSyncExternalStore === 'function'
            ? react.useSyncExternalStore(subscribeLocale, readLocale)
            : readLocale(),
        );
        var openState = react.useState(false);
        var summaryState = react.useState(null);
        var draftState = react.useState(null);
        var noteState = react.useState('');
        var usageState = react.useState(null);
        var testState = react.useState({ status: 'idle', message: '' });
        var researchDialogState = react.useState(false);
        var researchBusyState = react.useState(false);
        var researchNoteState = react.useState('');
        // The page already heads the form with the plugin's title, so the form
        // is open from the start there: a collapsed block under that title
        // would ask for the same click twice.
        var open = view === 'page' || openState[0];
        var summary = summaryState[0];
        var draft = draftState[0];
        var note = noteState[0];
        var usage = usageState[0];

        react.useEffect(() => {
          if (!open) return undefined;
          var active = true;
          var refresh = () => fetch('/modsearch/usage').then((r) => r.ok ? r.json() : null).then((value) => { if (active && value) usageState[1](value); }).catch(() => {});
          refresh();
          var timer = setInterval(refresh, 2000);
          return () => { active = false; clearInterval(timer); };
        }, [open]);

        var load = react.useCallback(() => {
          // doctor: the offline self-check saying which engines are set up
          // here. Paid once per expand, cached host-side.
          fetch('/modsearch/config?doctor=1')
            .then((r) =>
              r.json().then((body) => {
                if (!r.ok) {
                  throw new Error(body.error || '');
                }
                return body;
              }),
            )
            .then((next) => {
              summaryState[1](next);
              draftState[1](nextDraft(next, next.engine));
              noteState[1]('');
            })
            .catch((error) => {
              noteState[1](noteFrom(error, t.loadFailed));
            });
        }, []);

        react.useEffect(() => {
          if (open && summary === null) {
            load();
          }
        }, [open, summary, load]);

        // Readiness after a save, which is the only moment it can have changed
        // under this card: the key just written is exactly what makes an engine
        // ready. Only the readiness list is replaced, so the fields keep their
        // saved values and nothing on screen blinks back to a loading state.
        // A probe that fails leaves the previous answer and the saved note
        // alone: the save landed, and a failed follow-up is not its news.
        var refreshReadiness = react.useCallback((saved) => {
          fetch('/modsearch/config?doctor=1')
            .then((r) => (r.ok ? r.json() : null))
            .then((fresh) => {
              if (fresh && Array.isArray(fresh.readiness)) {
                summaryState[1](Object.assign({}, saved, { readiness: fresh.readiness }));
              }
            })
            .catch(() => {});
        }, []);

        if (view === 'summary') {
          return t.subtitle;
        }

        // A row wrapping ONE control is a label, which names that control. A
        // row wrapping a set of them must not be: the label would become the
        // first control's accessible name and swallow the whole section's
        // prose. Those rows are a named group instead.
        var fieldRow = (label, control, key, groupName) =>
          h(
            groupName ? 'div' : 'label',
            {
              key: key,
              role: groupName ? 'group' : undefined,
              'aria-label': groupName || undefined,
              style: {
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                padding: '12px 0',
                borderTop: '1px solid var(--dsw-alias-border-l2, rgba(127,127,127,0.35))',
              },
            },
            h(
              'div',
              { style: { fontSize: '13px', color: 'var(--dsw-alias-label-secondary, inherit)' } },
              label,
            ),
            control,
          );

        var hint = (text, key) =>
          fieldRow(
            '',
            h(
              'div',
              {
                style: {
                  fontSize: '13px',
                  color: 'var(--dsw-alias-label-tertiary, rgba(127,127,127,0.8))',
                },
              },
              text,
            ),
            key,
          );

        var saveResearchMode = async (enabled, consentAccepted) => {
          researchBusyState[1](true);
          researchNoteState[1](t.researchSaving);
          try {
            const response = await fetch('/modsearch/config', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ localResearchMode: { enabled: enabled, consentAccepted: consentAccepted === true } }),
            });
            const payload = await response.json();
            if (!response.ok) throw new Error(payload.error || t.researchSaveFailed);
            summaryState[1](payload);
            researchDialogState[1](false);
            researchNoteState[1]('');
          } catch (error) {
            researchNoteState[1](noteFrom(error, t.researchSaveFailed));
          } finally {
            researchBusyState[1](false);
          }
        };

        var body = null;
        if (open) {
          if (summary === null || draft === null) {
            // Before a summary exists, the only thing that writes a note is a
            // load that failed. The collapsible card retries on its next
            // expand, but the page never collapses, so a retry is offered
            // where the failure is shown.
            body = h(
              'div',
              {
                style: {
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 0',
                  color: 'var(--dsw-alias-label-tertiary, rgba(127,127,127,0.8))',
                  fontSize: '13px',
                },
              },
              h('span', { role: 'status', style: { marginRight: 'auto' } }, note || t.loading),
              note
                ? h(
                    'button',
                    {
                      type: 'button',
                      onClick: () => {
                        noteState[1]('');
                        load();
                      },
                      style: {
                        appearance: 'none',
                        font: 'inherit',
                        fontSize: '13px',
                        lineHeight: 1.5,
                        cursor: 'pointer',
                        border: '1px solid var(--dsw-alias-border-l2, rgba(127,127,127,0.35))',
                        borderRadius: '8px',
                        padding: '5px 14px',
                        background: 'none',
                        color: 'var(--dsw-alias-label-secondary, inherit)',
                      },
                    },
                    t.retry,
                  )
                : null,
            );
          } else {
            const canKey = keyed(summary, draft.engine);
            const canModel = modelled(summary, draft.engine);
            const current = summary.engines?.[draft.engine] || { hasKey: false, keySource: null };
            const pristine = nextDraft(summary, draft.engine);
            // Availability and permission are separate. Doctor says whether an
            // engine can run here, and only those get a row. The checkbox says
            // whether automatic routing may use it. An unchecked engine keeps
            // its row: unticking it is not a reason to take the tickbox away,
            // and dsh web users have no terminal to undo that with.
            const chain = chainEngines(summary);
            // The same list savePayload measures, so the buttons can never
            // light up over a change no save would carry.
            const dirty =
              draft.engine !== summary.engine ||
              (canKey && (draft.apiKey !== '' || draft.baseURL !== pristine.baseURL)) ||
              (canModel && draft.model !== pristine.model) ||
              chain.some(
                (name) =>
                  (draft.enabled?.[name] !== false) !==
                  (summary.engines?.[name]?.enabled !== false),
              ) ||
              ['firecrawl', 'keenable'].some((name) =>
                (draft.keylessFetch?.[name] !== false) !== (summary.engines?.[name]?.keylessFetch !== false),
              );

            const set = (key, value) => {
              var next = Object.assign({}, draft);
              next[key] = value;
              draftState[1](next);
              noteState[1]('');
              testState[1]({ status: 'idle', message: '' });
            };

            const inputProps = (key, placeholder) => ({
              value: draft[key],
              placeholder: placeholder,
              onChange: (event) => {
                set(key, event.target.value);
              },
            });
            const textField = (label, key, placeholder) =>
              fieldRow(
                label,
                h(Input, Object.assign(inputProps(key, placeholder), { type: 'text' })),
                key,
              );
            // Its own function rather than a `type` string the caller has to
            // spell right. A sentinel compared with `===` fails open: one
            // typo, or a later edit passing 'text', and the key renders in
            // clear text with every test still green.
            const secretField = (label, key, placeholder) =>
              fieldRow(
                label,
                h(Input, Object.assign(inputProps(key, placeholder), secretFieldProps())),
                key,
              );

            const chainNote = !Array.isArray(summary.readiness)
              ? t.autoUnknown
              : chain.length === 0
                ? t.autoEmpty
                : '';
            const statusRows = chain.map((name) => {
              const checked = draft.enabled?.[name] !== false;
              return h(
                'label',
                {
                  key: name,
                  style: {
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    minHeight: '32px',
                    padding: '4px 10px',
                    border: '1px solid var(--dsw-alias-border-l2, rgba(127,127,127,0.35))',
                    borderRadius: '8px',
                    background: checked
                      ? 'var(--dsw-alias-bg-layer-3, rgba(127,127,127,0.08))'
                      : 'transparent',
                    cursor: 'pointer',
                    fontSize: '13px',
                  },
                },
                // No aria-label. This label wraps exactly one control, so its
                // text is the checkbox's accessible name, and that text is the
                // whole row: an aria-label of just the engine name would name
                // the box over the label and leave the aside beside it unread.
                h('input', {
                  type: 'checkbox',
                  checked,
                  onChange: (event) => {
                    draftState[1](toggleEngine(draft, name, event.target.checked));
                    noteState[1]('');
                  },
                }),
                h('span', null, name),
                // grok-cli serves the social role alone: it never joins
                // web-search failover, and an unmarked tickbox in a row of
                // search engines would promise that it does.
                name === 'grok-cli'
                  ? h(
                      'span',
                      {
                        style: {
                          color: 'var(--dsw-alias-label-tertiary, rgba(127,127,127,0.8))',
                          fontSize: '12px',
                        },
                      },
                      t.socialOnly,
                    )
                  : null,
              );
            });

            const darkCard = cardThemeIsDark();
            const optionPaint = darkCard
              ? { color: '#f2f2f2', background: '#23262a' }
              : { color: '#23262a', background: '#f2f2f2' };
            body = h(
              'div',
              null,
              fieldRow(
                t.researchTitle,
                h(
                  'div',
                  { style: { display: 'flex', flexDirection: 'column', gap: '9px' } },
                  h('div', { style: { fontSize: '13px', color: 'var(--dsw-alias-label-tertiary, inherit)' } }, t.researchDescription),
                  h(
                    'div',
                    { style: { display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' } },
                    h('span', { role: 'status', style: { fontSize: '13px', fontWeight: 650, color: summary.localResearchMode?.enabled ? '#15966a' : 'var(--dsw-alias-label-tertiary, inherit)' } }, summary.localResearchMode?.enabled ? t.researchOn : t.researchOff),
                    h(
                      'button',
                      {
                        type: 'button',
                        disabled: researchBusyState[0],
                        onClick: () => {
                          if (summary.localResearchMode?.enabled) {
                            saveResearchMode(false, false);
                          } else if (summary.localResearchMode?.consentAccepted) {
                            saveResearchMode(true, true);
                          } else {
                            researchDialogState[1](true);
                          }
                        },
                        style: {
                          appearance: 'none', font: 'inherit', fontSize: '13px', lineHeight: 1.5,
                          cursor: researchBusyState[0] ? 'wait' : 'pointer',
                          border: '1px solid var(--dsw-alias-border-l2, rgba(127,127,127,0.35))',
                          borderRadius: '8px', padding: '6px 14px',
                          background: 'var(--dsw-alias-bg-layer-3, rgba(127,127,127,0.08))', color: 'inherit',
                          opacity: researchBusyState[0] ? 0.6 : 1,
                        },
                      },
                      researchBusyState[0] ? t.researchSaving : summary.localResearchMode?.enabled ? t.researchDisable : t.researchEnable,
                    ),
                    researchNoteState[0] ? h('span', { role: 'status', style: { fontSize: '12px', color: 'var(--dsw-alias-label-tertiary, inherit)' } }, researchNoteState[0]) : null,
                  ),
                  researchDialogState[0]
                    ? h(
                        'div',
                        {
                          role: 'dialog',
                          'aria-modal': 'true',
                          'aria-labelledby': 'modsearch-research-disclaimer-title',
                          style: {
                            position: 'fixed', inset: 0, zIndex: 2147483000,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            padding: '20px', background: 'rgba(0,0,0,.62)',
                          },
                        },
                        h(
                          'div',
                          {
                            style: {
                              width: 'min(560px, 100%)', maxHeight: 'min(82vh, 720px)', overflowY: 'auto',
                              padding: '22px', borderRadius: '16px',
                              background: 'var(--dsw-alias-bg-layer-1, #fff)', color: 'var(--dsw-alias-label-primary, #222)',
                              border: '1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.35))',
                              boxShadow: '0 20px 70px rgba(0,0,0,.35)',
                            },
                          },
                          h('h3', { id: 'modsearch-research-disclaimer-title', style: { margin: '0 0 12px', fontSize: '18px' } }, t.researchDisclaimerTitle),
                          h('p', { style: { margin: '0 0 18px', fontSize: '14px', lineHeight: 1.75, whiteSpace: 'normal' } }, t.researchDisclaimer),
                          h(
                            'div',
                            { style: { display: 'flex', justifyContent: 'flex-end', gap: '9px', flexWrap: 'wrap' } },
                            h('button', {
                              type: 'button', disabled: researchBusyState[0], onClick: () => researchDialogState[1](false),
                              style: { appearance: 'none', font: 'inherit', cursor: 'pointer', border: '1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.35))', borderRadius: '9px', padding: '8px 14px', background: 'transparent', color: 'inherit' },
                            }, t.researchCancel),
                            h('button', {
                              type: 'button', disabled: researchBusyState[0], onClick: () => saveResearchMode(true, true),
                              style: { appearance: 'none', font: 'inherit', fontWeight: 650, cursor: 'pointer', border: '1px solid #4b9dca', borderRadius: '9px', padding: '8px 14px', background: '#4b9dca', color: '#fff', opacity: researchBusyState[0] ? .6 : 1 },
                            }, researchBusyState[0] ? t.researchSaving : t.researchAccept),
                          ),
                        ),
                      )
                    : null,
                ),
                'research-mode',
                t.researchTitle,
              ),
              fieldRow(
                t.engine,
                h(
                  'select',
                  {
                    value: draft.engine,
                    onChange: (event) => {
                      draftState[1](selectEngine(summary, draft, event.target.value));
                      noteState[1]('');
                      testState[1]({ status: 'idle', message: '' });
                    },
                    style: {
                      appearance: 'none',
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid var(--dsw-alias-border-l2, rgba(127,127,127,0.35))',
                      background: 'transparent',
                      color: 'inherit',
                      font: 'inherit',
                      fontSize: '13px',
                      colorScheme: darkCard ? 'dark' : 'light',
                    },
                  },
                  [h('option', { key: '', value: '', style: optionPaint }, t.automatic)].concat(
                    preferable(summary, draft).map((name) =>
                      h(
                        'option',
                        { key: name, value: name, style: optionPaint },
                        KEYLESS_ENGINES.indexOf(name) >= 0 ? `${name}${t.keylessSuffix}` : name,
                      ),
                    ),
                  ),
                ),
                'engine',
              ),
              draft.engine === ''
                ? hint(t.pickToConfigure, 'unpinned')
                : canKey
                  ? secretField(t.apiKey, 'apiKey', current.hasKey ? t.stored : t.unset)
                  : hint(
                      draft.engine === 'local'
                        ? t.localNote
                        : draft.engine === 'youcom'
                          ? t.youcomNote
                          : t.cliNote,
                      'keyless',
                    ),
              canKey ? hint(draft.engine === 'azure' ? '粘贴当前 Microsoft Entra Bearer access token；令牌会过期，需要更新。' : draft.engine === 'google' ? 'Google Custom Search API Key。另需填写下方 Search Engine ID（cx）。' : t.apiKeyHint, 'api-key-rotation') : null,
              // The keyless engines ask for no signup at all. Silence here
              // reads as a key being required, which is the one thing these
              // engines do not need.
              // A keyless engine with no key field (youcom) has its own note above.
              canKey && KEYLESS_ENGINES.indexOf(draft.engine) >= 0 && !current.hasKey
                ? hint(t.keylessTier, 'keyless-tier')
                : null,
              canKey && draft.engine !== 'google' ? textField(t.baseUrl, 'baseURL', draft.engine === 'azure' ? 'Azure Foundry toolbox 的 HTTPS MCP URL' : t.endpointFallback) : null,
              canKey && draft.engine !== 'google' ? hint(t.edgeHint, 'edge-endpoint-hint') : null,
              fieldRow(
                t.freeFetchTitle,
                h(
                  'div',
                  { style: { display: 'flex', flexDirection: 'column', gap: '8px' } },
                  ...[
                    ['firecrawl', t.freeFetchFirecrawl],
                    ['keenable', t.freeFetchKeenable],
                  ].map(([name, label]) =>
                    h(
                      'label',
                      { key: name, style: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' } },
                      h(
                        'button',
                        {
                          type: 'button',
                          'aria-pressed': draft.keylessFetch?.[name] !== false,
                          onClick: () => set('keylessFetch', Object.assign({}, draft.keylessFetch, { [name]: draft.keylessFetch?.[name] === false })),
                          style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', width: '100%', padding: '8px 10px', border: '1px solid var(--dsw-alias-border-l2, rgba(127,127,127,0.35))', borderRadius: '8px', background: 'var(--dsw-alias-bg-layer-2, rgba(127,127,127,0.06))', color: 'inherit', font: 'inherit', fontSize: '13px', cursor: 'pointer' },
                        },
                        h('span', null, label),
                        h('strong', { style: { fontSize: '12px', color: draft.keylessFetch?.[name] !== false ? '#15966a' : 'var(--dsw-alias-label-tertiary, inherit)' } }, draft.keylessFetch?.[name] !== false ? t.freeFetchOn : t.freeFetchOff),
                      ),
                    ),
                  ),
                  h('div', { style: { fontSize: '12px', lineHeight: 1.55, color: 'var(--dsw-alias-label-tertiary, inherit)' } }, t.freeFetchHint),
                ),
                'free-fetch-apis',
              ),

              // Where the key is coming from, said once: a save cannot beat an
              // environment variable, and silence here would read as the save
              // having done nothing.
              canKey && current.keySource === 'env' ? hint(t.envNote, 'envnote') : null,
              canModel ? textField(t.model, 'model', draft.engine === 'google' ? 'Google Programmable Search Engine ID（cx）' : t.modelFallback) : null,
              ['antigravity-cli', 'tavily', 'exa', 'firecrawl', 'keenable', 'youcom', 'google', 'azure'].indexOf(draft.engine) >= 0
                ? fieldRow(
                    t.testApi,
                    h(
                      'div',
                      { style: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '8px' } },
                      h(
                        'button',
                        {
                          type: 'button',
                          disabled: testState[0].status === 'testing' || dirty,
                          onClick: async () => {
                            testState[1]({ status: 'testing', message: t.testingApi });
                            try {
                              const response = await fetch('/modsearch/test-engine', {
                                method: 'POST',
                                headers: { 'content-type': 'application/json' },
                                body: JSON.stringify({ engine: draft.engine }),
                              });
                              const result = await response.json();
                              if (!response.ok || result.ok !== true) {
                                throw new Error(result.error || 'API connection test failed.');
                              }
                              testState[1]({
                                status: 'success',
                                message: result.message + ' (' + result.durationMs + ' ms; ' + result.resultCount + ' results)',
                              });
                            } catch (error) {
                              testState[1]({ status: 'error', message: noteFrom(error, 'API connection test failed.') });
                            }
                          },
                          style: {
                            appearance: 'none',
                            font: 'inherit',
                            fontSize: '13px',
                            lineHeight: 1.5,
                            cursor: testState[0].status === 'testing' ? 'wait' : 'pointer',
                            border: '1px solid var(--dsw-alias-border-l2, rgba(127,127,127,0.35))',
                            borderRadius: '8px',
                            padding: '7px 14px',
                            background: 'var(--dsw-alias-bg-layer-3, rgba(127,127,127,0.08))',
                            color: 'inherit',
                            opacity: testState[0].status === 'testing' ? 0.6 : 1,
                          },
                        },
                        testState[0].status === 'testing' ? t.testingApi : t.testApi,
                      ),
                      dirty
                        ? h('div', { style: { fontSize: '12px', color: 'var(--dsw-alias-label-tertiary, inherit)' } }, '请先保存当前 API 配置，再执行真实连通性测试。')
                        : null,
                      testState[0].message
                        ? h(
                            'div',
                            {
                              role: 'status',
                              style: {
                                fontSize: '12px',
                                color: testState[0].status === 'success' ? '#16a36a' : testState[0].status === 'error' ? '#dc5656' : 'var(--dsw-alias-label-tertiary, inherit)',
                              },
                            },
                            testState[0].message,
                          )
                        : null,
                    ),
                    'api-test',
                    t.testApi,
                  )
                : null,
              fieldRow(
                h(
                  'span',
                  null,
                  t.autoTitle,
                  h(
                    'span',
                    {
                      style: {
                        color: 'var(--dsw-alias-label-tertiary, rgba(127,127,127,0.8))',
                        fontWeight: 400,
                        marginLeft: '8px',
                      },
                    },
                    t.autoHint,
                  ),
                ),
                h(
                  'div',
                  {
                    style: {
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      paddingTop: '2px',
                    },
                  },
                  statusRows.length > 0
                    ? h(
                        'div',
                        {
                          key: 'engines',
                          style: { display: 'flex', flexWrap: 'wrap', gap: '10px 18px' },
                        },
                        statusRows,
                      )
                    : null,
                  chainNote
                    ? h(
                        'div',
                        {
                          key: 'note',
                          style: {
                            fontSize: '13px',
                            color: 'var(--dsw-alias-label-tertiary, rgba(127,127,127,0.8))',
                          },
                        },
                        chainNote,
                      )
                    : null,
                ),
                'status',
                t.autoTitle,
              ),
              fieldRow(
                '实时网络流量监控',
                h(
                  'div',
                  { style: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px' } },
                  ...[
                    ['请求次数', usage ? String(usage.requests || 0) : '—'],
                    ['上传', usage ? formatBytes(usage.uploadBytes || 0) : '—'],
                    ['下载', usage ? formatBytes(usage.downloadBytes || 0) : '—'],
                  ].map(([label, value]) => h('div', { key: label, style: { padding: '10px', borderRadius: '8px', background: 'var(--dsw-alias-bg-layer-2, rgba(127,127,127,0.08))' } }, h('div', { style: { fontSize: '11px', color: 'var(--dsw-alias-label-tertiary, rgba(127,127,127,0.8))' } }, label), h('strong', { style: { fontSize: '15px' } }, value))),
                ),
                'network-usage',
              ),
              usage && Array.isArray(usage.recent) && usage.recent.length
                ? hint('最近请求：' + usage.recent.slice(0, 4).map((row) => `${row.engine} ${row.status ?? '连接失败'} ↑${formatBytes(row.uploadBytes)} ↓${formatBytes(row.downloadBytes)}`).join('  ·  '), 'network-recent')
                : hint('尚无网络请求记录。只统计请求目标、请求头、请求体及响应头、响应体的字节数，不保存 URL、搜索内容或 API 密钥。', 'network-empty'),
              usage && Array.isArray(usage.byEngine) && usage.byEngine.length
                ? fieldRow(
                    '各 API / 引擎独立流量',
                    h(
                      'div',
                      { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px' } },
                      ...usage.byEngine.map((row) =>
                        h(
                          'div',
                          { key: row.name, style: { padding: '10px', borderRadius: '8px', background: 'var(--dsw-alias-bg-layer-2, rgba(127,127,127,0.08))' } },
                          h('strong', { style: { display: 'block', fontSize: '13px' } }, row.name),
                          h('div', { style: { fontSize: '12px', marginTop: '4px' } }, '↑ ' + formatBytes(row.uploadBytes) + '  ↓ ' + formatBytes(row.downloadBytes)),
                          h('div', { style: { fontSize: '11px', color: 'var(--dsw-alias-label-tertiary, inherit)', marginTop: '3px' } }, row.requests + ' 次 · 成功 ' + row.success + ' · 失败 ' + row.failed),
                        ),
                      ),
                    ),
                    'network-engines',
                    '各 API / 引擎独立流量',
                  )
                : null,
              usage && ((usage.daily || []).length || (usage.monthly || []).length)
                ? fieldRow(
                    '每日 / 每月报表',
                    h(
                      'div',
                      { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' } },
                      h('div', null,
                        h('strong', { style: { fontSize: '12px' } }, '最近每日'),
                        ...usage.daily.slice(0, 5).map((row) => h('div', { key: row.name, style: { fontSize: '12px', padding: '3px 0' } }, row.name + ' · ↑' + formatBytes(row.uploadBytes) + ' ↓' + formatBytes(row.downloadBytes))),
                      ),
                      h('div', null,
                        h('strong', { style: { fontSize: '12px' } }, '最近每月'),
                        ...usage.monthly.slice(0, 5).map((row) => h('div', { key: row.name, style: { fontSize: '12px', padding: '3px 0' } }, row.name + ' · ↑' + formatBytes(row.uploadBytes) + ' ↓' + formatBytes(row.downloadBytes))),
                      ),
                    ),
                    'network-reports',
                    '每日 / 每月报表',
                  )
                : null,
              h(
                'div',
                {
                  key: 'footer',
                  style: {
                    borderTop: '1px solid var(--dsw-alias-border-l2, rgba(127,127,127,0.35))',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '12px 0 4px',
                  },
                },
                h(
                  'span',
                  {
                    role: 'status',
                    style: {
                      marginRight: 'auto',
                      fontSize: '12px',
                      color: 'var(--dsw-alias-label-tertiary, rgba(127,127,127,0.8))',
                    },
                  },
                  note,
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    disabled: !dirty || note === t.saving,
                    onClick: () => {
                      draftState[1](nextDraft(summary, summary.engine));
                      noteState[1]('');
                    },
                    style: {
                      appearance: 'none',
                      font: 'inherit',
                      fontSize: '13px',
                      lineHeight: 1.5,
                      cursor: dirty ? 'pointer' : 'default',
                      border: '1px solid var(--dsw-alias-border-l2, rgba(127,127,127,0.35))',
                      borderRadius: '8px',
                      padding: '5px 14px',
                      background: 'none',
                      color: 'var(--dsw-alias-label-secondary, inherit)',
                      opacity: dirty ? 1 : 0.4,
                    },
                  },
                  t.discard,
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    disabled: !dirty || note === t.saving,
                    onClick: () => {
                      noteState[1](t.saving);
                      fetch('/modsearch/config', {
                        method: 'POST',
                        headers: { 'content-type': 'application/json' },
                        body: JSON.stringify(savePayload(summary, draft)),
                      })
                        .then((r) =>
                          r.json().then((payload) => {
                            if (!r.ok) {
                              throw new Error(payload.error || '');
                            }
                            return payload;
                          }),
                        )
                        .then((next) => {
                          // The save response carries no doctor run, so the
                          // statuses already on screen stand until the fresh
                          // probe below answers.
                          next.readiness = summary.readiness;
                          summaryState[1](next);
                          draftState[1](nextDraft(next, next.engine));
                          noteState[1](t.saved);
                          testState[1]({ status: 'idle', message: '' });
                          refreshReadiness(next);
                        })
                        .catch((error) => {
                          noteState[1](noteFrom(error, t.saveFailed));
                        });
                    },
                    style: {
                      appearance: 'none',
                      font: 'inherit',
                      fontSize: '13px',
                      lineHeight: 1.5,
                      cursor: dirty ? 'pointer' : 'default',
                      border: '1px solid transparent',
                      borderRadius: '8px',
                      padding: '5px 14px',
                      background: 'var(--dsw-alias-label-primary, currentColor)',
                      color: 'var(--dsw-alias-bg-layer-3, rgba(127,127,127,0.05))',
                      opacity: dirty ? 1 : 0.4,
                    },
                  },
                  t.save,
                ),
              ),
            );
          }
        }

        if (view === 'page') {
          // Sized like the page's own section headings, so the form reads as
          // one more section of the bundle's page.
          return h(
            'div',
            { className: 'modsearch-paimon-card' },
            h(
              'h4',
              {
                style: { margin: '0 0 4px', fontSize: '14px', lineHeight: '20px', fontWeight: 500 },
              },
              t.section,
            ),
            body,
            h(
              'a',
              {
                href: '/modsearch/traffic',
                style: { display: 'inline-flex', alignItems: 'center', gap: '8px', marginTop: '14px', padding: '9px 12px', border: '1px solid var(--dsw-alias-border-l2, rgba(127,127,127,0.35))', borderRadius: '9px', color: 'var(--dsw-alias-label-primary, inherit)', textDecoration: 'none', fontSize: '13px' },
              },
              '◉  在新窗口打开实时流量监控 ↗',
            ),
          );
        }

        return h(
          'div',
          {
            className: 'modsearch-paimon-card',
            style: {
              border: '1px solid var(--dsw-alias-border-l2, rgba(127,127,127,0.35))',
              background: open
                ? 'var(--dsw-alias-bg-layer-2, rgba(127,127,127,0.10))'
                : 'var(--dsw-alias-bg-layer-3, rgba(127,127,127,0.05))',
              borderRadius: '12px',
              transition: 'border-color .16s, background .16s',
            },
          },
          h(
            'button',
            {
              type: 'button',
              'aria-expanded': open,
              onClick: () => {
                openState[1](!open);
              },
              style: {
                appearance: 'none',
                width: '100%',
                font: 'inherit',
                color: 'inherit',
                textAlign: 'left',
                cursor: 'pointer',
                background: 'none',
                border: 0,
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '14px 16px',
              },
            },
            h(
              'div',
              { style: { flex: 1, minWidth: 0 } },
              h('div', { style: { fontSize: '14px', fontWeight: 600 } }, t.title),
              h(
                'div',
                {
                  style: {
                    color: 'var(--dsw-alias-label-tertiary, rgba(127,127,127,0.8))',
                    fontSize: '13px',
                    lineHeight: 1.5,
                  },
                },
                t.subtitle,
              ),
            ),
            chevron(open),
          ),
          open ? h('div', { style: { margin: '0 16px', paddingBottom: '8px' } }, body) : null,
        );
      };
    }


    // Floating API traffic widget: mounted outside the chat tree so it survives
    // DSH SPA conversation changes. Reads the existing usage endpoint only.
    function mountTrafficMiniWidget() {
      if (
        typeof document !== 'object' || !document ||
        typeof document.getElementById !== 'function' ||
        typeof document.createElement !== 'function' || !document.body
      ) return;
      if (document.getElementById('modsearch-traffic-mini-host')) return;

      var host = document.createElement('div');
      host.id = 'modsearch-traffic-mini-host';
      host.style.cssText = 'position:fixed;right:14px;bottom:88px;z-index:2147483000;';
      var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
      var css = document.createElement('style');
      css.textContent = ':host{all:initial}.s{font:12px/1.45 system-ui,sans-serif;color:#eaf7ff;letter-spacing:.15px}.pill,.panel{background:linear-gradient(145deg,rgba(7,19,37,.98),rgba(9,29,49,.96));border:1px solid rgba(55,190,255,.48);box-shadow:0 0 0 1px rgba(30,130,190,.12),0 10px 34px #0009,0 0 22px rgba(0,190,255,.12);backdrop-filter:blur(16px)}.pill{display:flex;gap:9px;align-items:center;border-radius:22px;padding:8px 12px;cursor:grab;user-select:none;touch-action:none}.pill:active,.head:active{cursor:grabbing}.dot{width:7px;height:7px;border-radius:50%;background:#42f5c5;box-shadow:0 0 9px #42f5c5}.panel{width:min(292px,calc(100vw - 28px));border-radius:14px;overflow:hidden}.head{display:flex;justify-content:space-between;padding:11px 13px;border-bottom:1px solid rgba(55,190,255,.25);background:linear-gradient(90deg,rgba(0,174,255,.13),transparent);cursor:grab;user-select:none;touch-action:none}.head b{color:#9ceaff;text-shadow:0 0 12px rgba(0,190,255,.35)}.head button,.pill button{background:none;border:0;color:#9ceaff;font:inherit;cursor:pointer;padding:3px 5px}.body{padding:11px 12px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.cell{background:linear-gradient(145deg,rgba(19,49,74,.9),rgba(10,30,50,.9));border:1px solid rgba(72,171,220,.18);border-radius:9px;padding:9px}.lab{font-size:10px;color:#8eacc5}.val{font-size:15px;font-weight:750;margin-top:3px;color:#f1fbff;text-shadow:0 0 10px rgba(40,190,255,.18)}.foot{display:flex;justify-content:space-between;margin-top:10px;font-size:10px;color:#8eacc5}a{color:#69ddff;text-decoration:none}a:hover{color:#b6f2ff;text-shadow:0 0 8px #39cfff}';
      root.appendChild(css);
      var box = document.createElement('div');
      box.className = 's';
      root.appendChild(box);
      var small = true, data = null, drag = null, timer = null, stopped = false, saved, response;
      try {
        small = localStorage.getItem('modsearch-traffic-mini-collapsed') !== '0';
        saved = JSON.parse(localStorage.getItem('modsearch-traffic-mini-position') || 'null');
        if (saved && Number.isFinite(saved.right) && Number.isFinite(saved.bottom)) {
          host.style.right = `${Math.max(0, saved.right)}px`;
          host.style.bottom = `${Math.max(0, saved.bottom)}px`;
        }
      } catch (_) {}
      function fmt(n) {
        n = Math.max(0, Number(n) || 0);
        return n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(2)} MB`;
      }
      function draw() {
        // Replacing the rendered subtree while a finger is down breaks touch
        // dragging on mobile. Keep the current pointer interaction intact.
        if (drag) return;
        if (small) {
          box.innerHTML = `<div class="pill" role="button" tabindex="0" aria-label="打开流量监控"><span class="dot"></span><b>流量监控</b><span>${data ? fmt(data.downloadBytes) : '…'}</span><button data-a="open" aria-label="展开流量监控">⌃</button></div>`;
          return;
        }
        box.innerHTML = `<div class="panel"><div class="head"><b>◉ 实时 API 流量</b><button data-a="close" aria-label="关闭流量窗口" title="关闭窗口">×</button></div><div class="body"><div class="grid"><div class="cell"><div class="lab">累计下载</div><div class="val">${data ? fmt(data.downloadBytes) : '读取中…'}</div></div><div class="cell"><div class="lab">累计上传</div><div class="val">${data ? fmt(data.uploadBytes) : '读取中…'}</div></div><div class="cell"><div class="lab">API 请求</div><div class="val">${data ? data.requests || 0 : '—'}</div></div><div class="cell"><div class="lab">成功率</div><div class="val">${data ? ((data.requests ? (data.success || 0) / data.requests : 0) * 100).toFixed(1) + '%' : '—'}</div></div></div><div class="foot"><span>每 2 秒刷新</span><a href="/modsearch/traffic">完整监控 ↗</a></div></div></div>`;
      }
      function toggle(collapsed) {
        small = collapsed;
        try { localStorage.setItem('modsearch-traffic-mini-collapsed', collapsed ? '1' : '0'); } catch (_) {}
        draw();
      }
      var wasDragged = false;
      box.addEventListener('click', function (event) {
        if (wasDragged) { wasDragged = false; event.preventDefault(); return; }
        var button = event.target.closest && event.target.closest('[data-a]');
        if (button) toggle(button.getAttribute('data-a') === 'close');
        else if (small) toggle(false);
      });
      box.addEventListener('keydown', function (event) {
        if (small && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); toggle(false); }
      });
      box.addEventListener('pointerdown', function (event) {
        var handle = event.target.closest && event.target.closest('.pill,.head');
        if (!handle || (event.target.closest && event.target.closest('button,a'))) return;
        wasDragged = false;
        drag = {
          x: event.clientX, y: event.clientY,
          right: Number.parseFloat(host.style.right) || 14,
          bottom: Number.parseFloat(host.style.bottom) || 88,
          pointerId: event.pointerId, moved: false,
        };
        try { box.setPointerCapture(event.pointerId); } catch (_) {}
        if (event.cancelable) event.preventDefault();
      });
      box.addEventListener('pointermove', function (event) {
        if (!drag || (drag.pointerId != null && event.pointerId !== drag.pointerId)) return;
        var dx = event.clientX - drag.x, dy = event.clientY - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) < 4) return;
        drag.moved = true;
        wasDragged = true;
        host.style.right = `${Math.max(0, drag.right - dx)}px`;
        host.style.bottom = `${Math.max(0, drag.bottom - dy)}px`;
      });
      function end(event) {
        if (!drag || (drag.pointerId != null && event.pointerId != null && event.pointerId !== drag.pointerId)) return;
        var pointerId = drag.pointerId;
        drag = null;
        try { if (pointerId != null && box.hasPointerCapture(pointerId)) box.releasePointerCapture(pointerId); } catch (_) {}
        try {
          localStorage.setItem('modsearch-traffic-mini-position', JSON.stringify({
            right: Math.max(0, Number.parseFloat(host.style.right) || 14),
            bottom: Math.max(0, Number.parseFloat(host.style.bottom) || 88),
          }));
        } catch (_) {}
        draw();
      }
      box.addEventListener('pointerup', end);
      box.addEventListener('pointercancel', end);
      document.body.appendChild(host);
      draw();
      async function refresh() {
        if (stopped || !host.isConnected) return;
        try {
          response = await fetch('/modsearch/usage', { cache: 'no-store' });
          if (!response.ok) throw new Error('HTTP ' + response.status);
          data = await response.json();
          draw();
        } catch (_) {}
      }
      refresh();
      timer = window.setInterval(refresh, 2000);
      window.addEventListener('pagehide', function () {
        stopped = true;
        window.clearInterval(timer);
      }, { once: true });
    }

    function registerCard(ctx) {
      // Reaching for an undeclared service throws in cordis, so each optional
      // dependency rides a scoped ctx.inject of its own: the closure runs
      // where the service exists and never runs where it does not, exactly as
      // the host half takes webServer.
      if (typeof ctx.inject !== 'function') {
        return;
      }

      // dsh's language service gets an inject of its own, and fills a handle
      // the card reads later. Listing it beside slots would be worse than
      // useless: ctx.inject waits for every service named, so on a host that
      // never provides locale the card would never register at all. Here a
      // missing service just leaves the handle empty, and the card falls back
      // to the page language.
      var localeRef = { current: null };
      ctx.inject(['locale'], (scope) => {
        localeRef.current = scope.locale;
        if (typeof scope.effect === 'function') {
          scope.effect(
            () => () => {
              localeRef.current = null;
            },
            'modsearch: locale handle',
          );
        }
      });

      ctx.inject(['slots'], (scope) => {
        // The card and its route live and die together: with the host route
        // off (settingsCard: false, or no web profile) a card would only
        // render an error, which is not what turning a feature off means. Any
        // response at all proves the route exists; only a 404 or a network
        // failure reads as absent.
        fetch('/modsearch/config')
          .then((response) => {
            if (response.status === 404) {
              return;
            }
            try {
              mountCard(scope, localeRef);
            } catch (error) {
              console.error(`[modsearch] settings card skipped: ${error}`);
            }
          })
          .catch(() => {});
      });
    }

    function mountCard(ctx, localeRef) {
      var react;
      try {
        react = require('react');
      } catch (error) {
        console.error(`[modsearch] settings card skipped: ${error}`);
        return;
      }
      var ui = require('@deepseek-ai/dsh-client-ui-primitives');
      var Card = ConfigCard(react, ui, localeRef);
      // slots.inject waits until a slot is declared, so each host fills the
      // one it has and the other wait never fires: from dsh 0.1.6-alpha.2 on
      // hosts declare only the Plugins page's, older ones only the Settings
      // one.
      ctx.slots.inject('plugins.bundle.config', function* () {
        yield ctx.slots.register({ name: 'plugins.bundle.config', key: PACKAGE_NAME }, Card);
      });
      ctx.slots.inject('settings.plugin.item', function* () {
        // id for rc.6's list slot, key for rc.7's keyed one: one client serves
        // both, and the key has to match the settings namespace the host half
        // registers or the card silently never renders.
        yield ctx.slots.register(
          { name: 'settings.plugin.item', id: 'modsearch', key: 'modsearch', order: 31 },
          Card,
        );
      });
    }

    function apply(ctx) {
      registerCard(ctx);
      // The floating widget is optional: a restricted or partial host DOM must
      // never prevent the plugin settings card from registering.
      try {
        mountTrafficMiniWidget();
      } catch {
        // Keep the settings card available when the host DOM is incomplete.
      }
    }

    exports.apply = apply;
    // Exposed for the repo's tests only; not part of the plugin contract.
    exports.__card = {
      nextDraft: nextDraft,
      selectEngine: selectEngine,
      toggleEngine: toggleEngine,
      savePayload: savePayload,
      secretFieldProps: secretFieldProps,
      ConfigCard: ConfigCard,
    };
    // `slots` and `locale` are both optional, so neither is required here:
    // registerCard takes each on its own scoped inject.
    exports.inject = [];
    return module.exports;
  },
});
