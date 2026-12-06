import { describe, expect, test } from 'vitest';

import FieldPathBuilder from '../src/data/fields/path/FieldPathBuilder.js';
import FieldPathRegistry from '../src/data/fields/path/FieldPathRegistry.js';

function start(registry, path) {
    const builder = new FieldPathBuilder();

    builder.reset(registry);
    builder.drop(1);

    for (let i = 0; i < path.length; i++) {
        builder.push(path[i]);
    }

    return builder;
}

describe('FieldPathBuilder.add()', () => {
    const registry = new FieldPathRegistry();

    test('It should add to the last element without an index', () => {
        const builder = start(registry, [ 3, 1, 4 ]);

        builder.add(2);

        expect(builder.node).toBe(registry.reach([ 3, 1, 6 ]));
    });

    test('It should add to the first, a middle and the last element by index', () => {
        const cases = [
            [ 0, [ 8, 1, 4, 1 ] ],
            [ 2, [ 3, 1, 9, 1 ] ],
            [ 3, [ 3, 1, 4, 6 ] ]
        ];

        for (const [ index, expected ] of cases) {
            const builder = start(registry, [ 3, 1, 4, 1 ]);

            builder.add(5, index);

            expect(builder.node).toBe(registry.reach(expected));
        }
    });

    test('It should add to the element of a one-element path by index', () => {
        const builder = start(registry, [ 7 ]);

        builder.add(1, 0);

        expect(builder.node).toBe(registry.reach([ 8 ]));
    });

    test('It should reject indexes outside the path', () => {
        const builder = start(registry, [ 3, 1 ]);

        expect(() => builder.add(1, -1)).toThrow('out of range');
        expect(() => builder.add(1, 2)).toThrow('out of range');
        expect(builder.node).toBe(registry.reach([ 3, 1 ]));
    });

    test('It should reject adding to an empty path', () => {
        const builder = start(registry, [ ]);

        expect(() => builder.add(1)).toThrow('path is empty');
    });
});
