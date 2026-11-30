package com.testautomationhub.selenium.pages;

import com.testautomationhub.selenium.support.Config;
import java.time.Duration;
import java.util.Optional;
import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.support.ui.WebDriverWait;

public class MyBooksPage {

  private static final By BOOK_LINK = By.cssSelector("[data-testid=my-books-open]");
  private static final String HYDRATED = "return document.documentElement.dataset.hydrated";

  private final WebDriver driver;

  public MyBooksPage(WebDriver driver) {
    this.driver = driver;
  }

  public void open() {
    driver.get(Config.get("baseUrl") + "/account/books");
    JavascriptExecutor js = (JavascriptExecutor) driver;
    new WebDriverWait(driver, Duration.ofSeconds(10))
        .until(d -> "true".equals(js.executeScript(HYDRATED)));
  }

  public Optional<String> bookId(String title) {
    return driver.findElements(BOOK_LINK).stream()
        .filter(link -> link.getText().equals(title))
        .map(link -> link.getDomAttribute("data-key"))
        .findFirst();
  }
}
