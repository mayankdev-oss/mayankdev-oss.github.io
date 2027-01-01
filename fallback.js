// Cloudflare serves matching static files before this runs.
// Keep unrelated paths (including other GitHub Pages projects) on their original host.
export default {
  fetch(request) {
    return fetch(request);
  },
};
