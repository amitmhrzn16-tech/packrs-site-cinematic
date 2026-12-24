// The editable text of every public page. The list lives in
// resources/content/site-text.json, because Laravel reads it too:
// - The admin "Pages & Modules" screen shows every field in it, even one that
//   nobody has changed yet.
// - App\Support\SiteText gives the pages what an admin typed, or the default.
//
// To add a field, add it there and use it in the matching Blade view.
import schema from '../../content/site-text.json';

export const CONTENT_SCHEMA = schema;

export const PAGES = Object.entries(CONTENT_SCHEMA).map(([slug, def]) => ({ slug, label: def.label }));
