import * as path from 'path';

import { runTests } from '@vscode/test-electron';

async function main() {
    try {
        // The folder containing the Extension Manifest package.json
        // Passed to `--extensionDevelopmentPath`
        // The folder containing the Extension Manifest package.json
        // Passed to `--extensionDevelopmentPath`
        // HACK: Use 8.3 short filename to avoid spaces in "Ken Lee" which breaks the test runner CLI
        // We know the path is c:\Users\Ken Lee\.gemini\antigravity\scratch\Antiparticle
        const shortHome = path.join('c:', 'Users', 'KENLEE~1', '.gemini', 'antigravity', 'scratch', 'Antiparticle');

        console.log(`Using Short Path: ${shortHome}`);

        const extensionDevelopmentPath = shortHome;
        const extensionTestsPath = path.resolve(shortHome, 'out/test/suite/index');

        // Download VS Code, unzip it and run the integration test
        await runTests({
            extensionDevelopmentPath,
            extensionTestsPath,
            launchArgs: [
                '--extensions-dir', path.join(shortHome, '.vscode-test', 'extensions'),
                '--user-data-dir', path.join(shortHome, '.vscode-test', 'user-data'),
                // Passing paths explicitly via launchArgs to verify if it overrides the runner's defaults
                '--extensionDevelopmentPath', extensionDevelopmentPath,
                '--extensionTestsPath', extensionTestsPath
            ]
        });
    } catch (err) {
        console.error('Failed to run tests');
        process.exit(1);
    }
}

main();
