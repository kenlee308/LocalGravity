
const mock = require('mock-require');

console.log('Mocking vscode module...');

mock('vscode', {
    window: {
        showInformationMessage: (msg) => { console.log(`VSCode Msg: ${msg}`); return Promise.resolve(); },
        createOutputChannel: () => ({ appendLine: () => { } })
    },
    Uri: {
        file: (f) => ({ fsPath: f, scheme: 'file', toString: () => f }),
        parse: (f) => ({ fsPath: f, scheme: 'file', toString: () => f })
    },
    workspace: {
        fs: {
            readFile: async () => new Uint8Array(),
            writeFile: async () => { }
        },
        workspaceFolders: [{ uri: { fsPath: '/test/root' } }],
        getConfiguration: () => ({ get: (key, def) => def })
    }
});
