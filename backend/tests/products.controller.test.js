const { describe, it, mock, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const Product = require('../models/product');
const {
    getProducts,
    getProductById,
    sortProducts
} = require('../controllers/products');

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

describe('products controller and model', () => {
    afterEach(() => {
        mock.restoreAll();
    });

    it('Product schema validates required fields', () => {
        const invalid = new Product({});
        const validationError = invalid.validateSync();

        assert.ok(validationError);
        assert.ok(validationError.errors.seller);
        assert.ok(validationError.errors.name);
        assert.ok(validationError.errors.price);
    });

    it('getProducts queries only visible products', async (t) => {
        const sample = [{ name: 'Item 1', isVisible: true, price: 100 }];
        const findMock = t.mock.method(Product, 'find', async () => sample);
        const res = createJsonRes();
        const next = mock.fn();

        await getProducts({}, res, next);

        assert.equal(findMock.mock.callCount(), 1);
        assert.deepEqual(findMock.mock.calls[0].arguments[0], { isVisible: true });
        assert.equal(res.statusCode, 200);
        assert.deepEqual(res.body, sample);
        assert.equal(next.mock.callCount(), 0);
    });

    it('getProductById forwards 404 error when product is not found', async (t) => {
        t.mock.method(Product, 'findById', async () => null);
        const req = { params: { id: '507f1f77bcf86cd799439011' } };
        const res = createJsonRes();
        const next = mock.fn();

        await getProductById(req, res, next);

        assert.equal(next.mock.callCount(), 1);
        const err = next.mock.calls[0].arguments[0];
        assert.equal(err.status, 404);
    });

    it('sortProducts rejects disallowed sort field with 400', async () => {
        const req = { query: { by: '__proto__', order: 'asc' } };
        const res = createJsonRes();
        const next = mock.fn();

        await sortProducts(req, res, next);

        assert.equal(next.mock.callCount(), 1);
        const err = next.mock.calls[0].arguments[0];
        assert.equal(err.status, 400);
    });
});
