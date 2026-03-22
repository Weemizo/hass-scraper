const { Builder, By } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");
const fs = require("fs");

let currentBlogPage = 'https://testonation.com/blog-3/';
let hasNextPage = null;

async function scrape() {
    let driver = await new Builder().forBrowser("chrome").build();

    do {
        try {
            await driver.get(currentBlogPage);

            let articles = await driver.findElements(By.css("div.inside-article"));

            let urls = [];
            for (let article of articles) {
                urls.push(await article.findElement(By.css("h2 > a")).getAttribute("href"));
            }

            await fetchURLs(driver, urls);

            await driver.get(currentBlogPage);

            hasNextPage = await driver.findElement(By.css("a.next.page-numbers")).getAttribute("href");
            console.log(`Next page: ${hasNextPage}`);
            if (hasNextPage) {
                currentBlogPage = hasNextPage;
            }
        } catch (e) {
            console.error(e);
        }
    } while (hasNextPage);
};

async function fetchURLs(driver, urls) {
    for (let url of urls) {
        console.log(`Fetching ${url}`);
        await driver.get(url);

        let maxY = await driver.executeScript('return document.documentElement.scrollHeight - window.innerHeight');

        while (true) {
            await driver.executeScript(`window.scrollBy(0, 1500);`);
            await driver.sleep(1000);

            let newHeight = await driver.executeScript('return window.scrollY');

            if (newHeight >= maxY - 200) {
                break;
            }
        }


        const content = await driver.executeScript(
            "return arguments[0].outerHTML;",
            await driver.findElement(By.css("div.inside-article"))
        );
        const css = `<link rel="stylesheet" href="../css.css">`;
        fs.writeFileSync(`pages/${url.split("/")[url.split("/").length - 2]}.html`, css + content);
    }
}

scrape();