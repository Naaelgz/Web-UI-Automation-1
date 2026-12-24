const { Builder, By, until } = require("selenium-webdriver");
const assert = require("assert");
const chrome = require("selenium-webdriver/chrome");

describe("Open Belajar Bareng", function () {
    let driver;

    before(async function () {
        this.timeout(120000);

        let options = new chrome.Options();
        options.addArguments("--disable-features=PasswordLeakDetection");
        options.setUserPreferences({
            "credentials_enable_service": false,
            "profile.password_manager_enabled": false,
            "profile.password_manager_leak_detection": false
        });

        driver = await new Builder()
            .forBrowser("chrome")
            .setChromeOptions(options)
            .build();

        await driver.get("https://belajar-bareng.onrender.com");
    });

    after(async function () {
        this.timeout(0);
        if (!driver) return;

        console.log("Test selesai. Tekan Enter di terminal untuk menutup browser.");
        await new Promise(resolve => process.stdin.once("data", resolve));
        process.stdin.pause();
        await driver.quit().catch(() => {});
        driver = null;
    });

    it("Should login successfully", async function () {
        let usernameInput = await driver.wait(
            until.elementLocated(By.id("username")),
            60000
        );
        let passwordInput = await driver.findElement(By.id("password"));
        let loginButton = await driver.findElement(By.id("sign-in-submit"));

        await usernameInput.sendKeys("belajarbareng");
        await passwordInput.sendKeys("belajarbareng");
        await loginButton.click();

        await driver.wait(until.urlContains("/users"), 30000);

        let usersHeading = await driver.wait(
            until.elementLocated(By.xpath("//h2[normalize-space()='List Users']")),
            30000
        );
        assert.strictEqual(await usersHeading.isDisplayed(), true);
        assert.strictEqual(await driver.getTitle(), "User Management");
    });

    it("Should add new user", async function () {
        let namaUser = "KEPIN";

        await driver.findElement(By.id("add-user-button")).click();

        let newUsername = await driver.wait(
            until.elementLocated(By.id("add-username")),
            10000
        );
        await newUsername.sendKeys(namaUser);
        await driver.findElement(By.id("add-user-age")).sendKeys("25");
        await driver.findElement(By.id("submit-new-user")).click();

        // Kembali ke List Users
        await driver.sleep(3000);
        await driver.findElement(
            By.xpath("//button[contains(normalize-space(),'List')]")
        ).click();

        let newUser = await driver.wait(
            until.elementLocated(
                By.xpath(`//div[@class='user-info']/h3[normalize-space()='${namaUser}']`)
            ),
            30000
        );
        assert.ok((await newUser.getAttribute("textContent")).includes(namaUser));
    });
});