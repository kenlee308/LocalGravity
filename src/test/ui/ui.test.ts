import { VSBrowser, WebDriver, By, Workbench, WebView } from 'vscode-extension-tester';
import * as path from 'path';
import * as fs from 'fs';
import { expect } from 'chai';

describe('LocalGravity UI Test', () => {
    let driver: WebDriver;
    const screenshotsDir = path.resolve(__dirname, '../../../../screenshots');

    before(async function () {
        this.timeout(20000);
        const browser = VSBrowser.instance;
        driver = browser.driver;
        if (!fs.existsSync(screenshotsDir)) {
            fs.mkdirSync(screenshotsDir, { recursive: true });
        }
    });

    afterEach(async function () {
        if (this.currentTest?.state === 'failed') {
            const name = this.currentTest.title.replace(/\s+/g, '_');
            const data = await driver.takeScreenshot();
            fs.writeFileSync(path.join(screenshotsDir, `${name}_failed.png`), data, 'base64');
        }
    });

    it('should open the Agent Manager sidebar and run a task', async () => {
        // Find the activity bar icon
        const control = await new Workbench().getActivityBar().getViewControl('LocalGravity');
        expect(control).not.to.be.undefined;

        const view = await control?.openView();

        // Take a screenshot of opened sidebar
        let data = await driver.takeScreenshot();
        fs.writeFileSync(path.join(screenshotsDir, '1_sidebar_opened.png'), data, 'base64');

        // Access the webview
        const webview = new WebView();
        await webview.switchToFrame();

        // Find input and button
        const input = await driver.findElement(By.id('taskInput'));
        const btn = await driver.findElement(By.id('startBtn'));
        const status = await driver.findElement(By.id('status'));

        // Interact
        await input.sendKeys('Create a file called test.txt with the text "Hello"');

        // Screenshot before click
        data = await driver.takeScreenshot();
        fs.writeFileSync(path.join(screenshotsDir, '2_input_entered.png'), data, 'base64');

        await btn.click();

        // Wait for status update (give it a moment to change to Requesting...)
        await driver.wait(async () => {
            const text = await status.getText();
            return text !== 'Idle';
        }, 8000); // Increased timeout a bit for LLM response

        // Screenshot processing state
        data = await driver.takeScreenshot();
        fs.writeFileSync(path.join(screenshotsDir, '3_processing.png'), data, 'base64');

        // Switch back
        await webview.switchBack();
    });
});
