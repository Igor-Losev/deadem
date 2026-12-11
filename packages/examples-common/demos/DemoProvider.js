/** @import { Readable } from 'node:stream' */
/** @import DemoFile from './DemoFile.js' */

import https from 'node:https';
import nodePath from 'node:path';

import { Logger } from '@deademx/engine';

import FileSystem from '../core/FileSystem.js';

const logger = Logger.CONSOLE_DEBUG;

const DEFAULT_HIGH_WATER_MARK = 256 * 1024;
const DEMO_ARGUMENT_PREFIX = '--demo=';
const DEMO_FOLDER = FileSystem.getAbsolutePath(import.meta.url, './../../../demos');
const CDN_BASE_URL = 'https://deadem.com';
const USER_AGENT = 'deadem-examples';

class DemoProvider {
    /**
     * @public
     * @static
     * @param {DemoFile} demoFile
     * @returns {Promise<Readable>}
     */
    static async read(demoFile) {
        const path = getLocalPath(demoFile);

        const exists = FileSystem.isFile(path);

        if (exists) {
            logger.debug(`Reading file [ ${path} ] from the file system...`);

            return DemoProvider.readFile(demoFile);
        } else {
            logger.debug(`Couldn't find a file [ ${path} ]. Reading demo [ ${demoFile.getFileName()} ] from CDN...`);

            return DemoProvider.readCdn(demoFile);
        }
    }

    /**
     * @public
     * @static
     * @param {DemoFile} demoFile
     * @returns {Promise<Readable>}
     */
    static async readFile(demoFile) {
        const path = getLocalPath(demoFile);

        return FileSystem.createReadStream(path, { highWaterMark: DEFAULT_HIGH_WATER_MARK });
    }

    /**
     * @public
     * @static
     * @param {DemoFile} demoFile
     * @returns {Promise<Readable>}
     */
    static async readCdn(demoFile) {
        const url = `${CDN_BASE_URL}/demos/${demoFile.game.code}/${demoFile.getFileName()}`;

        return new Promise((resolve, reject) => {
            https.get(url, { headers: { 'User-Agent': USER_AGENT } }, (response) => {
                if (response.statusCode !== 200) {
                    response.resume();

                    reject(new Error(`Error reading from CDN, status code [ ${response.statusCode} ]`));
                } else {
                    resolve(response);
                }
            }).on('error', reject);
        });
    }

    /**
     * Returns the size of the demo file in bytes: of the local file, otherwise the size known for the CDN file.
     *
     * @public
     * @static
     * @param {DemoFile} demoFile
     * @returns {number|null}
     */
    static getSize(demoFile) {
        const path = getLocalPath(demoFile);

        if (FileSystem.isFile(path)) {
            return FileSystem.getSize(path);
        }

        return demoFile.meta?.size ?? null;
    }

    /**
     * Reads the demo from the `--demo=<path>` argument if it is set.
     * Otherwise reads the given demo file from the local file system or the CDN.
     *
     * @public
     * @static
     * @param {DemoFile} demoFile
     * @returns {Promise<Readable>}
     */
    static async resolve(demoFile) {
        const argument = process.argv.find(arg => arg.startsWith(DEMO_ARGUMENT_PREFIX));

        if (!argument) {
            return DemoProvider.read(demoFile);
        }

        const file = nodePath.resolve(process.cwd(), argument.slice(DEMO_ARGUMENT_PREFIX.length));

        if (!FileSystem.isFile(file)) {
            throw new Error(`Demo file not found [ ${file} ]`);
        }

        logger.debug(`Reading file [ ${file} ] from the --demo argument...`);

        return FileSystem.createReadStream(file, { highWaterMark: DEFAULT_HIGH_WATER_MARK });
    }
}

/**
 * @param {DemoFile} demoFile
 * @returns {string}
 */
function getLocalPath(demoFile) {
    return `${DEMO_FOLDER}/${demoFile.game.code}/${demoFile.getFileName()}`;
}

export default DemoProvider;
