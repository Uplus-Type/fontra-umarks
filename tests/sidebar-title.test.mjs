// node --test tests/*.test.mjs
//
// The tooltip of the U+Marks tab of the sidebar (sidebar-title.js, init.js).
// No browser and nothing to install: the tab is a small stand-in for the one
// Fontra builds, and Fontra's own sources are read (only read, when they are
// there: $FONTRA_SRC, or ~/GitHub/fontra) to check that the tab is still built
// the way the plug-in relies on.

import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { PANEL_NAME, nameSidebarTab } from "../sidebar-title.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (name) => fs.readFileSync(path.join(here, "..", name), "utf8");

// A document with the tabs Fontra built: { identifier: title }.
function documentWith(tabs) {
  const elements = Object.entries(tabs).map(([identifier, title]) => ({ identifier, title }));
  return {
    querySelector(selector) {
      const match = selector.match(/^\.sidebar-tab\[data-sidebar-name="([^"]+)"\]$/);
      assert.ok(match, `unexpected selector ${selector}`);
      return elements.find((e) => e.identifier === match[1]) || null;
    },
    elements,
  };
}

test("the tab of the panel is named U+Marks, in place of its key", () => {
  assert.equal(PANEL_NAME, "U+Marks");
  const doc = documentWith({ "glyph-note": "Glyph note", umarks: "sidebar.umarks" });
  assert.equal(nameSidebarTab("umarks", PANEL_NAME, doc), true);
  assert.equal(doc.elements.find((e) => e.identifier === "umarks").title, "U+Marks");
  assert.equal(doc.elements.find((e) => e.identifier === "glyph-note").title, "Glyph note");
});

test("a name that Fontra gives later is kept", () => {
  const doc = documentWith({ umarks: "Marques" });
  assert.equal(nameSidebarTab("umarks", PANEL_NAME, doc), true);
  assert.equal(doc.elements[0].title, "Marques");
});

test("a tab that is not found is said, not thrown", () => {
  const warnings = [];
  const warn = console.warn;
  console.warn = (...args) => warnings.push(args.join(" "));
  try {
    assert.equal(nameSidebarTab("umarks", PANEL_NAME, documentWith({})), false);
  } finally {
    console.warn = warn;
  }
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /umarks/);
});

test("init.js names the tab right after adding the panel, with the panel's own identifier", () => {
  const init = read("init.js");
  assert.match(init, /import \{ nameSidebarTab \} from "\.\/sidebar-title\.js";/);
  assert.match(
    init,
    /editorController\.addSidebarPanel\(panel, "right"\);\n\s*nameSidebarTab\(panel\.identifier\);/
  );
  assert.match(read("marks-panel.js"), /const PANEL_IDENTIFIER = "umarks";/);
});

const fontra = process.env.FONTRA_SRC || path.join(os.homedir(), "GitHub", "fontra");
const sidebar = path.join(fontra, "src-js", "views-editor", "src", "sidebar.js");
const editor = path.join(fontra, "src-js", "views-editor", "src", "editor.js");
const localization = path.join(fontra, "src-js", "fontra-core", "src", "localization.js");

test(
  "Fontra still builds its tabs the way the plug-in relies on",
  { skip: !(fs.existsSync(sidebar) && fs.existsSync(editor)) && `no Fontra sources at ${fontra}` },
  () => {
    const sidebarSource = fs.readFileSync(sidebar, "utf8");
    const editorSource = fs.readFileSync(editor, "utf8");
    assert.ok(sidebarSource.includes('"class": "sidebar-tab"'), "the tab's class changed");
    assert.ok(sidebarSource.includes('"data-sidebarName": panelElement.identifier'), "the tab's name key changed");
    assert.ok(
      sidebarSource.includes('"title": translate("sidebar." + panelElement.identifier)'),
      "the tab's tooltip is built another way"
    );
    assert.ok(
      editorSource.includes('.sidebar-tab[data-sidebar-name="${panelElement.identifier}"]'),
      "addSidebarPanel finds the tab another way"
    );
    // and Fontra's table of texts is still out of a plug-in's reach
    const texts = fs.readFileSync(localization, "utf8");
    assert.match(texts, /^let localizationData = \{\};/m);
  }
);
