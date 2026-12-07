const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { getOSInfo, getFileInfo } = require('../controllers/info');

function createJsonRes() {
    return {
        statusCode: null,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(payload) {
            this.body = payload;
            return this;
        }
    };
}

describe('info controller', () => {
    it('getOSInfo returns system platform metadata with 200', () => {
        const res = createJsonRes();
        getOSInfo({}, res);

        assert.equal(res.statusCode, 200);
        assert.equal(typeof res.body.platform, 'string');
        assert.equal(typeof res.body.release, 'string');
        assert.equal(typeof res.body.uptime, 'number');
        assert.equal(typeof res.body.arch, 'string');
    });

    it('getFileInfo reads data.txt and returns 200', async () => {
        const res = createJsonRes();
        await getFileInfo({}, res);

        assert.equal(res.statusCode, 200);
        assert.equal(typeof res.body.data, 'string');
        assert.ok(res.body.data.length > 0);
    });
});
