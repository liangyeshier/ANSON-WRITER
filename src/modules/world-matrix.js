const disabled = require('./open-source-disabled-module')('Proprietary world/style matrix');
disabled.getConfig = () => ({ mainTags: [], subTags: [], pantheon: { main: [], vice: [], lesser: [] } });
module.exports = disabled;
