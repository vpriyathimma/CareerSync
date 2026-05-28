import assert from "node:assert/strict";
import test from "node:test";
import { Builder, By, until } from "selenium-webdriver";
import chrome from "selenium-webdriver/chrome.js";

const BASE_URL = process.env.SELENIUM_BASE_URL ?? "http://localhost:3000";
const HEADLESS = (process.env.SELENIUM_HEADLESS ?? "true").toLowerCase() !== "false";

function buildDriver() {
  const options = new chrome.Options();

  if (HEADLESS) {
    options.addArguments("--headless=new");
  }

  options.addArguments("--window-size=1440,1000", "--no-sandbox", "--disable-dev-shm-usage");

  return new Builder().forBrowser("chrome").setChromeOptions(options).build();
}

async function clickButtonByText(driver, text) {
  const button = await driver.findElement(By.xpath(`//button[normalize-space()='${text}']`));
  await driver.executeScript("arguments[0].scrollIntoView({ block: 'center' });", button);
  await button.click();
}

async function loginViaApi(driver) {
  const status = await driver.executeAsyncScript(
    `
      const done = arguments[arguments.length - 1];
      fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'demo@tracker.app', password: 'demo1234' }),
        credentials: 'include'
      })
        .then((res) => done(res.status))
        .catch(() => done(0));
    `,
  );

  assert.equal(status, 200, "Expected demo login API to return 200");
}

test("demo user can login, create internship, and delete it", { timeout: 120000 }, async () => {
  const driver = await buildDriver();
  const suffix = `${Date.now()}`;
  const company = `Selenium Co ${suffix}`;
  const role = `QA Intern ${suffix}`;

  try {
    await driver.get(`${BASE_URL}/login`);
    await loginViaApi(driver);
    await driver.get(`${BASE_URL}/dashboard`);

    await driver.wait(until.urlContains("/dashboard"), 20000);
    await driver.wait(until.elementLocated(By.xpath("//*[contains(normalize-space(), 'Welcome back')]") ), 20000);

    await clickButtonByText(driver, "Create new application");
    await driver.wait(until.elementLocated(By.css("input[name='company']")), 20000);

    const companyInput = await driver.findElement(By.css("input[name='company']"));
    await companyInput.clear();
    await companyInput.sendKeys(company);

    const roleInput = await driver.findElement(By.css("input[name='role']"));
    await roleInput.clear();
    await roleInput.sendKeys(role);

    await driver.findElement(By.css("textarea[name='notes']")).sendKeys("Created by Selenium automation test.");

    await clickButtonByText(driver, "Create application");

    const companyMarker = By.xpath(`//*[normalize-space()='${company}']`);
    await driver.wait(until.elementLocated(companyMarker), 20000);

    const cardDeleteButton = await driver.findElement(
      By.xpath(
        `//article[.//*[normalize-space()='${company}']]//button[normalize-space()='Delete']`,
      ),
    );
    await driver.executeScript("arguments[0].scrollIntoView({ block: 'center' });", cardDeleteButton);
    await cardDeleteButton.click();

    await driver.wait(until.alertIsPresent(), 10000);
    const alert = await driver.switchTo().alert();
    await alert.accept();

    await driver.wait(async () => {
      const matches = await driver.findElements(companyMarker);
      return matches.length === 0;
    }, 20000);

    const deletedCards = await driver.findElements(companyMarker);
    assert.equal(deletedCards.length, 0);
  } finally {
    await driver.quit();
  }
});
