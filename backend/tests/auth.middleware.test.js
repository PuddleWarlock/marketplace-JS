const { describe, it, mock } = require('node:test');
const assert = require('node:assert/strict');
const authMiddleware = require('../middlewares/auth');

function createMockRes() {
    return {
        statusCode: null,
        redirectUrl: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        redirect(url) {
            this.redirectUrl = url;
            return this;
        }
    };
}

describe('authMiddleware', () => {
    it('calls next() when session user is present', () => {
        const req = { session: { user: { username: 'admin' } }, originalUrl: '/admin' };
        const res = createMockRes();
        const next = mock.fn();

        authMiddleware(req, res, next);

        assert.equal(next.mock.callCount(), 1);
        assert.equal(res.statusCode, null);
        assert.equal(res.redirectUrl, null);
    });

    it('returns 401 and redirects to /auth when user is missing', () => {
        const req = { session: {}, originalUrl: '/admin' };
        const res = createMockRes();
        const next = mock.fn();

        authMiddleware(req, res, next);

        assert.equal(next.mock.callCount(), 0);
        assert.equal(res.statusCode, 401);
        assert.match(res.redirectUrl, /^\/auth\?error=.*&origin=%2Fadmin$/);
    });
});
