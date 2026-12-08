// The name the sidebar tab of the panel shows as its tooltip.
//
// Fontra builds that tooltip as translate("sidebar." + panel.identifier)
// (views-editor/src/sidebar.js, Sidebar.addPanel) and looks the text up in the
// language file it loads itself. A plug-in cannot add to that table: for a
// panel Fontra does not know the tooltip is the key, "sidebar.umarks". So the
// plug-in sets the title of its own tab once the panel is added. The tab is
// found as Fontra's own editor.addSidebarPanel() finds it;
// tests/sidebar-title.test.mjs reads Fontra's sources to catch a change in how
// the tab is built.

export const PANEL_NAME = "U+Marks";

export function nameSidebarTab(identifier, name = PANEL_NAME, doc = document) {
  const tab = doc.querySelector(`.sidebar-tab[data-sidebar-name="${identifier}"]`);
  if (!tab) {
    console.warn(`U+Marks: the sidebar tab of "${identifier}" could not be named`);
    return false;
  }
  // Only a tooltip that is still the bare key: a name Fontra gives later stays.
  if (!tab.title || tab.title === `sidebar.${identifier}`) tab.title = name;
  return true;
}
