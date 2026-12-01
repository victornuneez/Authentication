import test from 'node:test';
import assert from 'node:assert/strict';
import { getAdminScope } from './admin-scope.js';

test('un administrador demo solo opera en modo de demostración', () => {
    const demo = { role: 'admin', accountType: 'demo-admin' as const };
    assert.equal(getAdminScope(demo, true), 'demo');
    assert.equal(getAdminScope(demo, false), null);
});

test('un administrador normal no accede a la administración de la demo pública', () => {
    const normal = { role: 'admin', accountType: 'normal' as const };
    assert.equal(getAdminScope(normal, false), 'normal');
    assert.equal(getAdminScope(normal, true), null);
});

test('un usuario sin privilegios nunca administra cuentas', () => {
    assert.equal(getAdminScope({ role: 'user', accountType: 'demo-admin' }, true), null);
    assert.equal(getAdminScope({ role: 'user' }, false), null);
});

test('las cuentas existentes sin accountType conservan acceso normal fuera de la demo', () => {
    assert.equal(getAdminScope({ role: 'admin' }, false), 'normal');
    assert.equal(getAdminScope({ role: 'admin' }, true), null);
});
