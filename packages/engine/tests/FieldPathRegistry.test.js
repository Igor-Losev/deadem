import { describe, expect, test } from 'vitest';

import FieldPathRegistry from '../src/data/fields/path/FieldPathRegistry.js';

const registry = new FieldPathRegistry();

describe('FieldPathRegistry.build()', () => {
    const p1 = [ 1 ];
    const p2 = [ 3, 3000, 40000, 0, 4 ];
    const p3 = [ 0, 100, 2000, 30000, 2000, 1000, 0 ];

    const fp1 = registry.build(p1);
    const fp2 = registry.build(p2);
    const fp3 = registry.build(p3);

    test('It should return same FieldPath instances for same paths', () => {
        expect(registry.build(p1)).toBe(fp1);
        expect(registry.build(p2)).toBe(fp2);
        expect(registry.build(p3)).toBe(fp3);
    });
});

describe('FieldPathRegistry caching', () => {
    test('It should cache single-element paths', () => {
        const a = registry.build([ 999 ]);
        const b = registry.build([ 999 ]);

        expect(a).toBe(b);
    });

    test('It should cache two-element paths', () => {
        const a = registry.build([ 11, 22 ]);
        const b = registry.build([ 11, 22 ]);

        expect(a).toBe(b);
    });

    test('It should distinguish different paths', () => {
        const a = registry.build([ 100 ]);
        const b = registry.build([ 101 ]);

        expect(a).not.toBe(b);
    });

    test('It should distinguish paths of different lengths', () => {
        const a = registry.build([ 7 ]);
        const b = registry.build([ 7, 0 ]);

        expect(a).not.toBe(b);
    });
});
