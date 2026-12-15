# Migration hacks

Local fixes to course content, applied to each course just before it's uploaded, for problems
a plugin's own migrations don't handle yet. Each one is meant to be temporary: once the fix is
in the plugin's migrations and that version is installed on the target, delete the hack.

## Writing one

One file per plugin, named after it: `adapt-contrib-vanilla.js`. It's applied only to courses
that include that plugin, and exports:

```js
export default {
  // shown in the import summary against every course it changed
  description: "What it changes, and why",
  // the upstream issue or PR carrying the real fix, once there is one
  upstream: 'https://github.com/adaptlearning/adapt-contrib-vanilla/issues/123',
  // edits the course in place. Written like an adapt-migrations mutateContent task so it can be
  // moved into the plugin's migrations almost as is
  async mutateContent(content) {}
};
```

`content` is one flat array of the course's items, as adapt-migrations sees it: the config,
then for each language its course, contentObjects, articles, blocks and components. Only the
files whose items changed are written back.

A hack must be safe to run on any version of its plugin and any content: it runs before the
target's migrations, whatever version the course came from. Change only what's broken.
