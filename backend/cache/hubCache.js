const NodeCache = require('node-cache');

const hubCache = new NodeCache({ stdTTL: 60 });
const HUBS_CACHE_KEY = 'hubs:all';

module.exports = { hubCache, HUBS_CACHE_KEY };
