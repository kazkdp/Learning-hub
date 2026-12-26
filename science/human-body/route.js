/* My Body – its route (route.js). How a route works is in kit/route.js, which every big app shares. */
(function (root) {
  'use strict';
  const Route = root.Route || require('../../kit/route.js');
  const api = Route.create({
    app: 'science/human-body.html',
    // Within a school year, the chapters come in this order (the lesson plan's "whole route" table).
    order: ['outside', 'growing', 'care', 'bones', 'teeth', 'food', 'muscles', 'heart', 'breathing', 'senses', 'cells', 'body'],
    parked: 'y7'                             // Years 7 to 9 are parked until their wave is built
  });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BodyRoute = api;
})(typeof window !== 'undefined' ? window : globalThis);
